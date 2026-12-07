import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// PKCE callback (SEC-AUD1-018 / SEC-AUD2-018): Supabase redirects here with
// ?code=... after an email link (password reset). The code is exchanged
// server-side for a session, the session cookies are set on the redirect
// response, and the user lands on the requested admin page with a session
// already established.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // Only same-site paths are accepted as the post-login destination, so a
  // crafted callback link cannot redirect the user to an external site.
  const rawNext = searchParams.get("next") ?? "/inquiries-admin";
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/inquiries-admin";

  if (code) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (url && key) {
      const response = NextResponse.redirect(`${origin}${next}`);
      const supabase = createServerClient(url, key, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
        cookieOptions: {
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
        },
      });
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return response;
      }
    }
  }

  // No code, missing config, or a failed exchange: send the user to the
  // inbox sign-in; the reset form shows the expired-link state from there.
  return NextResponse.redirect(`${origin}/inquiries-admin`);
}
