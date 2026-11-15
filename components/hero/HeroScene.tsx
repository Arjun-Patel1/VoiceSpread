"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* ================= TUNING KNOBS (change these first) ================= */
const DESKTOP_SHIFT = 0.20; // pushes the scene right so the headline stays clear (0 - 0.3)
const CAM_DIST = 19;        // smaller = bigger scene, bigger = smaller scene
const BUMP = 0.8;           // clay grain strength (0.3 subtle, 1.5 strong)
const LIGHT = 1;            // global brightness multiplier
const LOOP = 8;             // seconds per story loop

/* ================= small helpers ================= */
type V3 = [number, number, number];
type Clk = { t: number; el: number };
type ClkRef = { current: Clk };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, t: number) => clamp((t - a) / (b - a));
const lerp = THREE.MathUtils.lerp;
const eob = (x: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ================= clay material (procedural grain, no downloads) ================= */
let noiseTex: THREE.CanvasTexture | null = null;
function getNoise() {
  if (noiseTex) return noiseTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64; // low-res + bilinear = soft thumbprint blobs
  const ctx = c.getContext("2d")!;
  const d = ctx.createImageData(64, 64);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 80 + Math.random() * 140;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  ctx.putImageData(d, 0, 0);
  noiseTex = new THREE.CanvasTexture(c);
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  noiseTex.repeat.set(2, 2);
  return noiseTex;
}
const mats = new Map<string, THREE.MeshStandardMaterial>();
function clay(color: string) {
  let m = mats.get(color);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, bumpMap: getNoise(), bumpScale: BUMP });
    mats.set(color, m);
  }
  return m;
}

/* ================= hand-molded geometry (cached + wobbled) ================= */
const gc = new Map<string, THREE.BufferGeometry>();
function wob(g: THREE.BufferGeometry, a: number) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + Math.sin(y * 3.1 + z * 2.3) * a, y + Math.sin(z * 2.7 + x * 3.3) * a, z + Math.sin(x * 2.9 + y * 2.1) * a);
  }
  p.needsUpdate = true;
  return g;
}
function mk(key: string, a: number, f: () => THREE.BufferGeometry) {
  let g = gc.get(key);
  if (!g) { g = wob(f(), a); gc.set(key, g); }
  return g;
}
const G = {
  rb: (w: number, h: number, d: number, r = 0.12) =>
    mk(`rb${w},${h},${d},${r}`, Math.min(w, h, d) * 0.04, () => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, Math.min(w, h, d) / 2 - 0.001))),
  sp: (r: number) => mk(`sp${r}`, r * 0.05, () => new THREE.SphereGeometry(r, 40, 28)),
  cy: (rt: number, rb: number, h: number) => mk(`cy${rt},${rb},${h}`, Math.min(Math.max(rt, rb), h) * 0.04, () => new THREE.CylinderGeometry(rt, rb, h, 40)),
  to: (R: number, t: number, arc = Math.PI * 2) => mk(`to${R},${t},${arc}`, t * 0.2, () => new THREE.TorusGeometry(R, t, 16, 64, arc)),
  cap: (r: number, l: number) => mk(`cap${r},${l}`, r * 0.05, () => new THREE.CapsuleGeometry(r, l, 12, 32)),
  ci: (r: number) => mk(`ci${r}`, 0, () => new THREE.CircleGeometry(r, 40)),
};

function Part(props: { g: THREE.BufferGeometry; c?: string; m?: THREE.Material; p?: V3; r?: V3; s?: number | V3; cast?: boolean }) {
  const { g, c, m, p, r, s, cast = true } = props;
  return <mesh geometry={g} material={m ?? clay(c ?? "#fff")} position={p} rotation={r} scale={s} castShadow={cast} receiveShadow />;
}

