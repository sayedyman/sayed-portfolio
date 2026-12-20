import { NextResponse } from "next/server";
import { createAnonClient } from "@/lib/supabase/server";
import { stories } from "@/data/stories";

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
  if (!stories.some((s) => s.slug === slug)) {
    return NextResponse.json({ ok: false, views: null }, { status: 404 });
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
