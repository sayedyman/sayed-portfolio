"use client";
import { useEffect, useState } from "react";
import { Download, ExternalLink, RefreshCw, Smartphone, Monitor } from "lucide-react";

type Version = { version: string; publishedAt: string; desktop: number; phone: number };
type Report = { at: string; platform: string; problem: string; steps: string; version: string; contact: string };
type Stats = { versions: Version[]; desktopTotal: number; desktopVersion?: string; phoneTotal: number; phoneCountedDownloads?: number; phoneBeforeCounting?: number; phoneVersion?: string; fetchedAt: string; reports?: Report[] };
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScZcTpN1Gii1dDHAXwW0E_31IKC4Qn8pZyLtnfm4cfGIJi7aA/viewform";
const KEY = "raff-download-snapshots";

function diff(total: number, days: number) {
  try {
    const snaps = JSON.parse(localStorage.getItem(KEY) || "[]") as { at: number; total: number }[];
    const cutoff = Date.now() - days * 86400000;
    const base = [...snaps].reverse().find((s) => s.at <= cutoff) ?? snaps[0];
    return base ? Math.max(0, total - base.total) : 0;
  } catch { return 0; }
}

export function RaffDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [today, setToday] = useState(0);
  const [week, setWeek] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  async function load(force = false) {
    setError(""); setRefreshing(true);
    const res = await fetch(`/api/admin/raff-stats${force ? "?refresh=1" : ""}`, { cache: "no-store" });
    setRefreshing(false);
    if (!res.ok) { setError("Could not load GitHub numbers right now"); return; }
    const data = (await res.json()) as Stats;
    setToday(diff(data.desktopTotal + data.phoneTotal, 1));
    setWeek(diff(data.desktopTotal + data.phoneTotal, 7));
    try {
      const snaps = JSON.parse(localStorage.getItem(KEY) || "[]");
      snaps.push({ at: Date.now(), total: data.desktopTotal + data.phoneTotal });
      localStorage.setItem(KEY, JSON.stringify(snaps.slice(-500)));
    } catch {}
    setStats(data);
  }
  useEffect(() => { void load(); }, []);
  const top = stats ? [...stats.versions].sort((a, b) => b.desktop + b.phone - (a.desktop + a.phone))[0] : null;
  const card = "rounded-2xl border border-white/10 bg-white/[0.03] p-5";
  return <div>
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div><p className="mb-2 text-xs uppercase tracking-[0.22em] text-white/40">Raff</p>
      <h2 className="text-3xl font-medium md:text-4xl">Raff downloads</h2>
      <p className="mt-2 text-sm text-white/50">Full installs of the latest version only. Delta updates and older versions are not counted in the totals.</p></div>
      <button onClick={() => void load(true)} disabled={refreshing} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm text-white/70 hover:bg-white/5 disabled:opacity-50"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> {refreshing ? "Refreshing..." : "Refresh"}</button>
    </div>
    {error && <p role="alert" className="mb-4 rounded-xl border border-rose-300/20 bg-rose-300/5 p-4 text-sm text-rose-200">{error}</p>}
    {!stats ? <p className="p-10 text-center text-sm text-white/45">Loading...</p> : <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={card}><Monitor className="mb-3 text-white/40" size={20} /><p className="text-3xl font-medium">{stats.desktopTotal}</p><p className="mt-1 text-sm text-white/50">Desktop full installs{stats.desktopVersion ? ` (v${stats.desktopVersion})` : ""}</p></div>
        <div className={card}><Smartphone className="mb-3 text-white/40" size={20} /><p className="text-3xl font-medium">{stats.phoneTotal}</p><p className="mt-1 text-sm text-white/50">Phone full installs{stats.phoneVersion ? ` (Android v${stats.phoneVersion})` : ""}{stats.phoneBeforeCounting ? `, incl. ${stats.phoneBeforeCounting} installed before counting started` : ""}</p></div>
        <div className={card}><Download className="mb-3 text-white/40" size={20} /><p className="text-3xl font-medium">{today}</p><p className="mt-1 text-sm text-white/50">Last day</p></div>
        <div className={card}><Download className="mb-3 text-white/40" size={20} /><p className="text-3xl font-medium">{week}</p><p className="mt-1 text-sm text-white/50">Last week{top ? ` · top version ${top.version}` : ""}</p></div>
      </div>
      <section className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
        <div className="divide-y divide-white/[0.07]">
          {stats.versions.slice(0, 10).map((v) => <div key={v.version} className="flex items-center justify-between gap-4 px-5 py-4 md:px-7">
            <span className="font-medium">{v.version}</span>
            <span className="text-sm text-white/50">{new Date(v.publishedAt).toLocaleDateString("en-US")}</span>
            <span className="text-sm">Desktop {v.desktop}</span>
          </div>)}
        </div>
      </section>
      <section className={card}>
        <h3 className="mb-2 text-lg font-medium">Problem reports</h3>
        {stats.reports && stats.reports.length ? <div className="divide-y divide-white/[0.07]">{stats.reports.slice(0, 10).map((r, i) => <div key={i} className="py-4">
          <p className="text-sm text-white/45">{new Date(r.at).toLocaleString("en-US")} · {r.platform}{r.version ? ` · v${r.version}` : ""}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-white/80">{r.problem}</p>
          {r.steps && <p className="mt-1 whitespace-pre-wrap text-sm text-white/55">{r.steps}</p>}
          {r.contact && <p className="mt-1 text-sm text-white/45">{r.contact}</p>}
        </div>)}</div> : <p className="mb-4 text-sm leading-6 text-white/55">No reports yet. New Google Form responses will appear here.</p>}
        <a href={FORM} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black">Open the report form <ExternalLink size={15} /></a>
      </section>
    </>}
  </div>;
}
