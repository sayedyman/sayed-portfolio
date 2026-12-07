import type { Metadata } from 'next'
import { metadata as studioMetadata, viewport } from 'next-sanity/studio'
import { getServerAdminStatus } from '@/lib/supabase/server'
import { AccessDenied } from '@/components/admin/AccessDenied'

export { viewport }

export const metadata: Metadata = {
  ...studioMetadata,
  robots: {
    index: false,
    follow: false,
  },
}

// Server-side admin gate (FE-14, SEC-CTL-12): the Studio is served only
// after the server verifies the Supabase session and the inbox_admins
// membership. Sanity's own login still applies on top. Without a verified
// admin session the server renders the sign-in prompt instead of the
// Studio, so the Studio is never served to an unverified visitor.
export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isAdmin } = await getServerAdminStatus()
  if (!isAdmin) {
    return <AccessDenied signedIn={Boolean(user)} />
  }
  return children
}
