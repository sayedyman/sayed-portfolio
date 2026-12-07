import type { NextRequest } from 'next/server'
import { createHash } from 'node:crypto'
import { ipAddress } from '@vercel/functions'
import { z } from 'zod'
import { createAnonClient } from '@/lib/supabase/server'

// Server-side validation for the contact form (SEC-AUD2-007, FE-14
// SEC-CTL-09): a Zod schema is the enforcement point, since client-side
// checks are bypassable. Same limits as before (name 100, email 254,
// WhatsApp 30, budget 100, message 5000; project_type allowlist); unknown
// keys are rejected by .strict() and any invalid input fails with 400.
// whatsapp and budget stay optional (missing means empty, as before).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const ContactSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().min(1).max(254).regex(EMAIL_RE),
    whatsapp: z.string().trim().max(30).optional().default(''),
    project_type: z
      .string()
      .trim()
      .pipe(
        z.enum([
          'Web Design',
          'Mobile App Design',
          'Dashboard Design',
          'Landing Page Design',
          'UX Audit',
          'Other',
        ]),
      ),
    budget: z.string().trim().max(100).optional().default(''),
    message: z.string().trim().min(1).max(5000),
  })
  .strict()

// Maximum request body: 100 KB (SEC-AUD1-013 / SEC-AUD2-015). Anything larger
// is rejected with 413 before parsing, so a huge payload cannot force the
// server to parse it first.
const MAX_BODY_BYTES = 100 * 1024

// Lightweight per-IP rate limit: 5 submissions per 10 minutes.
// In-memory and best-effort on serverless (each instance keeps its own counters).
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const submissionsByIp = new Map<string, number[]>()

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const timestamps = (submissionsByIp.get(ip) ?? []).filter((t) => t > windowStart)
  if (timestamps.length >= RATE_LIMIT_MAX) {
    submissionsByIp.set(ip, timestamps)
    return true
  }
  timestamps.push(now)
  submissionsByIp.set(ip, timestamps)
  return false
}

// PII-free hash of the rate-limit key for abuse logging (SEC-AUD2-023).
// The raw IP is never written to a log line.
function hashIp(ip: string): string {
  return createHash('sha256').update(ip).digest('hex').slice(0, 12)
}

// Structured, PII-free abuse event (SEC-AUD2-023): timestamp, outcome, and
// the hashed rate-limit key only. Never the submitted content.
function logAbuse(outcome: string, ip: string): void {
  console.warn(
    '[Contact] Rejected submission:',
    JSON.stringify({ outcome, ipHash: hashIp(ip), at: new Date().toISOString() })
  )
}

function getClientIp(request: NextRequest): string {
  // Platform-trusted client IP (SEC-AUD1-011 / SEC-AUD2-013): Vercel's edge
  // sets x-real-ip to the connecting client, so ipAddress() reads a value
  // the client cannot forge. The client-supplied X-Forwarded-For first
  // entry is never trusted: rotating it used to mint a fresh rate-limit
  // bucket per request. Without a platform header (local dev) every request
  // shares the 'unknown' bucket rather than trusting a forgeable header.
  return ipAddress(request) ?? 'unknown'
}

// Read the request body with a byte cap, without parsing it first
// (SEC-AUD1-013 / SEC-AUD2-015). Returns null when the body is over the cap.
// A read error returns an empty string, which fails JSON parsing as a 400.
async function readCappedBody(request: NextRequest): Promise<string | null> {
  const contentLength = request.headers.get('content-length')
  if (contentLength !== null) {
    const declared = Number(contentLength)
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null
  }
  const reader = request.body?.getReader()
  if (!reader) return ''
  const chunks: Uint8Array[] = []
  let total = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > MAX_BODY_BYTES) {
        await reader.cancel()
        return null
      }
      chunks.push(value)
    }
  } catch {
    return ''
  }
  const body = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(body)
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request)
  if (isRateLimited(clientIp)) {
    logAbuse('rate_limited', clientIp)
    return Response.json({ error: 'Too many submissions' }, { status: 429 })
  }

  const text = await readCappedBody(request)
  if (text === null) {
    logAbuse('body_too_large', clientIp)
    return Response.json({ error: 'Submission too large' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    logAbuse('invalid_json', clientIp)
    return Response.json({ error: 'Invalid submission' }, { status: 400 })
  }

  const parsed = ContactSchema.safeParse(body)
  if (!parsed.success) {
    logAbuse('invalid_submission', clientIp)
    return Response.json({ error: 'Invalid submission' }, { status: 400 })
  }
  const data = parsed.data

  try {
    const supabase = createAnonClient()
    const { error } = await supabase.from('contact_inquiries').insert({
      name: data.name,
      email: data.email,
      whatsapp: data.whatsapp || null,
      project_type: data.project_type,
      budget: data.budget || null,
      message: data.message,
    })

    if (error) {
      console.error('[Contact] Supabase insert failed:', error.message)
      return Response.json({ error: 'Submission failed' }, { status: 500 })
    }

    return Response.json({ ok: true }, { status: 200 })
  } catch (err) {
    console.error('[Contact] Submission error:', err instanceof Error ? err.message : String(err))
    return Response.json({ error: 'Submission failed' }, { status: 500 })
  }
}
