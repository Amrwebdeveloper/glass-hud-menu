"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, View } from "@react-three/drei";
import * as THREE from "three";

const CORE = "#3af0e2";
const FACE = "#1b4c86";
const DEEP = "#0d2947";

export type MarkId = "crystal" | "stack" | "globe" | "island" | "plane";

type Aim = { x: number; y: number; hover: number };

function Lights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.12} color="#5b9fe0" />
      <directionalLight position={[-3, -1.6, 3]} intensity={2.2} color={CORE} />
      <directionalLight
        position={[2.6, 3.2, 2]}
        intensity={1.0}
        color="#9fd4ff"
      />
      <pointLight
        position={[0, -1.1, 0.9]}
        intensity={3.2}
        distance={4}
        color={accent}
      />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color={CORE}
          position={[-4, -2, 2]}
          scale={[8, 8, 1]}
          rotation={[0, Math.PI / 2.6, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color={accent}
          position={[-1.6, -3, 3]}
          scale={[3, 2, 1]}
          rotation={[Math.PI / 2.4, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#a8dcff"
          position={[4, 4, 2]}
          scale={[7, 7, 1]}
          rotation={[0, -Math.PI / 2.6, 0]}
        />
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#ffffff"
          position={[0, 5, -2]}
          scale={[0.45, 9, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#12325a"
          position={[0, -5, 0]}
          scale={[12, 12, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}

function Spin({
  aim,
  speed = 0.22,
  children,
}: {
  aim: React.RefObject<Aim>;
  speed?: number;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const turn = useRef(0);
  const eased = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.1);
    const a = aim.current ?? { x: 0, y: 0, hover: 0 };
    const k = 1 - Math.pow(0.001, dt);

    eased.current.x += (a.x - eased.current.x) * k;
    eased.current.y += (a.y - eased.current.y) * k;

    turn.current += dt * speed;
    g.rotation.y = turn.current + eased.current.x * Math.PI;
    g.rotation.x = eased.current.y * 0.22;
    g.position.y = Math.sin(turn.current * 1.6) * 0.03;
  });

  return <group ref={group}>{children}</group>;
}

function Facet({
  color = FACE,
  emissive = "#0a3247",
  intensity = 0.4,
}: {
  color?: string;
  emissive?: string;
  intensity?: number;
}) {
  return (
    <meshPhysicalMaterial
      color={color}
      flatShading
      roughness={0.14}
      metalness={0.45}
      clearcoat={1}
      clearcoatRoughness={0.06}
      envMapIntensity={1.5}
      emissive={emissive}
      emissiveIntensity={intensity}
    />
  );
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

function roughen(
  g: THREE.BufferGeometry,
  segments: number,
  rows: number,
  radial: number,
  vertical: number,
) {
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const column = Math.floor(i / rows) % segments;
    const row = i % rows;
    v.fromBufferAttribute(pos, i);
    if (Math.hypot(v.x, v.z) > 1e-5) {
      const seed = column * 31 + row;
      const k = 1 + (hash(seed) - 0.5) * radial;
      v.x *= k;
      v.z *= k;
      v.y += (hash(seed + 977) - 0.5) * vertical;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}

const PROFILE: [number, number][] = [
  [0.0, -1.3],
  [0.2, -0.88],
  [0.38, -0.38],
  [0.46, 0.02],
  [0.42, 0.44],
  [0.26, 0.9],
  [0.0, 1.34],
];

const SEGMENTS = 8;
const SHARD_COUNT = 4;
const SHARD_RING = 1.02;
const SHARD_Y = 0.82;
const SHARD_SIZE = 0.12;
const SHARD_SPIN = 0.9;

function Shards({
  accent,
  geometry,
}: {
  accent: string;
  geometry: THREE.BufferGeometry;
}) {
  const ring = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const g = ring.current;
    if (!g) return;
    const dt = Math.min(delta, 0.1);
    for (const shard of g.children) shard.rotation.y += dt * SHARD_SPIN;
  });

  return (
    <group ref={ring}>
      {Array.from({ length: SHARD_COUNT }, (_, i) => {
        const a = (i / SHARD_COUNT) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh
            key={i}
            geometry={geometry}
            position={[
              Math.sin(a) * SHARD_RING,
              SHARD_Y,
              Math.cos(a) * SHARD_RING,
            ]}
            rotation={[0, a, 0]}
            scale={[SHARD_SIZE, SHARD_SIZE * 1.7, SHARD_SIZE * 0.5]}
          >
            <Facet color="#123963" emissive={accent} intensity={0.22} />
          </mesh>
        );
      })}
    </group>
  );
}

function Crystal({ accent }: { accent: string }) {
  const gem = useMemo(
    () =>
      roughen(
        new THREE.LatheGeometry(
          PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
          SEGMENTS,
        ),
        SEGMENTS,
        PROFILE.length,
        0.13,
        0.07,
      ),
    [],
  );

  const heart = useMemo(() => {
    const g = gem.clone();
    const pos = g.attributes.position;
    const rgb = new Float32Array(pos.count * 3);
    const hot = new THREE.Color(accent);
    for (let i = 0; i < pos.count; i++) {
      const t = THREE.MathUtils.clamp((0.6 - pos.getY(i)) / 1.5, 0, 1);
      const f = t * t;
      rgb[i * 3] = hot.r * f;
      rgb[i * 3 + 1] = hot.g * f;
      rgb[i * 3 + 2] = hot.b * f;
    }
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    return g;
  }, [gem, accent]);

  const shard = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  useEffect(
    () => () => void (gem.dispose(), heart.dispose(), shard.dispose()),
    [gem, heart, shard],
  );

  return (
    <>
      <pointLight
        position={[0, -0.9, 0.3]}
        intensity={9}
        distance={3.4}
        color={accent}
      />

      <mesh geometry={gem} renderOrder={0}>
        <meshPhysicalMaterial
          color={DEEP}
          flatShading
          side={THREE.BackSide}
          transparent
          opacity={0.55}
          depthWrite={false}
          roughness={0.22}
          metalness={0.3}
          envMapIntensity={1.1}
          emissive="#0a3550"
          emissiveIntensity={0.3}
        />
      </mesh>

      <mesh geometry={heart} scale={0.84} renderOrder={1}>
        <meshBasicMaterial
          vertexColors
          transparent
          opacity={1}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh geometry={gem} renderOrder={2}>
        <meshPhysicalMaterial
          color="#0e3260"
          flatShading
          side={THREE.FrontSide}
          transparent
          opacity={0.64}
          depthWrite={false}
          roughness={0.05}
          metalness={0.1}
          ior={1.9}
          reflectivity={0.9}
          clearcoat={1}
          clearcoatRoughness={0.03}
          envMapIntensity={1.5}
          emissive="#0b3f5e"
          emissiveIntensity={0.16}
        />
      </mesh>

      <mesh geometry={gem} scale={1.06} renderOrder={3}>
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.09}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {Array.from({ length: 6 }, (_, i) => {
        const t = (i / 6) * Math.PI * 2 + Math.PI / 6;
        return (
          <mesh
            key={i}
            position={[Math.sin(t) * 0.74, -0.6, Math.cos(t) * 0.74]}
            rotation={[0, t, 0]}
            scale={[0.24, 0.56, 0.11]}
            geometry={shard}
          >
            <meshPhysicalMaterial
              color="#0a1f3c"
              flatShading
              roughness={0.12}
              metalness={0.55}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={1.1}
              emissive="#0a3550"
              emissiveIntensity={0.35}
            />
          </mesh>
        );
      })}

      <Shards accent={accent} geometry={shard} />
    </>
  );
}

const TIERS = 4;

function Stack({ accent }: { accent: string }) {
  return (
    <>
      {Array.from({ length: TIERS }, (_, i) => {
        const r = 0.68 - i * 0.05;
        const y = -0.95 + i * 0.62;
        const last = i === TIERS - 1;
        return (
          <group key={i} position={[0, y, 0]} rotation={[0, i * 0.26, 0]}>
            <mesh rotation={last ? [0.16, 0, 0.1] : [0, 0, 0]}>
              <cylinderGeometry args={[r, r, 0.36, 6]} />
              <Facet color={i % 2 ? FACE : "#16406f"} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[r * 0.94, r * 0.94, 0.05, 6]} />
              <meshBasicMaterial
                color={accent}
                transparent
                opacity={0.55}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

const NODES = 4;

function Globe({ accent }: { accent: string }) {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ring.current) ring.current.rotation.y -= Math.min(delta, 0.1) * 0.5;
  });

  return (
    <>
      <mesh>
        <icosahedronGeometry args={[1.02, 1]} />
        <Facet color={DEEP} emissive="#0a3550" intensity={0.35} />
      </mesh>

      <mesh scale={1.015}>
        <icosahedronGeometry args={[1.02, 1]} />
        <meshBasicMaterial
          color={accent}
          wireframe
          transparent
          opacity={0.32}
          toneMapped={false}
        />
      </mesh>

      <group ref={ring} rotation={[0.36, 0, 0.18]}>
        {Array.from({ length: NODES }, (_, i) => {
          const t = (i / NODES) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.sin(t) * 1.55, 0, Math.cos(t) * 1.55]}
              rotation={[t, t * 1.3, 0]}
              scale={0.17}
            >
              <octahedronGeometry args={[1, 0]} />
              <Facet color="#1b5490" emissive={accent} intensity={0.6} />
            </mesh>
          );
        })}
      </group>
    </>
  );
}

const ISLAND: [number, number][] = [
  [0.0, 0.46],
  [0.62, 0.46],
  [0.94, 0.42],
  [1.0, 0.26],
  [0.78, 0.0],
  [0.5, -0.56],
  [0.23, -1.06],
  [0.0, -1.46],
];

const ISLE_SEGMENTS = 7;

const BUILDINGS: [number, number, number, number, boolean][] = [
  [0.24, 0.1, 0.19, 0.34, false],
  [-0.22, -0.26, 0.15, 0.2, false],
  [0.02, -0.4, 0.1, 0.52, true],
];

const RUBBLE: [number, number, number, number, number][] = [
  [-0.72, -1.16, 0.3, 0.14, 0.9],
  [0.68, -1.42, -0.22, 0.11, 2.6],
  [0.2, -1.72, 0.44, 0.08, 4.1],
];

function Island({ accent }: { accent: string }) {
  const isle = useMemo(
    () =>
      roughen(
        new THREE.LatheGeometry(
          ISLAND.map(([x, y]) => new THREE.Vector2(x, y)),
          ISLE_SEGMENTS,
        ),
        ISLE_SEGMENTS,
        ISLAND.length,
        0.1,
        0.06,
      ),
    [],
  );
  const rock = useMemo(() => new THREE.OctahedronGeometry(1, 0), []);
  useEffect(() => () => void (isle.dispose(), rock.dispose()), [isle, rock]);

  return (
    <group rotation={[0.24, 0, 0]}>
      <mesh geometry={isle}>
        <Facet color="#0e2c52" emissive="#0a3550" intensity={0.32} />
      </mesh>

      <mesh position={[0, 0.455, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.9, 0.016, 3, ISLE_SEGMENTS]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {BUILDINGS.map(([x, z, w, h, lit], i) => (
        <mesh
          key={i}
          position={[x, 0.46 + h / 2, z]}
          rotation={[0, i * 0.6, 0]}
        >
          <boxGeometry args={[w, h, w]} />
          {lit ? (
            <Facet color="#16406f" emissive={accent} intensity={0.7} />
          ) : (
            <Facet color="#123963" intensity={0.3} />
          )}
        </mesh>
      ))}

      {RUBBLE.map(([x, y, z, s, seed], i) => (
        <mesh
          key={i}
          geometry={rock}
          position={[x, y, z]}
          rotation={[seed, seed * 1.7, seed * 0.5]}
          scale={[s, s * 0.8, s]}
        >
          <Facet color="#0e2c52" intensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

const N: [number, number, number] = [0, 0, 1.4];
const L: [number, number, number] = [-1.0, 0.02, -0.9];
const R: [number, number, number] = [1.0, 0.02, -0.9];
const T: [number, number, number] = [0, 0.06, -0.55];
const K: [number, number, number] = [0, -0.42, -0.82];

function Plane({ accent }: { accent: string }) {
  const dart = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const tris = [N, L, T, N, T, R, N, K, L, N, R, K].flat();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tris, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => dart.dispose(), [dart]);

  return (
    <group rotation={[0.34, 0, -0.16]} scale={0.92}>
      <mesh geometry={dart}>
        <meshPhysicalMaterial
          color={FACE}
          flatShading
          side={THREE.DoubleSide}
          roughness={0.12}
          metalness={0.4}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.8}
          emissive="#0b3f5e"
          emissiveIntensity={0.45}
        />
      </mesh>

      <mesh position={[0, -0.05, -1.15]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.022, 3, 12]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

const MARKS: Record<MarkId, (p: { accent: string }) => React.JSX.Element> = {
  crystal: Crystal,
  stack: Stack,
  globe: Globe,
  island: Island,
  plane: Plane,
};

const SPEED: Record<MarkId, number> = {
  crystal: 0.22,
  stack: 0.3,
  globe: 0.26,
  island: 0.16,
  plane: 0.28,
};

const SCALE: Record<MarkId, number> = {
  crystal: 0.62,
  stack: 0.66,
  globe: 0.72,
  island: 0.62,
  plane: 0.78,
};

export function CardScene({
  mark,
  accent,
}: {
  mark: MarkId;
  accent: string;
}) {
  const host = useRef<HTMLElement | null>(null);
  const aim = useRef<Aim>({ x: 0, y: 0, hover: 0 });
  const Mark = MARKS[mark];

  useEffect(() => {
    const card = host.current?.closest<HTMLElement>(".hud-card");
    if (!card) return;

    const onMove = (e: PointerEvent) => {
      const box = card.getBoundingClientRect();
      aim.current.x = ((e.clientX - box.left) / box.width) * 2 - 1;
      aim.current.y = ((e.clientY - box.top) / box.height) * 2 - 1;
    };
    const onEnter = () => {
      aim.current.hover = 1;
    };
    const onLeave = () => {
      aim.current.hover = 0;
      aim.current.x = 0;
      aim.current.y = 0;
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <View
      className="hud-scene"
      ref={(el) => {
        host.current = el as HTMLElement | null;
      }}
    >
      <Lights accent={accent} />
      <Spin aim={aim} speed={SPEED[mark]}>
        <group scale={SCALE[mark]}>
          <Mark accent={accent} />
        </group>
      </Spin>
    </View>
  );
}

export function SceneCanvas() {
  return (
    <Canvas
      className="hud-stage"
      aria-hidden="true"
      camera={{ position: [0, 0, 5.1], fov: 30 }}
      dpr={[1, 1.5]}
      flat
      style={{ pointerEvents: "none" }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      resize={{ debounce: 100 }}
    >
      <View.Port />
    </Canvas>
  );
}
