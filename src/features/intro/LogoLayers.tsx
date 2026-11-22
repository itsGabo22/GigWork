import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { BRIEFCASE, G_RING, SPEED_LINES, type MultiPolygon } from './logoShapes.generated';

/** Mark extents in mark units (G radius = 1), padded slightly. */
export const VIEWBOX = { x: -1.36, y: -1.06, w: 2.72, h: 2.12 };
const VB = `${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`;

/** Mark-unit polygons (+y up) → SVG path (y down), even-odd fill for holes. */
function toPath(mp: MultiPolygon): string {
  return mp
    .flatMap((poly) =>
      poly.map(
        (ring) => 'M' + ring.map(([x, y]) => `${x.toFixed(4)} ${(-y).toFixed(4)}`).join('L') + 'Z',
      ),
    )
    .join('');
}

export const PATHS = {
  g: toPath(G_RING),
  briefcase: toPath(BRIEFCASE),
  lines: SPEED_LINES.map((l) => toPath([l])),
};

type LayerProps = { d: string; color: string; width: number };

/** One full-size layer of the mark (layers are stacked and animated independently). */
export function LogoLayer({ d, color, width }: LayerProps) {
  const height = (width * VIEWBOX.h) / VIEWBOX.w;
  return (
    <Svg width={width} height={height} viewBox={VB} style={StyleSheet.absoluteFill}>
      <Path d={d} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

export const markHeight = (width: number) => (width * VIEWBOX.h) / VIEWBOX.w;
