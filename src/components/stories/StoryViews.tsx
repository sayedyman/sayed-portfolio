"use client";
import { useEffect, useState } from "react";

// Views badge: counts one view per browser per day (localStorage guard)
// via /api/story-views, which stores rows in Supabase `story_views`.
// Until that table exists the API returns views: null and the badge shows
// the label only — never an invented number.
export function StoryViewsBadge({ slug, locale }: { slug: string; locale: string }) {
  const en = locale === "en";
  const [views, setViews] = useState<number | null>(null);
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const key = `story-view:${slug}:${today}`;
    const counted = localStorage.getItem(key) === "1";
    fetch("/api/story-views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, count: !counted }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.views === "number") setViews(d.views);
        if (!counted && d.ok) localStorage.setItem(key, "1");
      })
      .catch(() => {});
  }, [slug]);
  return (
    <span className="rounded-full border border-amber-500/50 px-4 py-1 text-sm font-bold text-amber-700 dark:text-amber-300">
      {en ? "Views" : "المشاهدات"}{views !== null ? `: ${views.toLocaleString(en ? "en" : "ar-EG")}` : ""}
    </span>
  );
}
