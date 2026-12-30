"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CommandBlock({
  command,
  copyLabel,
  copiedLabel,
  className = "",
}: {
  command: string;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const area = document.createElement("textarea");
      area.value = command;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      dir="ltr"
      className={`flex flex-col gap-3 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center ${className}`}
    >
      <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all px-2 py-2 text-sm text-foreground">{command}</pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? copiedLabel : copyLabel}
        title={copied ? copiedLabel : copyLabel}
        className="inline-flex shrink-0 items-center gap-1.5 self-end rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-primary hover:text-primary-foreground cursor-pointer sm:self-center"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}