/* ================= camera rig ================= */
function Rig() {
  const { camera, size, invalidate } = useThree();
  const dist = useRef(CAM_DIST);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const mobile = size.width < 768;
    cam.fov = mobile ? 38 : 30;
    cam.near = 0.5; cam.far = 140;
    const a = size.width / size.height;
    dist.current = mobile ? Math.max(CAM_DIST, 13 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * a)) : CAM_DIST;
    if (mobile) cam.setViewOffset(size.width, size.height, 0, -size.height * 0.14, size.width, size.height);
    else cam.setViewOffset(size.width, size.height, -size.width * DESKTOP_SHIFT, 0, size.width, size.height);
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  useFrame(({ clock }) => {
    camera.position.set(Math.sin(clock.elapsedTime * 0.15) * 0.7, 3.4, dist.current);
    camera.lookAt(1.2, 2.2, 0);
  });
  return null;
}

/* ================= world: hills, trees, bushes, flowers, clouds ================= */
type Hill = { c: V3; r: number; sy: number; col: string };
const HILLS: Hill[] = [
  { c: [-14, -3.4, -20], r: 10, sy: 0.55, col: "#A9DDB0" },
  { c: [0, -3.4, -21], r: 10, sy: 0.5, col: "#9AD6A4" },
  { c: [14, -3.4, -20], r: 10, sy: 0.55, col: "#A9DDB0" },
  { c: [-12, -3.2, -10], r: 8, sy: 0.5, col: "#78C484" },
  { c: [2, -3.4, -11], r: 8, sy: 0.45, col: "#6FBF78" },
  { c: [15, -3.2, -10], r: 8, sy: 0.5, col: "#78C484" },
  { c: [1.5, -60, 0], r: 60, sy: 1, col: "#4F9D5D" }, // main ground, top at y=0
  { c: [-8.5, -2, 2], r: 5, sy: 0.45, col: "#3C8650" },
  { c: [8.5, -2.2, -3], r: 5.5, sy: 0.5, col: "#5DAE68" },
];
const onHill = (i: number, x: number, z: number) => {
  const h = HILLS[i];
  const dx = x - h.c[0], dz = z - h.c[2];
  return h.c[1] + h.sy * Math.sqrt(Math.max(0, h.r * h.r - dx * dx - dz * dz));
};
const TREES: [number, number, number, number][] = [
  [0, -15, -19, 1.4], [0, -11, -20, 1.1], [1, -2, -20, 1.5], [1, 3, -20, 1.2], [2, 13, -19, 1.5],
  [3, -13, -9, 1.5], [3, -9.5, -10, 1.1], [4, 0, -10, 1.3], [4, 4, -10, 1.6], [5, 15, -9, 1.6],
  [6, -9.5, -1, 1.2], [6, -6, -4, 0.9], [6, 7.8, -4, 1.1], [7, -8.5, 2, 1.0], [8, 8.5, -3, 1.2],
];
const BUSHES: [number, number, number][] = [
  [-6, 5, 0.5], [-3.2, 6.6, 0.42], [0.8, 6.2, 0.5], [4, 5, 0.4], [-7.6, 2.4, 0.45], [6.4, 3, 0.42],
];
const ROCKS: [number, number, number][] = [[-4.4, 4.2, 0.28], [2.6, 5.4, 0.22], [5.2, 4.4, 0.3]];
const CLOUDS = [
  { x: -8, y: 7.6, z: -14, v: 0.25, s: 1.6 }, { x: 6, y: 6.4, z: -18, v: 0.18, s: 2.2 },
  { x: 16, y: 8.2, z: -12, v: 0.3, s: 1.3 }, { x: -18, y: 5.9, z: -24, v: 0.12, s: 2.8 },
];
const CLOUD_PUFFS: [number, number, number][] = [[0, 0, 1], [0.9, -0.1, 0.8], [-0.9, -0.15, 0.75], [0.4, 0.45, 0.7], [-0.4, 0.4, 0.65]];
const TREE_COLS = ["#2BA4A0", "#3FB68B", "#1E8E8A"];

