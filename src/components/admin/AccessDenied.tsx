"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// Server-gate denial page (FE-14, SEC-CTL-12): rendered by the server when
// an admin surface is requested without a verified admin session. The
// Supabase client is created lazily inside signOut so this page renders
// even when Supabase is unconfigured; the only client behavior is signing
// out, everything else is static.
export function AccessDenied({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();

  async function signOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Unconfigured or unreachable: fall through to the sign-in page,
      // which renders the same way without a session.
    }
    // The navigation re-runs the server gate, which now sees no session
    // and serves the sign-in form.
    router.push("/inquiries-admin");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#111] px-5 text-white">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl md:p-10">
        <div className="mb-8 inline-flex rounded-2xl border border-white/10 bg-white/5 p-3">
          <ShieldAlert size={22} />
        </div>
        <h1 className="text-2xl font-medium">
          {signedIn ? "This account has no admin access" : "Sign in to continue"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-white/55">
          {signedIn
            ? "Sign in with the portfolio administrator email to open the admin pages"
            : "This area is restricted to the portfolio administrator. Sign in with the administrator email to continue"}
        </p>
        {signedIn ? (
          <button
            onClick={() => void signOut()}
            className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/75 hover:bg-white/5"
          >
            <LogOut size={15} /> Sign out
          </button>
        ) : (
          <Link
            href="/inquiries-admin"
            className="mt-7 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-white/85"
          >
            Go to sign in
          </Link>
        )}
      </section>
    </main>
  );
}
