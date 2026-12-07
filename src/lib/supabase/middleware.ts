import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refresh the Supabase session on each proxied request (SEC-AUD1-018 /
// SEC-AUD2-018, @supabase/ssr PKCE cookie flow). The session is read from
// cookies, refreshed when needed, and any rotated tokens are written back
// onto the response so the browser stores them. Never throws: if Supabase
// is unconfigured or unreachable, the request continues without a session
// rather than breaking the public site.
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          request.cookies.set({ name, value, ...options })
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
  });

  try {
    await supabase.auth.getUser();
  } catch {
    // Unreachable auth server: continue without a session.
  }

  return supabaseResponse;
}
