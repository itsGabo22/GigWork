/**
 * GigWork logo geometry — hand-traced from design-source/logo-source.png (owner's original).
 * Coordinates are in the source PNG's pixel space (1254×1254, mark area ≈ x 309–885, y 145–580),
 * measured from pixel runs. Single source for the SVGs (true curves) and the 3D intro (polygons).
 */
import polygonClipping from 'polygon-clipping';

export const BRAND = { purple: '#401080', orange: '#FF7900', white: '#FFFFFF', night: '#100D18' };

// ---- primitives -----------------------------------------------------------------------------
export const RING = { cx: 667, cy: 362, r: 218 };
/** Briefcase body: rounded rect with per-corner radii. */
export const BODY = { x0: 548, y0: 283, x1: 768, y1: 488, tl: 40, tr: 12, br: 85, bl: 80 };
/** Handle (outer, white) — bottom extends under the body top so they fuse. */
export const HANDLE = { x0: 622, y0: 237, x1: 726, y1: 300, r: 22 };
/** Handle hole (shows the G colour) — open at the bottom where it meets the body. */
export const HANDLE_HOLE = { x0: 643, y0: 258, x1: 705, y1: 283, r: 12 };
/** Clasp on the strap. */
export const CLASP = { x0: 652, y0: 353, x1: 699, y1: 410, r: 9 };
/** The G's opening (cut on the line x + y = 1090, above the crossbar). */
export const OPENING = [
  [744, 283.5],
  [772, 283.5],
  [800, 291],
  [1000, 90],
  [1000, 352],
  [760, 363],
  [756, 300],
];
/** Strap = G crossbar: curved band across the body, continuing to the ring's right edge. */
export const STRAP_PATH =
  'M540 349 Q620 372 700 367 L768 362 L900 356 L900 402 L768 396 Q650 392 540 372 Z';
/** Speed lines: rounded bars (left → right). */
export const LINES = [
  { x0: 369, y0: 276, x1: 517, y1: 319 },
  { x0: 309, y0: 352, x1: 431, y1: 395 },
  { x0: 360, y0: 427, x1: 492, y1: 470 },
];
/** Mark bounding box (with a small margin) and visual centre. */
export const MARK_BOX = { x: 299, y: 135, w: 596, h: 455 };
export const MARK_CENTER = { x: 597, y: 362 };

// ---- SVG path builders ----------------------------------------------------------------------
const f = (n) => +n.toFixed(2);
export function roundedRectPath({ x0, y0, x1, y1, tl, tr, br, bl }) {
  return [
    `M${f(x0 + tl)} ${f(y0)}`,
    `H${f(x1 - tr)}`,
    `A${tr} ${tr} 0 0 1 ${f(x1)} ${f(y0 + tr)}`,
    `V${f(y1 - br)}`,
    `A${br} ${br} 0 0 1 ${f(x1 - br)} ${f(y1)}`,
    `H${f(x0 + bl)}`,
    `A${bl} ${bl} 0 0 1 ${f(x0)} ${f(y1 - bl)}`,
    `V${f(y0 + tl)}`,
    `A${tl} ${tl} 0 0 1 ${f(x0 + tl)} ${f(y0)}`,
    'Z',
  ].join(' ');
}
const topRounded = ({ x0, y0, x1, y1, r }) =>
  roundedRectPath({ x0, y0, x1, y1, tl: r, tr: r, br: 0, bl: 0 });
const allRounded = ({ x0, y0, x1, y1, r }) =>
  roundedRectPath({ x0, y0, x1, y1, tl: r, tr: r, br: r, bl: r });
