"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { Desk, ItemModel, Recruiter, Room, ShellModel, Shotgun } from "./assets";
import { Lights } from "./GameScene3D";

const FACES = [":)", "hi.", "HIRE?", "o_O", ";)", "..."];
const LOOK = new THREE.Vector3(0, 0.3, -0.7);
/** The Recruiter's monitor, which the camera pushes in toward as the section scrolls by. */
const MONITOR = new THREE.Vector3(0, 0.62, -0.95);

/**
 * Slow drifting camera that leans toward the pointer and dollies in toward the Recruiter as the
 * preview crosses the screen: starting wide as it enters at the bottom and moving closer as it
 * rises and leaves at the top.
 */
function Drift({ still }: { still: boolean }) {
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);
  const look = useRef(new THREE.Vector3().copy(LOOK));
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    const onScroll = () => {
      const el = document.getElementById("game-preview");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Capped so the whole desk stays in view while the section is on screen.
      scroll.current = 0.65 * Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    };
    onScroll();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  useFrame((state, dt) => {
    const camera = state.camera;
    const t = still ? 0 : state.clock.elapsedTime;
    // Ease the scroll progress so the push-in starts gently.
    const p = still ? 0 : 1 - Math.pow(1 - scroll.current, 2);
    const x = Math.sin(t * 0.25) * 0.35 * (1 - p) + pointer.current.x * 0.12 + p * 0.28;
    const y = 0.62 + Math.sin(t * 0.2) * 0.04 - pointer.current.y * 0.05 + p * 0.04;
    const z = 1.55 - p * 0.55;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3, dt);
    look.current.lerpVectors(LOOK, MONITOR, p);
    camera.lookAt(look.current);
  });
  return null;
}

function Teaser({ still }: { still: boolean }) {
  const [face, setFace] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setFace((f) => (f + 1) % FACES.length), 2400);
    return () => window.clearInterval(id);
  }, [still]);
  return (
    <>
      <color attach="background" args={["#050607"]} />
      <fog attach="fog" args={["#050607", 3, 7]} />
      <Drift still={still} />
      <Lights />
      <Room />
      <Desk />
      <Recruiter face={FACES[face]} tone={FACES[face] === "HIRE?" ? "glee" : "ok"} thinking={FACES[face] === "..."} />
      <group position={[0.02, 0.035, 0.1]} rotation={[0, 0.18, 0]}>
        <Shotgun />
      </group>
      {[-0.08, -0.03, 0.02, 0.07].map((x, i) => (
        <group key={x} position={[x - 0.35, 0.003, 0.3]}>
          <ShellModel kind={i % 2 ? "blank" : "live"} />
        </group>
      ))}
      <group position={[0.42, 0.006, 0.36]} rotation={[0, -0.5, 0]}>
        <ItemModel id="coffee" />
      </group>
      <group position={[-0.25, 0, -0.3]}>
        <ItemModel id="debugger" />
      </group>
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.6} luminanceThreshold={0.75} mipmapBlur />
        <Vignette offset={0.3} darkness={0.7} />
      </EffectComposer>
    </>
  );
}

/** Live 3D peek into the interview room. `active` false stops rendering while it's off screen. */
export default function GamePreview3D({ still = false, active = true }: { still?: boolean; active?: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 42, near: 0.03, far: 20, position: [0, 0.62, 1.55] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
      className="!absolute inset-0"
    >
      <Suspense fallback={null}>
        <Teaser still={still} />
      </Suspense>
    </Canvas>
  );
}