function Tree({ clk, x, y, z, s, k }: { clk: ClkRef; x: number; y: number; z: number; s: number; k: number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.rotation.z = Math.sin(clk.current.el * 0.8 + k * 1.7) * 0.05; });
  const col = TREE_COLS[k % 3];
  return (
    <group ref={g} position={[x, y, z]} scale={s}>
      <Part g={G.cy(0.1, 0.14, 0.6)} c="#8A5A3C" p={[0, 0.3, 0]} cast={false} />
      <Part g={G.sp(0.6)} c={col} p={[0, 1.0, 0]} s={[1, 1.25, 1]} cast={false} />
      <Part g={G.sp(0.42)} c={col} p={[0, 1.7, 0]} s={[1, 1.25, 1]} cast={false} />
    </group>
  );
}
function Cloud({ clk, c }: { clk: ClkRef; c: (typeof CLOUDS)[number] }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => { if (g.current) g.current.position.x = ((c.x + clk.current.el * c.v + 30) % 60) - 30; });
  return (
    <group ref={g} position={[c.x, c.y, c.z]} scale={c.s}>
      {CLOUD_PUFFS.map(([x, y, r], i) => <Part key={i} g={G.sp(r)} c="#FFFFFF" p={[x, y, 0]} cast={false} />)}
    </group>
  );
}
function World({ clk }: { clk: ClkRef }) {
  const geos = useMemo(() => HILLS.map((h) => new THREE.SphereGeometry(h.r, h.r > 20 ? 96 : 48, h.r > 20 ? 64 : 32)), []);
  const flowers = useMemo(() => {
    const r = rng(7), cols = ["#F25C8A", "#F7D154", "#FFFFFF"];
    return Array.from({ length: 18 }, (_, i) => {
      const x = -8 + r() * 14, z = 1.5 + r() * 6;
      return { x, z, y: onHill(6, x, z), c: cols[i % 3] };
    });
  }, []);
  return (
    <>
      {HILLS.map((h, i) => (
        <mesh key={i} geometry={geos[i]} material={clay(h.col)} position={h.c} scale={[1, h.sy, 1]} receiveShadow={i === 6} />
      ))}
      {TREES.map(([h, x, z, s], i) => <Tree key={i} clk={clk} x={x} y={onHill(h, x, z) - 0.05} z={z} s={s} k={i} />)}
      {BUSHES.map(([x, z, r], i) => (
        <group key={i} position={[x, onHill(6, x, z), z]}>
          <Part g={G.sp(r)} c={i % 2 ? "#3FB68B" : "#2F9E6E"} p={[0, r * 0.5, 0]} s={[1.3, 0.9, 1]} cast={false} />
          <Part g={G.sp(r * 0.7)} c={i % 2 ? "#3FB68B" : "#2F9E6E"} p={[r * 0.9, r * 0.35, 0.1]} cast={false} />
        </group>
      ))}
      {ROCKS.map(([x, z, r], i) => <Part key={i} g={G.sp(r)} c="#B9B2A5" p={[x, onHill(6, x, z) + r * 0.3, z]} s={[1.3, 0.7, 1]} cast={false} />)}
      {flowers.map((f, i) => (
        <group key={i} position={[f.x, f.y, f.z]}>
          <Part g={G.cy(0.02, 0.02, 0.4)} c="#2F9E6E" p={[0, 0.2, 0]} cast={false} />
          <Part g={G.sp(0.1)} c={f.c} p={[0, 0.42, 0]} cast={false} />
          <Part g={G.sp(0.045)} c="#F28C38" p={[0, 0.42, 0.08]} cast={false} />
        </group>
      ))}
      {CLOUDS.map((c, i) => <Cloud key={i} clk={clk} c={c} />)}
    </>
  );
}

