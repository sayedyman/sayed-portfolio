// FE-02: FC3 — no hardcoded user-facing string in touched components.
// Scans JSX text nodes and aria-label / title / placeholder / alt attribute
// literals in the FE-02 scope:
//   src/components/** (except src/components/admin/**),
//   src/app/[locale]/(site)/** (except the dev-only cta-preview page,
//   whose labels are intentionally excluded from the dictionaries),
//   src/config/faq.ts
// A literal is flagged when it contains letters and is not in the allowlist
// of proper nouns (brand names, person names). Skipped by design:
// className / href / import paths / URLs / keys / numbers / punctuation /
// console strings (not JSX). Translation calls (t('...')) are calls, not
// literals, so wired components pass.
// Usage: node scripts/check-hardcoded-strings.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SCAN_DIRS = [
  path.join(root, 'src/components'),
  path.join(root, 'src/app/[locale]/(site)'),
];
const SCAN_FILES = [path.join(root, 'src/config/faq.ts')];
const EXCLUDED_DIR = path.join(root, 'src/components/admin');
const EXCLUDED_PAGE = path.join(root, 'src/app/[locale]/(site)/cta-preview');
const CHECKED_ATTRS = new Set(['aria-label', 'title', 'placeholder', 'alt']);

// Proper nouns that may appear as literals: brand names and the user's name.
// ("Sayed" / "Elghanam" are the two spans of the giant hero headline name.)
const ALLOWLIST = new Set([
  'LinkedIn',
  'Behance',
  'GitHub',
  'YouTube',
  'Sayed Elghanam',
  'Sayed Ayman Elghanam',
  'Sayed',
  'Elghanam',
]);

const HAS_LETTER = /\p{L}/u;

// JSX text arrives entity-encoded (&quot; &apos; &amp; ...); decode before
// deciding whether the literal carries letters.
function decodeEntities(text) {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function collectFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === EXCLUDED_DIR || full.startsWith(`${EXCLUDED_DIR}/`)) continue;
      if (full === EXCLUDED_PAGE || full.startsWith(`${EXCLUDED_PAGE}/`)) continue;
      collectFiles(full, out);
    } else if (/\.tsx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const files = [...SCAN_FILES];
for (const dir of SCAN_DIRS) collectFiles(dir, files);

const findings = [];

function flag(file, node, text) {
  const trimmed = decodeEntities(text).trim();
  if (!trimmed) return;
  if (!HAS_LETTER.test(trimmed)) return; // numbers / punctuation / symbols
  if (ALLOWLIST.has(trimmed)) return;
  const { line, character } = node
    .getSourceFile()
    .getLineAndCharacterOfPosition(node.getStart());
  findings.push({
    file: path.relative(root, file),
    line: line + 1,
    col: character + 1,
    text: trimmed,
  });
}

function checkLiteral(file, node, text) {
  flag(file, node, text);
}

function visit(file, node) {
  // JSX text node: <p>Hello</p> — the "Hello" is a JsxText.
  if (ts.isJsxText(node)) {
    checkLiteral(file, node, node.text);
  }
  // JSX attribute literal: aria-label="..." / title="..." / placeholder="..." / alt="..."
  if (ts.isJsxAttribute(node) && CHECKED_ATTRS.has(node.name.getText())) {
    const init = node.initializer;
    if (init && ts.isStringLiteral(init)) {
      checkLiteral(file, init, init.text);
    } else if (init && ts.isJsxExpression(init)) {
      const expr = init.expression;
      if (expr && ts.isStringLiteral(expr)) checkLiteral(file, expr, expr.text);
      if (expr && ts.isTemplateExpression(expr)) {
        checkLiteral(file, expr, expr.head.text);
        for (const span of expr.templateSpans) checkLiteral(file, span, span.literal.text);
      }
    }
  }
  // String literal rendered as a JSX child: <p>{"Hello"}</p> or <p>{`Hello`}</p>.
  // Only when the expression is a direct child of a JSX element/fragment,
  // so className ternaries and other attribute expressions are not flagged.
  if (ts.isJsxExpression(node)) {
    const parent = node.parent;
    if (parent && (ts.isJsxElement(parent) || ts.isJsxFragment(parent))) {
      const expr = node.expression;
      if (expr && ts.isStringLiteral(expr)) checkLiteral(file, expr, expr.text);
      if (expr && ts.isTemplateExpression(expr)) {
        checkLiteral(file, expr, expr.head.text);
        for (const span of expr.templateSpans) checkLiteral(file, span, span.literal.text);
      }
    }
  }
  ts.forEachChild(node, (child) => visit(file, child));
}

for (const file of files) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  visit(file, source);
}

if (findings.length > 0) {
  console.log(`FAIL: ${findings.length} hardcoded user-facing string(s) in ${files.length} scanned files:`);
  for (const f of findings) {
    console.log(`  ${f.file}:${f.line}:${f.col}  "${f.text}"`);
  }
  process.exit(1);
}
console.log(`PASS: no hardcoded user-facing strings in ${files.length} scanned files`);
