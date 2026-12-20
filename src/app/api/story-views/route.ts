import { NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/server";
import { getStoriesData } from "@/lib/sanity/queries/stories";

// Story views counter. One row per counted view in Supabase table
// `story_views` (slug text, created_at timestamptz default now()).
// The browser dedupes to one counted view per day; this route only
// inserts/selects with the publishable anon key (RLS must allow anon
// insert + select on this table only). No write token reaches the browser.
// If the table does not exist yet, returns views: null so the UI shows
// the label without a number instead of inventing one.
//
// One-time setup in Supabase SQL editor:
//   create table public.story_views (
//     id bigint generated always as identity primary key,
//     slug text not null,
//     created_at timestamptz not null default now()
//   );
//   alter table public.story_views enable row level security;
//   create policy "anon insert views" on public.story_views
//     for insert to anon with check (true);
//   create policy "anon read views" on public.story_views
//     for select to anon using (true);
//   create index story_views_slug_idx on public.story_views (slug);
// Hardening: only known novel slugs are accepted, and counted inserts
// are rate-limited per IP below. Residual risk: anon insert is public
// by design, so a determined script can still inflate counts slowly;
// RLS limits damage to this table only (insert/select, no update/delete).
export async function POST(request: Request) {
  let slug = "";
  let count = false;
  try {
    const body = await request.json();
    slug = String(body.slug ?? "");
    count = body.count === true;
  } catch {
    return NextResponse.json({ ok: false, views: null }, { status: 400 });
  }
  // Each novel has its own counter keyed by slug. Only slugs of novels
  // that actually exist are accepted (no arbitrary row pollution).
  if (slug.length > 96 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ ok: false, views: null }, { status: 404 });
  }
  const known = (await getStoriesData()).stories.some((s) => s.slug === slug);
  if (!known) return NextResponse.json({ ok: false, views: null }, { status: 404 });
  if (count && !allowCount(request)) {
    return NextResponse.json({ ok: false, views: null }, { status: 429 });
  }
  try {
    const supabase = createAnonClient();
    if (count) {
      const { error } = await supabase.from("story_views").insert({ slug });
      if (error) return NextResponse.json({ ok: false, views: null });
    }
    const { count: total, error } = await supabase
      .from("story_views")
      .select("*", { count: "exact", head: true })
      .eq("slug", slug);
    if (error || total === null) return NextResponse.json({ ok: false, views: null });
    return NextResponse.json({ ok: true, views: total });
  } catch {
    return NextResponse.json({ ok: false, views: null });
  }
}

// Best-effort in-memory rate limit for counted inserts (per instance):
// at most 5 counted views per IP per minute. The browser already
// dedupes to one per day; this only slows scripted inflation.
const countHits = new Map<string, number[]>();
function allowCount(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const hits = (countHits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.length >= 5) return false;
  hits.push(now);
  countHits.set(ip, hits);
  if (countHits.size > 10_000) countHits.clear();
  return true;
}