/* ================= microphone ================= */
function Mic({ clk }: { clk: ClkRef }) {
  const g = useRef<THREE.Group>(null);
  const head = useMemo(() => {
    const m = clay("#F28C38").clone();
    m.emissive = new THREE.Color("#FFB36B");
    return m;
  }, []);
  useFrame(() => {
    const { t, el } = clk.current;
    if (g.current) {
      g.current.rotation.y = Math.sin(el * 0.7) * 0.35;
      g.current.position.y = -0.1 + Math.sin(el * 1.4) * 0.08;
    }
    head.emissiveIntensity = 0.45 * Math.sin(clamp(t / 2.2) * Math.PI);
  });
  return (
    <group position={[-3.2, 0, 0.6]} scale={1.15}>
      <group ref={g}>
        <Part g={G.cy(0.75, 0.85, 0.2)} c="#F6EEDC" p={[0, 0.1, 0]} />
        <Part g={G.cy(0.09, 0.09, 0.9)} c="#2BA4A0" p={[0, 0.65, 0]} />
        <Part g={G.to(0.62, 0.07, Math.PI)} c="#2BA4A0" p={[0, 1.55, 0]} r={[0, 0, Math.PI]} />
        <Part g={G.cap(0.42, 0.5)} m={head} p={[0, 1.75, 0]} />
        {[1.55, 1.65, 1.75, 1.85, 1.95].map((y) => (
          <Part key={y} g={G.to(0.425, 0.03)} c="#D9702A" p={[0, y, 0]} r={[Math.PI / 2, 0, 0]} cast={false} />
        ))}
      </group>
    </group>
  );
}

/* ================= sound rings (voice leaving the mic) ================= */
function Rings({ clk }: { clk: ClkRef }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const cols = ["#4DB6E2", "#F25C8A", "#F7D154", "#4DB6E2", "#F25C8A"];
  const ms = useMemo(() => cols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, transparent: true, bumpMap: getNoise(), bumpScale: BUMP })), []); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(() => {
    const { t } = clk.current;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const u = (t - i * 0.4) / 1.6;
      const on = u > 0 && u < 1;
      m.visible = on;
      if (!on) return;
      m.position.set(lerp(-2.3, -0.55, u), lerp(1.95, 2.5, u), lerp(0.9, 0.35, u));
      m.scale.setScalar(lerp(0.8, 1.5, u));
      ms[i].opacity = Math.min(1, u * 8) * (1 - u * u);
    });
  });
  return (
    <>
      {ms.map((m, i) => (
        <mesh key={i} ref={(r) => { refs.current[i] = r; }} geometry={G.to(0.5, 0.09)} material={m} rotation={[0, Math.PI / 2, 0]} visible={false} />
      ))}
    </>
  );
}

/* ================= pipe with flowing voice-beads ================= */
function Pipe({ clk }: { clk: ClkRef }) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3([[-2.5, 0.3, 1.0], [-2.0, 0.3, 0.7], [-1.6, 1.0, 0.3], [-1.5, 1.9, 0.1], [-1.1, 2.6, 0.05], [-0.3, 2.55, 0]].map((p) => new THREE.Vector3(...p))),
    []
  );
  const tube = useMemo(() => wob(new THREE.TubeGeometry(curve, 90, 0.2, 20, false), 0.012), [curve]);
  const balls = useRef<(THREE.Mesh | null)[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const cols = ["#F25C8A", "#F7D154", "#4DB6E2", "#FFFFFF", "#F25C8A", "#F7D154"];
  useFrame(() => {
    const { t, el } = clk.current;
    const boost = 0.65 + 0.35 * Math.sin(clamp(t / 3.5) * Math.PI);
    balls.current.forEach((m, i) => {
      if (!m) return;
      curve.getPoint((el * 0.22 + i / 6) % 1, tmp);
      m.position.copy(tmp).add(new THREE.Vector3(0, 0, 0.14));
      m.scale.setScalar(boost);
    });
  });
  return (
    <>
      <Part g={tube} c="#3AA0E0" />
      {cols.map((c, i) => (
        <mesh key={i} ref={(r) => { balls.current[i] = r; }} geometry={G.sp(0.11)} material={clay(c)} />
      ))}
    </>
  );
}

