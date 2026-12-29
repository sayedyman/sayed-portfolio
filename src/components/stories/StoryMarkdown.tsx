import React from "react";

// Minimal renderer for the story markdown subset used in chapter files:
// ## / ### headings, **bold**, *italic*, [text](url), > blockquotes, - lists.
function inline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|\[{1,2}[^\]]+\]{1,2}\([^)]+\))/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={key} className="text-amber-800 dark:text-amber-200 font-semibold">{inline(part.slice(2, -2), key)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2)
      return <em key={key}>{part.slice(1, -1)}</em>;
    // Tolerate doubled brackets pasted from the dashboard, e.g.
    // [[my portfolio]](https://sayedportfolio.online), as well as the
    // standard [my portfolio](url) form.
    const link = part.match(/^\[{1,2}([^\]]+)\]{1,2}\(([^)]+)\)$/);
    if (link) {
      // Only safe protocols become links (dashboard text is trusted, but
      // a javascript:/data: URL must never render as a clickable href).
      const href = link[2].trim();
      if (!/^(https?:\/\/|mailto:|\/)/i.test(href)) return <React.Fragment key={key}>{link[1]}</React.Fragment>;
      return (
        <a key={key} href={href} className="text-amber-700 dark:text-amber-300 underline underline-offset-4 hover:text-amber-800 dark:hover:text-amber-200">
          {link[1]}
        </a>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

// Inline-only markdown for short dashboard fields (blurb, teaser, quote):
// pasted **bold**, *italic* and [links](url) render with site styling.
export function StoryInline({ text }: { text: string }) {
  return <>{inline(text, "in")}</>;
}

export function StoryMarkdown({ markdown }: { markdown: string }) {
  const blocks: React.ReactNode[] = [];
  // Dashboard text fields are plain text: pasting paragraphs separated by a
  // single Enter (no blank line) must still render as separate paragraphs,
  // matching the template look. Proper markdown (blank lines present, as in
  // chapter bodies) is left untouched.
  const normalized =
    markdown.includes("\n") && !markdown.includes("\n\n")
      ? markdown.replace(/\n(?!\n)/g, "\n\n")
      : markdown;
  const lines = normalized.split("\n");
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }
    if (/^-{3,}$/.test(line)) {
      blocks.push(<hr key={k++} className="my-8 border-black/10 dark:border-white/10" />);
      i++; continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(<h2 key={k++} className="mt-12 mb-4 text-2xl font-extrabold text-amber-900 dark:text-amber-100">{inline(line.slice(2), `h${k}`)}</h2>);
      i++; continue;
    }
    if (line.startsWith("### ")) {
      blocks.push(<h3 key={k++} dir="ltr" className="mt-10 mb-3 text-left text-xl font-bold text-amber-700 dark:text-amber-300">{line.slice(4)}</h3>);
      i++; continue;
    }
    if (line.startsWith("## ")) {
      // Scene break: a wider gap and a small centred ornament before every
      // scene heading except the first, so scenes never read as glued
      // together. Automatic from the markdown; dashboard text is untouched.
      if (blocks.length > 0) {
        blocks.push(
          <div key={k++} aria-hidden="true" className="mt-20 mb-2 text-center text-lg tracking-[0.6em] text-amber-600/80 dark:text-amber-500/80">
            ···
          </div>
        );
      }
      blocks.push(
        <h2 key={k++} className={`${blocks.length > 1 ? "mt-6" : "mt-14"} mb-6 text-center text-2xl font-bold text-amber-900 dark:text-amber-100`}>
          <span className="text-amber-600/70 dark:text-amber-500/70">❦ </span>{line.slice(3)}<span className="text-amber-600/70 dark:text-amber-500/70"> ❦</span>
        </h2>
      );
      i++; continue;
    }
    if (line.startsWith("> ")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) { buf.push(lines[i].trim().slice(2)); i++; }
      blocks.push(
        <blockquote key={k++} className="my-6 border-s-2 border-amber-500/60 bg-black/5 dark:bg-white/5 px-5 py-4 text-center text-lg leading-9 text-neutral-800 dark:text-amber-50">
          {buf.map((b, j) => <p key={j}>{inline(b, `q${k}-${j}`)}</p>)}
        </blockquote>
      );
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) { buf.push(lines[i].trim().replace(/^[-*]\s+/, "")); i++; }
      blocks.push(
        <ul key={k++} className="my-5 list-disc space-y-2 ps-6 leading-8 text-neutral-800 dark:text-neutral-200">
          {buf.map((b, j) => <li key={j}>{inline(b, `li${k}-${j}`)}</li>)}
        </ul>
      );
      continue;
    }
    const buf = [line]; i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|>\s|[-*]\s|-{3,}$)/.test(lines[i].trim())) {
      buf.push(lines[i].trim()); i++;
    }
    blocks.push(<p key={k++} className="my-4 text-lg leading-9 text-neutral-800 dark:text-neutral-200">{inline(buf.join(" "), `p${k}`)}</p>);
  }
  return <div>{blocks}</div>;
}
