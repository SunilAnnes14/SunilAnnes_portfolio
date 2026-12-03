"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A crystal keycap: tapered, rounded, clear glass with dispersion and an iridescent sheen, lit by
 * coloured light strips so its edges split into cyan, indigo, mint and violet. Everything is generated
 * here; nothing is downloaded.
 */

const TAPER = 0.26; // how much narrower the top is than the base
const HEIGHT = 0.5;

function keycapGeometry() {
  const w = 1;
  const r = 0.17;
  const h = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);

  const raw = new THREE.ExtrudeGeometry(s, {
    depth: HEIGHT,
    steps: 6,
    curveSegments: 18,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 10,
  });
  raw.rotateX(-Math.PI / 2); // extrude upward
  raw.computeBoundingBox();
  const { min, max } = raw.boundingBox!;
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - min.y) / (max.y - min.y);
    const k = 1 - TAPER * t;
    pos.setX(i, pos.getX(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const g = mergeVertices(raw, 1e-4);
  g.computeVertexNormals();
  g.center();
  return g;
}

/** "sk." printed on the top face, drawn to a canvas with the page's own typeface. */
function labelTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const family = getComputedStyle(document.body.querySelector(".font-sans") ?? document.body).fontFamily;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 150px ${family}`;
  ctx.fillText(text, 256, 132);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const BLACK = new THREE.Color("#000000");

interface Motion {
  pointer: { x: number; y: number };
  scroll: number;
  /** performance.now() of the last press; the press animation is worked out from it. */
  pressedAt: number;
}

function Keycap({ label, still, motion }: { label: string; still: boolean; motion: React.RefObject<Motion> }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => keycapGeometry(), []);
  const texture = useMemo(() => labelTexture(label), [label]);
  const top = HEIGHT / 2 + 0.08; // top of the bevelled body after centring
  const topSize = 1 - TAPER;

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const m = motion.current;
    // 1 at the moment of the press, easing back to 0 over ~350ms.
    const since = (performance.now() - m.pressedAt) / 350;
    const press = since >= 0 && since < 1 ? Math.sin(Math.min(1, since * 2.2) * Math.PI * 0.5) * (1 - since) : 0;
    const t = still ? 0 : state.clock.elapsedTime;
    const scroll = still ? 0 : m.scroll;
    // Resting pose shows the top and two sides, like the reference; the pointer leans it, scroll spins it.
    const rx = 0.62 + Math.sin(t * 0.6) * 0.04 - m.pointer.y * 0.25 + scroll * 0.35;
    const ry = -0.72 + Math.sin(t * 0.35) * 0.12 + m.pointer.x * 0.45 + scroll * 2.4;
    const rz = Math.sin(t * 0.45) * 0.03;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 4, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 4, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, rz, 4, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, Math.sin(t * 0.9) * 0.06 - press * 0.12, 8, dt);
    const s = 1 - press * 0.07;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 12, dt));
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        {/* Refracts a black backdrop (the page behind it), so the body reads as dark crystal and the
            colour comes from the edges, as in clear glass on black. */}
        <MeshTransmissionMaterial
          background={BLACK}
          samples={4}
          resolution={384}
          transmission={1}
          thickness={0.9}
          roughness={0.03}
          ior={1.5}
          chromaticAberration={0.9}
          anisotropicBlur={0}
          distortion={0.15}
          distortionScale={0.4}
          temporalDistortion={0}
          iridescence={1}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[100, 800]}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.7}
          color="#ffffff"
        />
      </mesh>
      <mesh position={[0, top + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[topSize * 0.9, topSize * 0.45]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Coloured light strips the glass reflects and refracts: the source of its prismatic edges. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={4} color="#1590a8" position={[-3, 1.5, 2]} scale={[1.2, 5, 1]} rotation-y={Math.PI / 3} />
      <Lightformer form="rect" intensity={4} color="#3a36a8" position={[3, 0.5, 1.5]} scale={[1.2, 5, 1]} rotation-y={-Math.PI / 3} />
      <Lightformer form="rect" intensity={3} color="#6a3fb5" position={[0, -2, 2.5]} scale={[5, 0.8, 1]} rotation-x={-Math.PI / 3} />
      <Lightformer form="rect" intensity={4} color="#ffffff" position={[0, 3, 0]} scale={[4, 0.4, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="ring" intensity={2.5} color="#2f9c7a" position={[0, 0.5, -3]} scale={2.5} />
      <Lightformer form="rect" intensity={2} color="#ffffff" position={[2, 2, 3]} scale={[0.4, 3, 1]} rotation-y={-Math.PI / 4} />
    </Environment>
  );
}

export default function GlassKeycap3D({
  label = "sk.",
  still = false,
  active = true,
  pressSignal = 0,
}: {
  label?: string;
  still?: boolean;
  active?: boolean;
  /** Increment to play the key-press animation. */
  pressSignal?: number;
}) {
  const motion = useRef<Motion>({ pointer: { x: 0, y: 0 }, scroll: 0, pressedAt: -1e9 });

  useEffect(() => {
    if (pressSignal) motion.current.pressedAt = performance.now();
  }, [pressSignal]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      motion.current.pointer = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    const onScroll = () => {
      motion.current.scroll = Math.min(1, window.scrollY / 900);
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 32, position: [0, 0.15, 4.2] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
      className="!absolute inset-0"
    >
      <Studio />
      <ambientLight intensity={0.15} />
      <directionalLight position={[2, 4, 3]} intensity={1.2} />
      <Keycap label={label} still={still} motion={motion} />
      <EffectComposer multisampling={4}>
        <Bloom intensity={0.3} luminanceThreshold={0.82} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
