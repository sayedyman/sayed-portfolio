import { createBrowserClient } from "@supabase/ssr";

// Browser client for the admin components (InboxDashboard, PasswordResetForm).
// PKCE flow with cookie-based sessions (SEC-AUD1-018 / SEC-AUD2-018): the
// implicit flow is gone, so no tokens ever appear in the URL fragment and no
// session is stored in localStorage. The session lives in cookies
// (SameSite=Lax, Secure in production) so the server can read it too.
// detectSessionInUrl is set to false explicitly (FE-14, SEC-CTL-01): the
// browser client never picks up tokens from the URL fragment, so the legacy
// implicit-flow recovery path is closed at the client. Password recovery
// goes through the PKCE callback (/auth/callback) only.
// Note: HttpOnly cannot be set on these cookies by library design: the
// browser client reads the session via document.cookie, which cannot see
// HttpOnly cookies (@supabase/ssr default httpOnly: false). The migration
// still removes the concrete implicit-flow exposures (URL-fragment tokens,
// localStorage theft via any future XSS) and adds SameSite + Secure.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase is not configured. Add the public URL and publishable key.");
  }

  return createBrowserClient(url, key, {
    auth: {
      detectSessionInUrl: false,
    },
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  });
}
