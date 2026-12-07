"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

// Syncs the resolved theme into a cookie so the server layout can render
// the "dark" class on <html> itself (see layout.tsx). Without this, React
// re-renders <html> on a locale switch with only the layout's className,
// wiping next-themes' imperative "dark" class until its useEffect re-applies
// it — and in that window the CSS vars revert to light (white flash).
export function ThemeCookieSync() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    document.cookie = `theme=${resolvedTheme}; path=/; max-age=31536000; SameSite=Lax`;
  }, [resolvedTheme]);

  return null;
}
