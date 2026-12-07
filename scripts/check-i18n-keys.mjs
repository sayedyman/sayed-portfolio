// FE-02: FC2 — en.json and ar.json must have identical key sets.
// Structural comparison: every leaf path (objects recursed, arrays recursed
// with [i] indices) plus every array length must match in both directions.
// Also reports (informational, exit 0) Arabic values identical to English
// (fallback/draft) and values carrying a `TODO i18n` marker, for the
// known-gaps file (plan §13 AC8).
// Usage: node scripts/check-i18n-keys.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const enPath = path.join(root, 'src/i18n/messages/en.json');
const arPath = path.join(root, 'src/i18n/messages/ar.json');

const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const ar = JSON.parse(fs.readFileSync(arPath, 'utf8'));

// Walk a value, collecting scalar leaf paths and array lengths.
function walk(value, prefix, leaves, lengths) {
  if (Array.isArray(value)) {
    lengths.set(prefix, value.length);
    value.forEach((item, i) => walk(item, `${prefix}[${i}]`, leaves, lengths));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      walk(child, prefix ? `${prefix}.${key}` : key, leaves, lengths);
    }
    return;
  }
  leaves.set(prefix, value);
}

const enLeaves = new Map();
const enLengths = new Map();
const arLeaves = new Map();
const arLengths = new Map();
walk(en, '', enLeaves, enLengths);
walk(ar, '', arLeaves, arLengths);

let failures = 0;
for (const key of enLeaves.keys()) {
  if (!arLeaves.has(key)) {
    console.log(`MISSING in ar.json: ${key}`);
    failures++;
  }
}
for (const key of arLeaves.keys()) {
  if (!enLeaves.has(key)) {
    console.log(`EXTRA in ar.json: ${key}`);
    failures++;
  }
}
for (const [key, length] of enLengths) {
  if (!arLengths.has(key)) {
    console.log(`MISSING in ar.json: ${key} (array)`);
    failures++;
  } else if (arLengths.get(key) !== length) {
    console.log(`ARRAY LENGTH MISMATCH ${key}: en=${length} ar=${arLengths.get(key)}`);
    failures++;
  }
}
for (const key of arLengths.keys()) {
  if (!enLengths.has(key)) {
    console.log(`EXTRA in ar.json: ${key} (array)`);
    failures++;
  }
}

// Gaps report: English-equal string values and TODO i18n markers.
const gaps = [];
for (const [key, value] of enLeaves) {
  if (typeof value !== 'string') continue;
  const arValue = arLeaves.get(key);
  if (typeof arValue !== 'string') continue;
  if (arValue === value) gaps.push(`${key}: Arabic value identical to English`);
  if (arValue.includes('TODO i18n')) gaps.push(`${key}: carries TODO i18n marker`);
}

console.log(`keys: en=${enLeaves.size} ar=${arLeaves.size} (arrays en=${enLengths.size} ar=${arLengths.size})`);
if (gaps.length > 0) {
  console.log(`\nKnown gaps (${gaps.length}):`);
  for (const gap of gaps) console.log(`  - ${gap}`);
} else {
  console.log('\nKnown gaps: none');
}

if (failures > 0) {
  console.log(`\nFAIL: ${failures} key-set mismatch(es)`);
  process.exit(1);
}
console.log('\nPASS: en.json and ar.json have identical key sets');