/* ================= machine ================= */
function Machine({ clk }: { clk: ClkRef }) {
  const sq = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const ant = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Mesh | null)[]>([]);
  const puffs = useRef<(THREE.Mesh | null)[]>([]);
  const glow = useMemo(() => {
    const m = clay("#0E3B3A").clone();
    m.emissive = new THREE.Color("#2BE0D0");
    return m;
  }, []);
  const steam = useMemo(() => [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, transparent: true })), []);
  useFrame(() => {
    const { t, el } = clk.current;
    const k = ss(2, 3.2, t);
    const sy = 1 + (k > 0 && k < 1 ? 0.07 * Math.sin(k * Math.PI * 3) * (1 - k) : 0);
    if (sq.current) sq.current.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    const act = t > 1.6 && t < 3.6 ? 1 : 0;
    if (lid.current) lid.current.rotation.z = act ? Math.sin(el * 18) * 0.05 : 0;
    if (ant.current) ant.current.rotation.z = Math.sin(el * 3) * 0.12 * (1 + act * 2);
    glow.emissiveIntensity = 0.35 + 0.25 * Math.sin(el * 4) + act * 0.4;
    bars.current.forEach((m, i) => { if (m) m.scale.y = 0.3 + 0.7 * Math.abs(Math.sin(el * (3 + i * 0.7) + i)) * (1 + act * 0.9); });
    puffs.current.forEach((m, i) => {
      if (!m) return;
      const u = (el * 0.5 + i / 3) % 1;
      m.position.set(0.65 + Math.sin(u * 6 + i) * 0.1, 1.95 + u * 0.9, -0.2);
      m.scale.setScalar(0.5 + u);
      steam[i].opacity = (1 - u) * 0.85;
    });
  });
  return (
    <group>
      <Part g={G.cy(0.2, 0.22, 0.26)} c="#2BA4A0" p={[-0.7, 0.13, 0.35]} />
      <Part g={G.cy(0.2, 0.22, 0.26)} c="#2BA4A0" p={[0.7, 0.13, 0.35]} />
      <Part g={G.cy(0.2, 0.22, 0.26)} c="#2BA4A0" p={[-0.7, 0.13, -0.35]} />
      <Part g={G.cy(0.2, 0.22, 0.26)} c="#2BA4A0" p={[0.7, 0.13, -0.35]} />
      <group ref={sq} position={[0, 0.25, 0]}>
        <Part g={G.rb(2.2, 1.6, 1.6, 0.35)} c="#F6EEDC" p={[0, 0.8, 0]} />
        {/* funnel */}
        <group ref={lid} position={[0, 1.85, 0]}>
          <Part g={G.cy(0.62, 0.3, 0.5)} c="#2BA4A0" />
          <Part g={G.to(0.62, 0.07)} c="#2BA4A0" p={[0, 0.25, 0]} r={[Math.PI / 2, 0, 0]} />
          <Part g={G.ci(0.55)} c="#1D6E6B" p={[0, 0.26, 0]} r={[-Math.PI / 2, 0, 0]} cast={false} />
        </group>
        {/* window + equalizer */}
        <Part g={G.to(0.4, 0.07)} c="#2BA4A0" p={[0, 0.85, 0.81]} />
        <Part g={G.cy(0.37, 0.37, 0.06)} m={glow} p={[0, 0.85, 0.79]} r={[Math.PI / 2, 0, 0]} cast={false} />
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} ref={(r) => { bars.current[i] = r; }} geometry={G.rb(0.07, 0.4, 0.05, 0.03)} material={clay("#9FF5EC")} position={[-0.2 + i * 0.1, 0.85, 0.84]} />
        ))}
        {/* dials, slot, antenna, chimney */}
        <Part g={G.sp(0.12)} c="#F28C38" p={[-0.8, 0.3, 0.8]} s={[1, 1, 0.6]} />
        <Part g={G.sp(0.12)} c="#F25C8A" p={[-0.5, 0.3, 0.8]} s={[1, 1, 0.6]} />
        <Part g={G.rb(0.16, 1.0, 1.1, 0.06)} c="#3B2F2A" p={[1.1, 0.6, 0]} />
        <group ref={ant} position={[-0.7, 1.6, -0.2]}>
          <Part g={G.cy(0.03, 0.03, 0.5)} c="#2BA4A0" p={[0, 0.25, 0]} cast={false} />
          <Part g={G.sp(0.1)} c="#F25C8A" p={[0, 0.55, 0]} cast={false} />
        </group>
        <Part g={G.cy(0.1, 0.12, 0.3)} c="#2BA4A0" p={[0.65, 1.7, -0.2]} />
      </group>
      {steam.map((m, i) => (
        <mesh key={i} ref={(r) => { puffs.current[i] = r; }} geometry={G.sp(0.1)} material={m} />
      ))}
    </group>
  );
}

