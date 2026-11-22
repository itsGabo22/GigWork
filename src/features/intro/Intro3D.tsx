import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import * as THREE from 'three';

import { VIEWBOX } from './LogoLayers';
import { BRIEFCASE, G_RING, SPEED_LINES, type MultiPolygon } from './logoShapes.generated';
import { MARK_WIDTH_RATIO, T, clamp01, easeOutBack, easeOutCubic, progress } from './timeline';

type Props = {
  /** Scene clock started (first frame rendered). */
  onReady: () => void;
  /** GL failed or the device is too slow → caller switches to the 2D fallback. */
  onFail: (reason: string) => void;
};

/* ---------------------------------- geometry ---------------------------------- */

function toShapes(mp: MultiPolygon): THREE.Shape[] {
  return mp.map(([outer, ...holes]) => {
    const shape = new THREE.Shape((outer ?? []).map(([x, y]) => new THREE.Vector2(x, y)));
    shape.holes = holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    return shape;
  });
}

function extrude(mp: MultiPolygon, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(toShapes(mp), {
    depth,
    curveSegments: 1,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.7,
    bevelSegments: 2,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

/** Rounded-bar polygon centre, so each speed line can scale from its own centre. */
function centreOf(mp: MultiPolygon): [number, number] {
  const ring = mp[0]?.[0] ?? [];
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}

/* ------------------------------ background shader ------------------------------ */

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`;
// Colours are written as-is (sRGB) — no colour-space conversion in a raw ShaderMaterial.
const BG_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uGlow;
  void main() {
    vec3 top = vec3(0.0627, 0.0510, 0.0941);    // #100D18
    vec3 bottom = vec3(0.2510, 0.0627, 0.5020); // #401080
    vec3 c = mix(bottom, top, smoothstep(0.0, 1.0, vUv.y));
    float d = distance(vUv, vec2(0.5, 0.5));
    c += vec3(0.16, 0.08, 0.28) * uGlow * (1.0 - smoothstep(0.0, 0.55, d));
    gl_FragColor = vec4(c, 1.0);
  }
`;

/** Deterministic PRNG (mulberry32) so particle layout is pure and identical every run. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------ scene ------------------------------------ */

function Scene({ onReady, onFail }: Props) {
  // R3F mutates three.js objects every frame — opt this component out of the React Compiler.
  'use no memo';
  const viewport = useThree((s) => s.viewport);
  const start = useRef<number | null>(null);
  const frames = useRef<number[]>([]);
  const failed = useRef(false);

  const res = useMemo(() => {
    const gGeo = extrude(G_RING, 0.34, 0.05);
    const bGeo = extrude(BRIEFCASE, 0.22, 0.03);
    const lineGeos = SPEED_LINES.map((l) => {
      const [cx, cy] = centreOf([l]);
      const geo = extrude([l], 0.2, 0.03);
      geo.translate(-cx, -cy, 0);
      return { geo, cx, cy };
    });
    const gMat = new THREE.MeshStandardMaterial({
      color: '#401080',
      emissive: '#401080',
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.2,
    });
    const bMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4, metalness: 0 });
    const lMat = new THREE.MeshStandardMaterial({
      color: '#FF7900',
      emissive: '#FF7900',
      emissiveIntensity: 0.35,
      roughness: 0.35,
    });
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      uniforms: { uGlow: { value: 0 } },
      depthWrite: false,
      depthTest: false,
    });
    // A few cheap particles (one draw call).
    const N = 70;
    const pos = new Float32Array(N * 3);
    const rand = prng(20260);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rand() - 0.5) * 7;
      pos[i * 3 + 1] = (rand() - 0.5) * 12;
      pos[i * 3 + 2] = -1 - rand() * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#B89AFF',
      size: 0.045,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { gGeo, bGeo, lineGeos, gMat, bMat, lMat, bgGeo, bgMat, pGeo, pMat };
  }, []);

  // Dispose every GPU resource on unmount.
  useEffect(
    () => () => {
      const r = res;
      [r.gGeo, r.bGeo, r.bgGeo, r.pGeo, ...r.lineGeos.map((l) => l.geo)].forEach((g) =>
        g.dispose(),
      );
      [r.gMat, r.bMat, r.lMat, r.bgMat, r.pMat].forEach((m) => m.dispose());
    },
    [res],
  );

  const gRef = useRef<THREE.Mesh>(null);
  const bRef = useRef<THREE.Mesh>(null);
  const lineRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pRef = useRef<THREE.Points>(null);
  const sweepRef = useRef<THREE.DirectionalLight>(null);
  const groupRef = useRef<THREE.Group>(null);

  // 1 mark unit in world units so the mark spans MARK_WIDTH_RATIO of the screen width,
  // exactly like the 2D finale logo (same VIEWBOX).
  const unit = (viewport.width * MARK_WIDTH_RATIO) / VIEWBOX.w;

  useFrame((state, delta) => {
    if (start.current === null) {
      start.current = state.clock.elapsedTime;
      onReady();
    }
    const t = state.clock.elapsedTime - start.current;

    // Weak-device guard: median frame time over the first ~24 frames.
    if (!failed.current && frames.current.length < 24) {
      frames.current.push(delta);
      if (frames.current.length === 24) {
        const sorted = [...frames.current].sort((a, b) => a - b);
        const median = sorted[12] ?? 0;
        if (median > 1 / 24) {
          failed.current = true;
          onFail(`slow:${(median * 1000).toFixed(0)}ms`);
        }
      }
    }

    // G: flies in from depth, slight yaw, settles with overshoot.
    const gp = progress(t, T.gIn.start, T.gIn.end);
    const gz = -14 * (1 - easeOutBack(gp, 1.4));
    if (gRef.current) {
      gRef.current.position.z = gz;
      gRef.current.rotation.y = -0.9 * (1 - easeOutCubic(gp));
      gRef.current.rotation.x = 0.25 * (1 - easeOutCubic(gp));
      gRef.current.visible = gp > 0;
    }
    // Briefcase: spring pop.
    const bp = progress(t, T.briefcase.start, T.briefcase.end);
    if (bRef.current) {
      const s = Math.max(0.0001, easeOutBack(bp, 2.6));
      bRef.current.scale.setScalar(s);
      bRef.current.position.z = gz + 0.08;
      bRef.current.rotation.y = gRef.current?.rotation.y ?? 0;
      bRef.current.visible = bp > 0;
    }
    // Speed lines: sweep in from the left, staggered.
    res.lineGeos.forEach((l, i) => {
      const m = lineRefs.current[i];
      if (!m) return;
      const s0 = T.lines.start + i * T.lines.stagger;
      const lp = easeOutCubic(progress(t, s0, s0 + T.lines.duration));
      m.position.x = l.cx - 3.2 * (1 - lp);
      m.scale.x = 0.25 + 0.75 * lp;
      m.visible = lp > 0;
    });
    // Light sweep across the G.
    const sp = progress(t, T.sweep.start, T.sweep.end);
    if (sweepRef.current) {
      sweepRef.current.position.set(-4 + 8 * sp, 1.5, 3);
      sweepRef.current.intensity = 3.2 * Math.sin(Math.PI * sp);
    }
    // Background glow + particles.
    res.bgMat.uniforms.uGlow!.value = clamp01(t / 1.2);
    res.pMat.opacity = 0.55 * clamp01(t / 0.8);
    if (pRef.current) pRef.current.position.y = t * 0.12;
    // Subtle camera parallax / orbit.
    state.camera.position.x = Math.sin(t * 0.8) * 0.18;
    state.camera.position.y = Math.cos(t * 0.6) * 0.1;
    state.camera.lookAt(0, 0, 0);
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(t * 0.7) * 0.05;
  });

  return (
    <>
      <mesh geometry={res.bgGeo} material={res.bgMat} renderOrder={-1} frustumCulled={false} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 5]} intensity={2.2} />
      <directionalLight position={[-3, 1, -2]} intensity={1.2} color="#B89AFF" />
      <directionalLight ref={sweepRef} position={[-4, 1.5, 3]} intensity={0} />
      <points ref={pRef} geometry={res.pGeo} material={res.pMat} />
      <group ref={groupRef} scale={unit}>
        <mesh ref={gRef} geometry={res.gGeo} material={res.gMat} visible={false} />
        <mesh ref={bRef} geometry={res.bGeo} material={res.bMat} visible={false} />
        {res.lineGeos.map((l, i) => (
          <mesh
            key={i}
            ref={(m) => {
              lineRefs.current[i] = m;
            }}
            geometry={l.geo}
            material={res.lMat}
            position={[l.cx, l.cy, 0.02]}
            visible={false}
          />
        ))}
      </group>
    </>
  );
  // Draw calls: background 1 + particles 1 + G 1 + briefcase 1 + lines 3 = 7.
}

/** Catches GL / R3F errors and reports them so the overlay can fall back to 2D. */
class GLBoundary extends Component<{ onFail: (r: string) => void; children: ReactNode }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(e: unknown) {
    this.props.onFail(`error:${e instanceof Error ? e.message : String(e)}`);
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Intro3D({ onReady, onFail }: Props) {
  return (
    <GLBoundary onFail={onFail}>
      <Canvas
        style={StyleSheet.absoluteFill}
        camera={{ position: [0, 0, 6], fov: 40, near: 0.1, far: 50 }}
        gl={{ antialias: true }}
        onCreated={(state) => {
          state.gl.setClearColor('#100D18', 1);
        }}
      >
        <Scene onReady={onReady} onFail={onFail} />
      </Canvas>
    </GLBoundary>
  );
}
