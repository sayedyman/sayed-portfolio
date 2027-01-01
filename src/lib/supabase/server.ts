import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";

// Server-side Supabase client for code that needs no authenticated session.
// The contact route inserts with the publishable anon key, so it uses a
// plain supabase-js client here instead of the browser client (which reads
// its session from document.cookie and has no meaning in a route handler).
export function createAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error("Supabase is not configured. Add the public URL and publishable key.");
  }

  return createSupabaseClient(url, key);
}

// Server-side client carrying the request session cookies, for admin
// route handlers that read tables under the signed-in admin's RLS policies
// (for example synced Raff problem reports in contact_inquiries).
export async function createSessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll() {},
    },
  });
}

// Server-side admin check (FE-14, SEC-CTL-12): verifies the session from
// the request cookies and the inbox_admins membership on the server, so the
// admin gate no longer rests on the client-side query alone. Mirrors the
// client-side verifyAdmin query (same table, same row, same RLS policy: an
// authenticated user can read only their own inbox_admins row). The
// verification is bounded by a short timeout so an unreachable Auth server
// fails closed quickly instead of hanging the page. Never throws: any
// error, missing config, timeout, or unreachable Auth server returns
// "not an admin" and the page renders the sign-in / no-access state.
export async function getServerAdminStatus(): Promise<{ user: User | null; isAdmin: boolean }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return { user: null, isAdmin: false };
  }

  const failClosed = { user: null as User | null, isAdmin: false };
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          // Called when a token refresh happens during getUser(). A Server
          // Component cannot set cookies, so the refresh is dropped here
          // and the refreshed session is picked up on the next request.
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component: setting cookies is not allowed.
          }
        },
      },
      cookieOptions: {
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      },
    });

    const check = (async () => {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user) {
        return failClosed;
      }
      const { data: adminRow, error: adminError } = await supabase
        .from("inbox_admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();
      return { user: data.user, isAdmin: !adminError && Boolean(adminRow) };
    })();

    return await Promise.race([
      check,
      new Promise<typeof failClosed>((resolve) =>
        setTimeout(() => resolve(failClosed), 5000)
      ),
    ]).catch(() => failClosed);
  } catch {
    return failClosed;
  }
}