/* ================= carousel slides ================= */
const COLS = ["#2BA4A0", "#F25C8A", "#F7D154", "#3AA0E0", "#F28C38"];
function Slides({ clk }: { clk: ClkRef }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const { t, el } = clk.current;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const s0 = 3.3 + i * 0.18;
      const p = ss(s0, s0 + 1.0, t), out = ss(7.2, 7.8, t);
      const vis = p > 0 && out < 1;
      g.visible = vis;
      if (!vis) return;
      const e = eob(p);
      const fx = 2.05 + i * 0.5, fy = 1.25 + [0, 0.1, 0.18, 0.1, 0][i];
      g.position.set(lerp(1.2, fx, e), lerp(0.9, fy, e) + Math.sin(p * Math.PI) * 0.5 + Math.sin(el * 1.8 + i) * 0.04 * p, lerp(0, 0.4 + i * 0.04, e));
      g.rotation.set(0, -0.3 * e, (i - 2) * -0.07 * e + Math.sin(p * Math.PI) * 0.2);
      g.scale.setScalar(lerp(0.35, 1, Math.min(1, e)) * (1 - out));
    });
  });
  return (
    <>
      {COLS.map((c, i) => (
        <group key={i} ref={(r) => { refs.current[i] = r; }} visible={false}>
          <Part g={G.rb(1, 1.3, 0.08, 0.07)} c="#FFFFFF" />
          <Part g={G.rb(0.8, 0.16, 0.03, 0.03)} c={c} p={[0, 0.45, 0.05]} cast={false} />
          <Part g={G.rb(0.7, 0.07, 0.03, 0.02)} c="#C9D3DC" p={[0, 0.2, 0.05]} cast={false} />
          <Part g={G.rb(0.55, 0.07, 0.03, 0.02)} c="#C9D3DC" p={[-0.07, 0.05, 0.05]} cast={false} />
          <Part g={G.rb(0.62, 0.07, 0.03, 0.02)} c="#C9D3DC" p={[-0.04, -0.1, 0.05]} cast={false} />
          {[0.18, 0.3, 0.22].map((h, j) => (
            <Part key={j} g={G.rb(0.12, h, 0.03, 0.02)} c={COLS[(i + 1 + j) % 5]} p={[-0.18 + j * 0.18, -0.5 + h / 2, 0.05]} cast={false} />
          ))}
        </group>
      ))}
    </>
  );
}

