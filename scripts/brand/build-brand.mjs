/**
 * Builds every brand asset from scripts/brand/geometry.mjs:
 *   assets/brand/*.svg            vector logo (mark, full, app icon)
 *   assets/brand/png/*.png        previews
 *   assets/generated/*.png        Android icon, adaptive layers, notification icon, splash image
 *   src/features/intro/logoShapes.generated.ts   polygons for the 3D intro (no SVGLoader on device)
 *   .verification/phase-0/logo-compare.png       original vs vector (local only, gitignored)
 * Run: npm run brand:build
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import {
  BRAND,
  MARK_BOX,
  MARK_CENTER,
  markElements,
  logoPolygons,
  roundedRectPath,
} from './geometry.mjs';

const { parse: parseFont } = createRequire(import.meta.url)('opentype.js');

const root = path.resolve(import.meta.dirname, '..', '..');
const out = (...p) => path.join(root, ...p);
const write = (p, s) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s);
  console.log('wrote', path.relative(root, p));
};
const png = async (svg, file, size) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg), { density: 300 })
    .resize(size.w ?? size, size.h ?? size)
    .png()
    .toFile(file);
  console.log('wrote', path.relative(root, file));
};
const svgDoc = (vb, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${body}\n</svg>\n`;

// ---- 1. mark ------------------------------------------------------------------------------
const mb = MARK_BOX;
const markVB = `${mb.x} ${mb.y} ${mb.w} ${mb.h}`;
const colourMark = (id) =>
  markElements({ g: BRAND.purple, body: BRAND.white, lines: BRAND.orange, id });
const markSvg = svgDoc(markVB, `<title>GigWork</title>${colourMark('mk')}`);
write(out('assets/brand/logo-mark.svg'), markSvg);

// ---- 2. wordmark (Outfit Bold glyphs converted to paths) ----------------------------------
const fontBuf = fs.readFileSync(
  out('node_modules/@expo-google-fonts/outfit/800ExtraBold/Outfit_800ExtraBold.ttf'),
);
const font = parseFont(
  fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength),
);
const CAP = 156; // cap height in source px (measured from the PNG wordmark)
const fontSize = (CAP * font.unitsPerEm) / font.tables.os2.sCapHeight;
const BASELINE = 772;
// Manual layout (opentype.js can't run Outfit's GSUB ccmp lookups): glyph advances + kerning.
const scale = fontSize / font.unitsPerEm;
const TRACKING = -0.02 * fontSize; // the source wordmark is set slightly tight
const glyphsOf = (s) => [...s].map((ch) => font.charToGlyph(ch));
const layout = (text, x0) => {
  const gs = glyphsOf(text);
  let x = x0;
  const parts = [];
  gs.forEach((g, i) => {
    parts.push(g.getPath(x, BASELINE, fontSize).toPathData(2));
    x += g.advanceWidth * scale + TRACKING;
    if (gs[i + 1]) x += font.getKerningValue(g, gs[i + 1]) * scale;
  });
  return { d: parts.join(''), width: x - x0 };
};
const gigW =
  layout('Gig', 0).width +
  font.getKerningValue(font.charToGlyph('g'), font.charToGlyph('W')) * scale -
  0.035 * fontSize; // "Gig" and "Work" sit closer together in the source
const workW = layout('Work', 0).width;
const total = gigW + workW;
const startX = 627 - total / 2; // source wordmark is centred on x≈627
const gigPath = layout('Gig', startX).d;
const workPath = layout('Work', startX + gigW).d;
console.log(`wordmark width ${total.toFixed(0)} (source ≈ 905), font size ${fontSize.toFixed(1)}`);
const word = `<path d="${gigPath}" fill="${BRAND.purple}"/><path d="${workPath}" fill="${BRAND.orange}"/>`;
const fullX0 = Math.min(startX - 15, mb.x);
const fullX1 = Math.max(startX + total + 15, mb.x + mb.w);
const fullVB = `${fullX0.toFixed(0)} ${mb.y} ${(fullX1 - fullX0).toFixed(0)} ${845 - mb.y}`;
const fullSvg = svgDoc(fullVB, `<title>GigWork</title>${colourMark('fl')}${word}`);
write(out('assets/brand/logo-full.svg'), fullSvg);

// ---- 3. app icon (inverted: white G, purple briefcase) --------------------------------------
// Square tile in source coordinates centred on the mark.
const S = 760;
const tx = MARK_CENTER.x - S / 2;
const ty = MARK_CENTER.y - S / 2;
const iconInner = markElements({
  g: BRAND.white,
  body: BRAND.purple,
  lines: BRAND.orange,
  id: 'ic',
});
const tile = roundedRectPath({
  x0: tx,
  y0: ty,
  x1: tx + S,
  y1: ty + S,
  tl: 170,
  tr: 170,
  br: 170,
  bl: 170,
});
const appIconSvg = svgDoc(
  `${tx} ${ty} ${S} ${S}`,
  `<title>GigWork</title><path d="${tile}" fill="${BRAND.purple}"/>${iconInner}`,
);
write(out('assets/brand/app-icon.svg'), appIconSvg);

// ---- 4. Android layers ---------------------------------------------------------------------
// Adaptive icon: 108dp canvas, safe zone = 66dp circle → content radius ≤ 30.5% of the canvas.
// Mark content radius (from MARK_CENTER) ≈ 290 source px → canvas side = 290 / 0.29 = 1000.
const CANVAS = 290 / 0.29;
const sq = (cx, cy, side) => `${cx - side / 2} ${cy - side / 2} ${side} ${side}`;
const fgVB = sq(MARK_CENTER.x, MARK_CENTER.y, CANVAS);
const fgSvg = svgDoc(fgVB, iconInner.replaceAll('ic-', 'fg-'));
const bgSvg = svgDoc('0 0 100 100', `<rect width="100" height="100" fill="${BRAND.purple}"/>`);
const monoSvg = svgDoc(
  fgVB,
  markElements({ g: '#fff', body: 'none', lines: '#fff', id: 'mo', knockout: true, gap: 14 }),
);
// Splash image: REVERSED mark (white G, purple briefcase) — the brand purple G on #100D18 is only
// ~1.6:1, so dark backgrounds use the app-icon artwork without its tile. Same safe-zone framing.
const splashSvg = svgDoc(fgVB, iconInner.replaceAll('ic-', 'sp-'));
// Reversed mark for dark backgrounds (intro finale, splash).
const reversedSvg = svgDoc(markVB, '<title>GigWork</title>' + iconInner.replaceAll('ic-', 'rv-'));
write(out('assets/brand/logo-mark-reversed.svg'), reversedSvg);
// Legacy/full icon (used for `icon`): full-bleed square tile.
const fullIconSvg = svgDoc(
  `${tx} ${ty} ${S} ${S}`,
  `<rect x="${tx}" y="${ty}" width="${S}" height="${S}" fill="${BRAND.purple}"/>${iconInner.replaceAll('ic-', 'fi-')}`,
);
// Notification icon: white silhouette, tighter framing (Android tints it).
const notifVB = sq(MARK_CENTER.x, MARK_CENTER.y, 640);
const notifSvg = svgDoc(
  notifVB,
  markElements({ g: '#fff', body: 'none', lines: '#fff', id: 'nt', knockout: true, gap: 18 }),
);

const run = async () => {
  await png(markSvg, out('assets/brand/png/logo-mark.png'), { w: 1192, h: 910 });
  const fullMeta = fullVB.split(' ').map(Number);
  await png(fullSvg, out('assets/brand/png/logo-full.png'), {
    w: Math.round(fullMeta[2] * 1.5),
    h: Math.round(fullMeta[3] * 1.5),
  });
  await png(appIconSvg, out('assets/brand/png/app-icon.png'), 1024);
  await png(fullIconSvg, out('assets/generated/icon.png'), 1024);
  await png(fgSvg, out('assets/generated/adaptive-foreground.png'), 1024);
  await png(bgSvg, out('assets/generated/adaptive-background.png'), 1024);
  await png(monoSvg, out('assets/generated/adaptive-monochrome.png'), 1024);
  await png(splashSvg, out('assets/generated/splash-icon.png'), 1024);
  await png(reversedSvg, out('assets/brand/png/logo-mark-reversed.png'), { w: 1192, h: 910 });
  await png(notifSvg, out('assets/generated/notification-icon.png'), 96);

  // ---- 5. 3D shapes for the intro ------------------------------------------------------------
  const { gRing, briefcase, lines } = logoPolygons();
  const norm = (mp) =>
    mp.map((poly) =>
      poly.map((ring) =>
        ring
          .slice(0, -1) // drop closing duplicate
          .map(([x, y]) => [
            +((x - MARK_CENTER.x) / 218).toFixed(4),
            +(-(y - MARK_CENTER.y) / 218).toFixed(4),
          ]),
      ),
    );
  const ts = `// AUTO-GENERATED by scripts/brand/build-brand.mjs — do not edit by hand.
// Logo polygons in mark units (G radius = 1, origin = mark centre, +y up).
// MultiPolygon = Polygon[]; Polygon = [outer, ...holes]; Ring = [x, y][].
export type Ring = readonly (readonly [number, number])[];
export type Polygon = readonly Ring[];
export type MultiPolygon = readonly Polygon[];

export const G_RING: MultiPolygon = ${JSON.stringify(norm(gRing))};
export const BRIEFCASE: MultiPolygon = ${JSON.stringify(norm(briefcase))};
export const SPEED_LINES: MultiPolygon = ${JSON.stringify(lines.map((l) => norm([l])[0]))};
/** Ring centre offset from the mark centre, in mark units. */
export const RING_OFFSET_X = ${((667 - MARK_CENTER.x) / 218).toFixed(4)};
`;
  write(out('src/features/intro/logoShapes.generated.ts'), ts);

  // ---- 6. comparison (local verification only) --------------------------------------------
  const src = out('design-source/logo-source.png');
  if (fs.existsSync(src)) {
    fs.mkdirSync(out('.verification/phase-0'), { recursive: true });
    const left = await sharp(src)
      .extract({ left: 150, top: 120, width: 960, height: 1100 })
      .toBuffer();
    const vecFull = await sharp(Buffer.from(fullSvg), { density: 300 })
      .resize({ width: 960, height: 760, fit: 'contain', background: '#ffffff' })
      .flatten({ background: '#ffffff' })
      .toBuffer();
    const vecIcon = await sharp(Buffer.from(appIconSvg)).resize(300, 300).png().toBuffer();
    const vecMarkDark = await sharp(Buffer.from(markSvg)).resize(260, 200).png().toBuffer();
    await sharp({ create: { width: 1960, height: 1100, channels: 3, background: '#ffffff' } })
      .composite([
        { input: left, left: 0, top: 0 },
        { input: vecFull, left: 1000, top: 0 },
        { input: vecIcon, left: 1330, top: 780 },
        {
          input: await sharp({
            create: { width: 300, height: 300, channels: 3, background: BRAND.night },
          })
            .png()
            .toBuffer(),
          left: 1650,
          top: 780,
        },
        { input: vecMarkDark, left: 1670, top: 830 },
      ])
      .png()
      .toFile(out('.verification/phase-0/logo-compare.png'));
    console.log('wrote .verification/phase-0/logo-compare.png');
  }
};
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
