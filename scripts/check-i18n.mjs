/**
 * i18n guard. Exits 1 on any problem.
 *  1. ES/EN key parity (no missing / extra keys) and no empty strings.
 *  2. Same {{interpolation}} variables in both languages.
 *  3. Banned vocabulary (AGENTS.md rules 1 and 3) in any locale.
 *  4. Hard-coded user-facing strings in src/**\/*.tsx (JSX text, a11y/placeholder/title props).
 * Run: npm run check:i18n
 */
import fs from 'node:fs';
import path from 'node:path';

import en from '../src/i18n/locales/en.ts';
import es from '../src/i18n/locales/es.ts';

const problems = [];
const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'string' ? [[prefix + k, v]] : flatten(v, `${prefix}${k}.`),
  );
const esMap = new Map(flatten(es));
const enMap = new Map(flatten(en));

for (const k of esMap.keys()) if (!enMap.has(k)) problems.push(`missing in en: ${k}`);
for (const k of enMap.keys()) if (!esMap.has(k)) problems.push(`missing in es: ${k}`);

const vars = (s) =>
  [...s.matchAll(/\{\{\s*(\w+)\s*\}\}/g)]
    .map((m) => m[1])
    .sort()
    .join(',');
for (const [k, v] of esMap) {
  const e = enMap.get(k);
  if (!v.trim()) problems.push(`empty es: ${k}`);
  if (e !== undefined && !e.trim()) problems.push(`empty en: ${k}`);
  if (e !== undefined && vars(v) !== vars(e))
    problems.push(`interpolation mismatch ${k}: es{${vars(v)}} en{${vars(e)}}`);
}

const BANNED = [
  /\bemplead[oa]s?\b/i,
  /\bempleador(es|as?)?\b/i,
  /\bpostulad[oa]s?\b/i,
  /\bpostular(me|se)?\b/i,
  /\bgarantizad[oa]s?\b/i,
  /\blos mejores\b/i,
  /\bemployers?\b/i,
  /\bemployees?\b/i,
  /\bapplicants?\b/i,
  /\bguarantee(d)?\b/i,
  /\bthe best\b/i,
];
for (const [lang, map] of [
  ['es', esMap],
  ['en', enMap],
])
  for (const [k, v] of map)
    for (const re of BANNED) if (re.test(v)) problems.push(`banned term ${re} in ${lang}:${k}`);

// Hard-coded strings in components/routes.
const root = path.resolve(import.meta.dirname, '..');
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : /\.tsx$/.test(d.name) ? [p] : [];
  });
const JSX_TEXT = />\s*([^<>{}\n]*\p{L}{2,}[^<>{}\n]*)\s*</gu;
const PROP_TEXT =
  /\b(accessibilityLabel|accessibilityHint|placeholder|title|label|aria-label)=["']([^"']*\p{L}{2,}[^"']*)["']/gu;
for (const file of walk(path.join(root, 'src'))) {
  const rel = path.relative(root, file);
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(JSX_TEXT)) {
    const text = m[1].trim();
    if (!text || /^[\s\p{P}\d]*$/u.test(text)) continue;
    // Skip TS generics / comparisons that look like `a > b < c`.
    if (/[=;()]/.test(text)) continue;
    const line = src.slice(0, m.index).split('\n').length;
    problems.push(`hard-coded JSX text ${rel}:${line}: "${text}"`);
  }
  for (const m of src.matchAll(PROP_TEXT)) {
    const line = src.slice(0, m.index).split('\n').length;
    problems.push(`hard-coded ${m[1]} ${rel}:${line}: "${m[2]}"`);
  }
}

if (problems.length) {
  console.error(`i18n check FAILED (${problems.length}):\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log(
  `i18n check OK — ${esMap.size} keys in es and en, interpolation consistent, no banned terms, no hard-coded strings.`,
);