/* ================= paper planes ================= */
const LI: V3 = [5.3, 2.7, -0.4];
const XP: V3 = [5.9, 0.9, -0.4];
function planeGeo() {
  const g = new THREE.BufferGeometry();
  const N = [0, 0, 1], L = [-0.55, 0.08, -0.6], R = [0.55, 0.08, -0.6], T = [0, 0, -0.45], K = [0, -0.22, -0.55];
  g.setAttribute("position", new THREE.Float32BufferAttribute([...N, ...T, ...L, ...N, ...R, ...T, ...N, ...K, ...T], 3));
  g.computeVertexNormals();
  return g;
}
function Plane({ clk, j, to }: { clk: ClkRef; j: number; to: V3 }) {
  const g = useRef<THREE.Group>(null);
  const trail = useRef<(THREE.Mesh | null)[]>([]);
  const geo = useMemo(planeGeo, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, side: THREE.DoubleSide, flatShading: true }), []);
  const bz = useMemo(() => {
    const p0 = new THREE.Vector3(3.3, 1.8, 0.8), c = new THREE.Vector3(4.2 + j * 0.3, 4.2 - j * 1.6, 1.8), p1 = new THREE.Vector3(...to);
    return (p: number, o: THREE.Vector3) => {
      const q = 1 - p;
      return o.set(q * q * p0.x + 2 * q * p * c.x + p * p * p1.x, q * q * p0.y + 2 * q * p * c.y + p * p * p1.y, q * q * p0.z + 2 * q * p * c.z + p * p * p1.z);
    };
  }, [j, to]);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const { t } = clk.current;
    const st = 4.6 + j * 0.5;
    const p = ss(st, st + 1.3, t);
    const vis = p > 0 && p < 1;
    if (g.current) {
      g.current.visible = vis;
      if (vis) {
        bz(p, a); g.current.position.copy(a);
        bz(Math.min(1, p + 0.02), b); g.current.lookAt(b);
        g.current.rotateZ(Math.sin(p * Math.PI * 2) * 0.5);
        g.current.scale.setScalar(1.1 * (1 - ss(0.88, 1, p) * 0.4));
      }
    }
    trail.current.forEach((m, k) => {
      if (!m) return;
      const pk = p - (k + 1) * 0.035;
      m.visible = vis && pk > 0;
      if (m.visible) { bz(pk, a); m.position.copy(a); m.scale.setScalar(1 - k * 0.14); }
    });
  });
  return (
    <>
      <group ref={g} visible={false}><Part g={geo} m={mat} /></group>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <mesh key={k} ref={(r) => { trail.current[k] = r; }} geometry={G.sp(0.07)} material={clay("#FFFFFF")} visible={false} />
      ))}
    </>
  );
}

/* ================= LinkedIn / X target blocks ================= */
function Block({ clk, kind, pos, arrive }: { clk: ClkRef; kind: "in" | "x"; pos: V3; arrive: number }) {
  const root = useRef<THREE.Group>(null);
  const bump = useRef<THREE.Group>(null);
  const chk = useRef<THREE.Group>(null);
  const conf = useRef<(THREE.Mesh | null)[]>([]);
  const dirs = useMemo(() => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [Math.cos(a), Math.sin(a) * 0.8 + 0.6, i % 2 ? 0.5 : -0.5] as V3; }), []);
  const cc = ["#F25C8A", "#F7D154", "#4DB6E2", "#3DBE6D"];
  useFrame(() => {
    const { t, el } = clk.current;
    const dt = t - arrive;
    if (root.current) {
      root.current.position.set(pos[0], pos[1] + Math.sin(el * 1.3 + pos[1]) * 0.1, pos[2]);
      root.current.rotation.y = Math.sin(el * 0.6 + pos[0]) * 0.25 - 0.2;
    }
    const k = dt > 0 && dt < 0.7 ? Math.sin((dt / 0.7) * Math.PI) * (1 - dt / 0.7) : 0;
    bump.current?.scale.setScalar(1 + 0.35 * k);
    const cu = dt / 1.1;
    conf.current.forEach((m, i) => {
      if (!m) return;
      m.visible = cu > 0 && cu < 1;
      if (m.visible) {
        m.position.set(dirs[i][0] * cu * 1.8, dirs[i][1] * cu * 1.8 - cu * cu * 1.2, dirs[i][2] * cu);
        m.scale.setScalar(1 - cu);
      }
    });
    if (chk.current) {
      const on = dt > 0.2 && dt < 1.4;
      chk.current.visible = on;
      if (on) chk.current.scale.setScalar(0.8 * eob(clamp((dt - 0.2) / 0.3)) * (1 - ss(1.1, 1.4, dt)));
    }
  });
  return (
    <group ref={root}>
      <group ref={bump}>
        <Part g={G.rb(1.1, 1.1, 0.5, 0.22)} c={kind === "in" ? "#0A66C2" : "#111111"} />
        {kind === "in" ? (
          <group position={[0, -0.02, 0.27]}>
            <Part g={G.sp(0.075)} c="#fff" p={[-0.25, 0.22, 0]} cast={false} />
            <Part g={G.rb(0.13, 0.36, 0.06, 0.03)} c="#fff" p={[-0.25, -0.03, 0]} cast={false} />
            <Part g={G.rb(0.13, 0.36, 0.06, 0.03)} c="#fff" p={[0.02, -0.03, 0]} cast={false} />
            <Part g={G.rb(0.13, 0.26, 0.06, 0.03)} c="#fff" p={[0.3, -0.08, 0]} cast={false} />
            <Part g={G.to(0.14, 0.065, Math.PI)} c="#fff" p={[0.16, 0.12, 0]} cast={false} />
          </group>
        ) : (
          <group position={[0, 0, 0.27]}>
            <Part g={G.rb(0.12, 0.72, 0.06, 0.03)} c="#fff" r={[0, 0, Math.PI / 4]} cast={false} />
            <Part g={G.rb(0.12, 0.72, 0.06, 0.03)} c="#fff" r={[0, 0, -Math.PI / 4]} cast={false} />
          </group>
        )}
      </group>
      {dirs.map((_, i) => (
        <mesh key={i} ref={(r) => { conf.current[i] = r; }} geometry={G.sp(0.07)} material={clay(cc[i % 4])} visible={false} />
      ))}
      <group ref={chk} position={[0, 1.15, 0.2]} visible={false}>
        <Part g={G.cy(0.36, 0.36, 0.1)} c="#3DBE6D" r={[Math.PI / 2, 0, 0]} cast={false} />
        <Part g={G.rb(0.1, 0.26, 0.06, 0.03)} c="#fff" p={[-0.13, -0.05, 0.08]} r={[0, 0, Math.PI / 4]} cast={false} />
        <Part g={G.rb(0.1, 0.5, 0.06, 0.03)} c="#fff" p={[0.08, 0.02, 0.08]} r={[0, 0, -Math.PI / 4]} cast={false} />
      </group>
    </group>
  );
}

