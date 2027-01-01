import { NextResponse } from "next/server";
import { createSessionClient, getServerAdminStatus } from "@/lib/supabase/server";

type Asset = { name: string; download_count: number };
type Release = { tag_name: string; published_at: string; assets: Asset[] };

// Phone installs that happened before the APK moved to GitHub Releases
// (1 Jan 2027), when downloads could not be counted: Sayed, his friend,
// his mother and his sister. Counted once here so the total is honest;
// every download after that is counted by GitHub itself.
const PHONE_INSTALLS_BEFORE_COUNTING = 4;

const sum = (r: Release, ext: string) =>
  r.assets.filter((a) => a.name.endsWith(ext)).reduce((s, a) => s + a.download_count, 0);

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
  // Desktop and phone ship as separate releases (vX.Y.Z and android-vX.Y.Z),
  // so each total comes from the latest release of its own kind. Delta
  // update assets never end in .AppImage/.apk, so updates are not counted.
  const desktopReleases = releases.filter((r) => /^v\d/.test(r.tag_name));
  const phoneReleases = releases.filter((r) => r.tag_name.startsWith("android-v"));
  const versions = desktopReleases.map((r) => ({
    version: r.tag_name.replace(/^v/, ""),
    publishedAt: r.published_at,
    desktop: sum(r, ".AppImage"),
    phone: 0,
  }));
  const latestPhone = phoneReleases[0];
  // Problem reports: Google Form responses are synced into
  // contact_inquiries (budget marker "raff-report-sync", message = JSON)
  // by the Raff reports sync job; read them under the admin session.
  let reports: unknown[] = [];
  try {
    const supabase = await createSessionClient();
    if (supabase) {
      const { data } = await supabase
        .from("contact_inquiries")
        .select("message,created_at")
        .eq("budget", "raff-report-sync")
        .order("created_at", { ascending: false })
        .limit(50);
      reports = (data ?? []).flatMap((row: { message: string }) => {
        try { return [JSON.parse(row.message)]; } catch { return []; }
      });
    }
  } catch {}
  const feed = process.env.RAFF_REPORTS_FEED_URL;
  if (!reports.length && feed) { try { const r = await fetch(feed, { cache: "no-store" }); if (r.ok) reports = (await r.json()).reports ?? []; } catch {} }
  return NextResponse.json({
    reports,
    versions,
    desktopTotal: versions[0]?.desktop ?? 0,
    desktopVersion: versions[0]?.version ?? "",
    phoneTotal: (latestPhone ? sum(latestPhone, ".apk") : 0) + PHONE_INSTALLS_BEFORE_COUNTING,
    phoneCountedDownloads: latestPhone ? sum(latestPhone, ".apk") : 0,
    phoneBeforeCounting: PHONE_INSTALLS_BEFORE_COUNTING,
    phoneVersion: latestPhone ? latestPhone.tag_name.replace(/^android-v/, "") : "",
    fetchedAt: new Date().toISOString(),
  });
}
