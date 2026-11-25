import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { vaseRadius } from "@/lib/vase";

/* The hero 3D object: a stylised spiral vase with visible print layers on a
   slow turntable. Loaded lazily, only on capable devices (tier "full").
   This is the ONLY place React Three Fiber is used. */

const LAYERS = 96;
const SEGMENTS = 72;
const HEIGHT = 3.1;

function useVaseGeometry() {
  return useMemo(() => {
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const teal = new THREE.Color("#35efe0");
    const blue = new THREE.Color("#2b74f0");
    const tmp = new THREE.Color();
    for (let y = 0; y <= LAYERS; y++) {
      const t = y / LAYERS;
      const base = vaseRadius(t);
      const twist = t * Math.PI * 0.9;
      // tiny step on every layer so the surface catches light like a real FDM print
      const step = 1 + (y % 2 === 0 ? 0.006 : -0.006);
      for (let s = 0; s <= SEGMENTS; s++) {
        const a = (s / SEGMENTS) * Math.PI * 2;
        const ribs = 1 + 0.075 * Math.cos(8 * a + twist * 2.4);
        const r = base * ribs * step;
        positions.push(Math.cos(a) * r, (t - 0.5) * HEIGHT, Math.sin(a) * r);
        tmp.copy(blue).lerp(teal, Math.pow(t, 0.8));
        colors.push(tmp.r, tmp.g, tmp.b);
      }
    }
    const row = SEGMENTS + 1;
    for (let y = 0; y < LAYERS; y++) {
      for (let s = 0; s < SEGMENTS; s++) {
        const a = y * row + s;
        const b = a + row;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function Vase({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const geometry = useVaseGeometry();
  const tilt = useRef({ x: 0, y: 0 });

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Mouse or phone-tilt parallax
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      tilt.current.x = (e.clientY / window.innerHeight - 0.5) * 0.3;
      tilt.current.y = (e.clientX / window.innerWidth - 0.5) * 0.5;
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tilt.current.y = (Math.max(-30, Math.min(30, e.gamma)) / 30) * 0.4;
      tilt.current.x = (Math.max(-30, Math.min(30, e.beta - 45)) / 30) * 0.22;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("deviceorientation", onTilt, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(delta, 0.05);
    if (!still) g.rotation.y += d * 0.28;
    g.rotation.x += (tilt.current.x - g.rotation.x) * 0.05;
    g.rotation.z += (-tilt.current.y * 0.25 - g.rotation.z) * 0.05;
  });

  return (
    <group ref={group} rotation={[0, 0.6, 0]}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial vertexColors roughness={0.34} metalness={0.22} clearcoat={0.7} clearcoatRoughness={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

type Props = {
  /** Called once the first frame is on screen, so the poster can fade out. */
  onReady: () => void;
  /** Render one still frame and keep the buffer (used to make the poster image). */
  capture?: boolean;
};

export default function HeroScene({ onReady, capture }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  // Pause rendering while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let visible = true;
    const sync = () => setActive(visible && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" data-hero-canvas>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0.35, 7.4], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!capture }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          requestAnimationFrame(() => requestAnimationFrame(onReady));
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[3.5, 5, 4]} intensity={2.6} color="#e8fdff" />
        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#2ee6d6" />
        <pointLight position={[-3.2, 0.4, 2.6]} intensity={26} color="#2ee6d6" />
        <pointLight position={[2.6, -1.6, 2.8]} intensity={9} color="#ff7a1a" />
        {capture ? (
          <Vase still />
        ) : (
          <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.5} floatingRange={[-0.06, 0.06]}>
            <Vase still={false} />
          </Float>
        )}
      </Canvas>
    </div>
  );
}
