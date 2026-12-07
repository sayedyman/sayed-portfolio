import { type NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { updateSession } from '@/lib/supabase/middleware';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  // Refresh the Supabase session first, then run i18n routing, carrying any
  // refreshed auth cookies onto the final response so a token rotation is
  // never lost on a redirect or rewrite.
  const sessionResponse = await updateSession(request);
  const response = intlMiddleware(request);
  for (const cookie of sessionResponse.cookies.getAll()) {
    response.cookies.set(cookie);
  }
  return response;
}

export const config = {
  // Everything except API routes, Next internals, the Sanity Studio,
  // the inquiries admin, the auth callback, and files with an extension
  // goes through i18n routing.
  matcher: '/((?!api|_next|_vercel|sayed-admin|inquiries-admin|auth|.*\\..*).*)',
};