/* ================= scene + canvas ================= */
function Scene({ reduced }: { reduced: boolean }) {
  const clk = useRef<Clk>({ t: 0, el: 0 });
  const { size } = useThree();
  const map = size.width < 768 ? 1024 : 2048;
  useFrame(({ clock }) => {
    const e = clock.elapsedTime;
    clk.current.el = reduced ? 2 : e;
    clk.current.t = reduced ? 4.8 : e % LOOP;
  });
  return (
    <>
      <Rig />
      <fog attach="fog" args={["#CFEFF5", 40, 95]} />
      <ambientLight intensity={1.0 * LIGHT} />
      <hemisphereLight args={["#CFEFFF", "#4F9D5D", 1.0 * LIGHT]} />
      <directionalLight
        position={[6, 10, 8]} intensity={1.5 * LIGHT} castShadow
        shadow-mapSize={[map, map]} shadow-radius={6} shadow-bias={-0.0005}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9}
      />
      <directionalLight position={[-6, -2, 6]} intensity={0.35 * LIGHT} color="#8FD6C2" />
      <World clk={clk} />
      <Mic clk={clk} />
      <Rings clk={clk} />
      <Pipe clk={clk} />
      <Machine clk={clk} />
      <Slides clk={clk} />
      <Plane clk={clk} j={0} to={LI} />
      <Plane clk={clk} j={1} to={XP} />
      <Block clk={clk} kind="in" pos={LI} arrive={5.9} />
      <Block clk={clk} kind="x" pos={XP} arrive={6.4} />
    </>
  );
}

export function HeroScene() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 w-full h-full" aria-hidden="true">
      <Canvas
        flat
        shadows
        dpr={[1, 1.75]}
        frameloop={reduced ? "demand" : visible ? "always" : "never"}
        camera={{ fov: 30, position: [0, 3.4, CAM_DIST] }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        className="w-full h-full"
      >
        <Scene reduced={reduced} />
      </Canvas>
    </div>
  );
}

export default HeroScene;
