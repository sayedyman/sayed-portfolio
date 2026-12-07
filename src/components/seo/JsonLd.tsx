// JSON-LD is injected with dangerouslySetInnerHTML, so the serialized JSON
// must never contain a sequence that can break out of the <script> element.
// The CSP is not a backstop (script-src includes 'unsafe-inline' and
// 'unsafe-eval', pre-existing). Escape every character that can close the
// script element or smuggle markup: <, > and & become \uXXXX escapes, and
// U+2028 / U+2029 (valid inside JSON strings, line terminators in JS)
// likewise. JSON.parse of the escaped output yields the original values.
function escapeJsonLd(json: string): string {
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: escapeJsonLd(JSON.stringify(data)) }}
    />
  );
}
