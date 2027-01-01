import { NextResponse } from "next/server";
import { getServerAdminStatus } from "@/lib/supabase/server";

type Asset = { name: string; download_count: number };
type Release = { tag_name: string; published_at: string; assets: Asset[] };

export async function GET(request: Request) {
  const force = new URL(request.url).searchParams.get("refresh") === "1";
  const { user, isAdmin } = await getServerAdminStatus();
  if (!user || !isAdmin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const res = await fetch("https://api.github.com/repos/sayedyman/RAFF/releases?per_page=100", {
    headers: { Accept: "application/vnd.github+json" },
    ...(force ? { cache: "no-store" as const } : { next: { revalidate: 300 } }),
  });
  if (!res.ok) return NextResponse.json({ error: "github" }, { status: 502 });
  const releases = (await res.json()) as Release[];
  const versions = releases.map((r) => ({
    version: r.tag_name.replace(/^v/, ""),
    publishedAt: r.published_at,
    desktop: r.assets.filter((a) => a.name.endsWith(".AppImage")).reduce((s, a) => s + a.download_count, 0),
    phone: r.assets.filter((a) => a.name.endsWith(".apk")).reduce((s, a) => s + a.download_count, 0),
  }));
  let reports: unknown[] = [];
  const feed = process.env.RAFF_REPORTS_FEED_URL;
  if (feed) { try { const r = await fetch(feed, { cache: "no-store" }); if (r.ok) reports = (await r.json()).reports ?? []; } catch {} }
  return NextResponse.json({
    reports,
    versions,
    desktopTotal: versions.reduce((s, v) => s + v.desktop, 0),
    phoneTotal: versions.reduce((s, v) => s + v.phone, 0),
    fetchedAt: new Date().toISOString(),
  });
}
