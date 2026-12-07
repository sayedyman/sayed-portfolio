"use client";

import { useEffect } from "react";
import { useLocaleTransition } from "@/components/LocaleTransitionProvider";

// Mounted inside the [locale] layout (next to ThemeCookieSync). Runs once
// when a locale's page loads and ends an in-progress locale transition, so
// the overlay fades out and reveals the new language. On a normal (non
// switch) load no transition is in progress, so this is a no-op. The
// provider enforces a ~700ms minimum display time, so a fast prefetched
// switch does not make the overlay flash.
export function LocaleTransitionEnd() {
  const { endTransition } = useLocaleTransition();

  useEffect(() => {
    endTransition();
  }, [endTransition]);

  return null;
}
