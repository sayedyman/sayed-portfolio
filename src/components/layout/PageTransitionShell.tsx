"use client";

import { usePathname } from "next/navigation";
import { PageTransition } from "@/components/animate-ui/components/page-transition";

// Experiment (1 Jan 2027): Animate UI page transition, "flow" effect,
// around page content only so Navbar/Footer stay still. The page key
// strips the /ar prefix so switching language (same page, other locale)
// does not animate or flash the old locale; only real page changes play.
export function PageTransitionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const pageKey = pathname.replace(/^\/ar(?=\/|$)/, "") || "/";

  return (
    <PageTransition effect="flow" pageKey={pageKey}>
      {children}
    </PageTransition>
  );
}
