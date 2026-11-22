/**
 * WCAG 2.x contrast check for every text/background, button and UI-component pair, in both
 * themes, read straight from src/theme/tokens.ts.
 *   body text ≥ 4.5 · large text (≥ 24px, or ≥ 18.66px bold) ≥ 3 · UI components ≥ 3
 * Palette values are NEVER changed here. Failing pairs must be listed in KNOWN with the usage
 * rule that avoids them and a proposed minimal adjustment (computed below); any other failure
 * exits 1.
 * Run: npm run check:contrast
 */
import { palettes } from '../src/theme/tokens.ts';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => {
  const [r, g, b] = hex(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const toHex = (rgb) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(Math.min(255, Math.max(0, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase();
/** Smallest mix of `fg` toward black/white (whichever helps) that reaches `min` on `bg`. */
const propose = (fg, bg, min) => {
  const towards = lum(bg) > 0.18 ? [0, 0, 0] : [255, 255, 255];
  const base = hex(fg);
  for (let t = 0.01; t <= 1; t += 0.01) {
    const c = toHex(base.map((v, i) => v + (towards[i] - v) * t));
    if (ratio(c, bg) >= min) return c;
  }
  return null;
};

const TEXT = 4.5;
const LARGE = 3;
const UI = 3;

/** [fg, bg, min, kind] using token names. */
const PAIRS = [
  ...['background', 'surface', 'surfaceSecondary'].flatMap((bg) => [
    ['textPrimary', bg, TEXT, 'body text'],
    ['textSecondary', bg, TEXT, 'secondary text'],
    ['primary', bg, TEXT, 'link / ghost button'],
    ['error', bg, TEXT, 'error text'],
    ['success', bg, TEXT, 'status text'],
    ['warning', bg, TEXT, 'status text'],
    ['info', bg, TEXT, 'status text'],
    ['accent', bg, LARGE, 'accent large text / icon'],
  ]),
  ['onPrimary', 'primary', TEXT, 'primary button label'],
  ['onAccent', 'accentFill', TEXT, 'action button label'],
  ['primary', 'background', UI, 'primary button vs page'],
  ['accentFill', 'background', UI, 'action button vs page'],
  ['accentFill', 'surface', UI, 'action button vs card'],
  ['borderStrong', 'surface', UI, 'input boundary'],
  ['borderStrong', 'background', UI, 'input boundary'],
  ['primary', 'surfaceSecondary', UI, 'selected chip / toggle'],
];

/** Documented, accepted failures: theme:fg/bg → usage rule + proposal. */
const KNOWN = {
  'light:textSecondary/surfaceSecondary':
    'Rule: on surfaceSecondary, secondary text is only used at ≥ 18px semibold (large); chips use textPrimary.',
  'light:warning/background':
    'Rule: warning text is shown on surface (cards), or as an icon + textPrimary label on background.',
  'light:warning/surfaceSecondary': 'Rule: warning text is not placed on surfaceSecondary.',
  'light:success/background':
    'Rule (4.4996:1, borderline): success text is shown on surface, or as icon + textPrimary label.',
  'light:success/surfaceSecondary': 'Rule: success text is not placed on surfaceSecondary.',
};

let unexplained = 0;
const rows = [];
for (const theme of ['light', 'dark']) {
  const p = palettes[theme];
  for (const [fg, bg, min, kind] of PAIRS) {
    const r = ratio(p[fg], p[bg]);
    const ok = r >= min;
    const key = `${theme}:${fg}/${bg}`;
    let status = ok ? 'PASS' : KNOWN[key] ? 'KNOWN' : 'FAIL';
    if (status === 'FAIL') unexplained++;
    rows.push({
      theme,
      pair: `${fg} on ${bg}`,
      kind,
      fg: p[fg],
      bg: p[bg],
      ratio: r,
      min,
      status,
      key,
    });
  }
}

const pad = (s, n) => String(s).padEnd(n);
console.log(
  pad('theme', 6) +
    pad('pair', 36) +
    pad('use', 26) +
    pad('colours', 20) +
    pad('ratio', 8) +
    pad('min', 5) +
    'result',
);
for (const r of rows) {
  console.log(
    pad(r.theme, 6) +
      pad(r.pair, 36) +
      pad(r.kind, 26) +
      pad(`${r.fg} / ${r.bg}`, 20) +
      pad(r.ratio.toFixed(2), 8) +
      pad(r.min, 5) +
      r.status,
  );
}

// Spec pair superseded by a documented token (informational).
const specRatio = ratio(palettes.light.onAccent, palettes.light.accent);
console.log(
  `\nINFO  light onAccent ${palettes.light.onAccent} on spec accent ${palettes.light.accent} = ${specRatio.toFixed(2)} ` +
    `(< 4.5) → filled action buttons use accentFill ${palettes.light.accentFill} ` +
    `(${ratio(palettes.light.onAccent, palettes.light.accentFill).toFixed(2)}).`,
);

const known = rows.filter((r) => r.status !== 'PASS');
if (known.length) {
  console.log('\nFailing pairs (documented) and proposed minimal adjustment:');
  for (const r of known) {
    const fix = propose(r.fg, r.bg, r.min);
    console.log(
      `  ${r.status.padEnd(5)} ${r.theme} ${r.pair} ${r.ratio.toFixed(2)} < ${r.min}` +
        `\n        ${KNOWN[r.key] ?? 'NOT DOCUMENTED'}` +
        `\n        Proposal: ${r.pair.split(' on ')[0]} ${r.fg} → ${fix} (${fix ? ratio(fix, r.bg).toFixed(2) : '-'}:1)`,
    );
  }
}

console.log(
  `\n${rows.filter((r) => r.status === 'PASS').length} pass, ${rows.filter((r) => r.status === 'KNOWN').length} documented, ${unexplained} undocumented failures.`,
);
process.exit(unexplained ? 1 : 0);