const linePath = ({ x0, y0, x1, y1 }) => {
  const r = (y1 - y0) / 2;
  return allRounded({ x0, y0, x1, y1, r });
};
const polyPath = (pts) => `M${pts.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;

/**
 * Mark as SVG elements.
 * @param {object} c colours: g (ring), body (briefcase), lines; `id` keeps mask ids unique.
 * `knockout` cuts a gap of `gap` px around the speed lines (used for one-colour versions).
 */
export function markElements({ g, body, lines, id = 'm', knockout = false, gap = 14 }) {
  const ringMask = `${id}-ring`;
  const clip = `${id}-clip`;
  const lineEls = LINES.map((l) => `<path d="${linePath(l)}" fill="${lines}"/>`).join('');
  const knock = knockout
    ? LINES.map(
        (l) =>
          `<path d="${linePath(l)}" fill="#000" stroke="#000" stroke-width="${gap * 2}" stroke-linejoin="round"/>`,
      ).join('')
    : '';
  const bodyEls =
    body === 'none'
      ? ''
      : `<path d="${roundedRectPath(BODY)}" fill="${body}"/><path d="${topRounded(HANDLE)}" fill="${body}"/>`;
  // When body === 'none' the briefcase is cut out of the ring instead of painted.
  const bodyCut =
    body === 'none'
      ? `<path d="${roundedRectPath(BODY)}" fill="#000"/><path d="${topRounded(HANDLE)}" fill="#000"/>`
      : '';
  const detailMask = `${id}-detail`;
  return `
  <defs>
    <clipPath id="${clip}"><circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r}"/></clipPath>
    <mask id="${ringMask}" maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
      <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r}" fill="#fff"/>
      <path d="${polyPath(OPENING)}" fill="#000"/>
      ${bodyCut}${knock}
    </mask>
    <mask id="${detailMask}" maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
      <rect width="1254" height="1254" fill="#fff"/>${knock}
    </mask>
  </defs>
  <g mask="url(#${ringMask})">
    <circle cx="${RING.cx}" cy="${RING.cy}" r="${RING.r}" fill="${g}"/>
  </g>
  ${bodyEls}
  <g mask="url(#${detailMask})" clip-path="url(#${clip})">
    <path d="${topRounded(HANDLE_HOLE)}" fill="${g}"/>
    <path d="${STRAP_PATH}" fill="${g}"/>
    <path d="${allRounded(CLASP)}" fill="${g}"/>
  </g>
  ${lineEls}`;
}

// ---- polygons (for the 3D intro) ------------------------------------------------------------
function sampleArc(cx, cy, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}
function rrPoly({ x0, y0, x1, y1, tl, tr, br, bl }, seg = 6) {
  const P = Math.PI;
  const pts = [];
  const arc = (cx, cy, r, a0, a1) =>
    r > 0 ? pts.push(...sampleArc(cx, cy, r, a0, a1, seg)) : pts.push([cx, cy]);
  arc(x1 - tr, y0 + tr, tr, -P / 2, 0);
  arc(x1 - br, y1 - br, br, 0, P / 2);
  arc(x0 + bl, y1 - bl, bl, P / 2, P);
  arc(x0 + tl, y0 + tl, tl, P, (3 * P) / 2);
  return pts;
}
function quad(p0, c, p1, n = 10) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([
      u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
    ]);
  }
  return out;
}
const ring = (pts) => [pts.concat([pts[0]])];

export function logoPolygons() {
  const circle = ring(sampleArc(RING.cx, RING.cy, RING.r, 0, Math.PI * 2, 72).slice(0, -1));
  const body = ring(rrPoly(BODY));
  const handle = ring(rrPoly({ ...HANDLE, tl: HANDLE.r, tr: HANDLE.r, br: 0, bl: 0 }, 4));
  const hole = ring(
    rrPoly({ ...HANDLE_HOLE, tl: HANDLE_HOLE.r, tr: HANDLE_HOLE.r, br: 0, bl: 0 }, 3),
  );
  const clasp = ring(rrPoly({ ...CLASP, tl: 9, tr: 9, br: 9, bl: 9 }, 2));
  const opening = ring(OPENING);
  const strap = ring([
    ...quad([540, 349], [620, 372], [700, 367]),
    [768, 362],
    [900, 356],
    [900, 402],
    [768, 396],
    ...quad([768, 396], [650, 392], [540, 372]).slice(1),
  ]);
  const strapInRing = polygonClipping.intersection(strap, circle);
  const gRing = polygonClipping.union(
    polygonClipping.difference(circle, opening, body, handle),
    polygonClipping.intersection(hole, circle),
    strapInRing,
    clasp,
  );
  const briefcase = polygonClipping.difference(
    polygonClipping.union(body, handle),
    hole,
    strap,
    clasp,
  );
  const lines = LINES.map((l) => {
    const r = (l.y1 - l.y0) / 2;
    return ring(rrPoly({ ...l, tl: r, tr: r, br: r, bl: r }, 5));
  });
  return { gRing, briefcase, lines };
}
