'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Cylinder, Float, RoundedBox, Text, Torus } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The one 3D moment on the site. Each of the four forms is built from the
 * shape of its own discipline — a cushion, stacked crate lids, a tilted
 * clapperboard, a rolled garment — in the brand's own matte palette, not a
 * generic gradient blob. Soft studio lighting, slow orbit, a little tilt
 * toward the cursor. Mounted only once scrolled near and only without
 * reduced motion (see DisciplinesOrbit.tsx).
 */

const PALETTE = {
  cream: '#e8dcc0',
  mustard: '#d4b74a',
  mustardDark: '#a68b30',
  navyLight: '#0C5C57',
  navyDeep: '#00302E',
  label: '#f5f0e6',
} as const;

interface DisciplineDef {
  label: string;
  position: [number, number, number];
  color: string;
  floatSpeed: number;
}

const DISCIPLINES: DisciplineDef[] = [
  { label: 'INTERIOR', position: [-3.3, 0.3, 0], color: PALETTE.cream, floatSpeed: 1.1 },
  { label: 'SUPPLIES', position: [-1.1, -0.4, 0.5], color: PALETTE.navyLight, floatSpeed: 1.4 },
  { label: 'CORPORATE FILMS', position: [1.3, 0.25, -0.3], color: PALETTE.mustard, floatSpeed: 0.9 },
  { label: 'UNIFORMS', position: [3.3, -0.15, 0.2], color: PALETTE.mustardDark, floatSpeed: 1.2 },
];

function InteriorShape({ color }: { color: string }) {
  // A cushion/ottoman module — Interior.
  return (
    <RoundedBox args={[1.5, 0.9, 1.1]} radius={0.22} smoothness={4}>
      <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />
    </RoundedBox>
  );
}

function SuppliesShape({ color }: { color: string }) {
  // Two stacked lids — Supplies.
  return (
    <group>
      <Cylinder args={[0.75, 0.75, 0.28, 40]} position={[0, 0.2, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.05} />
      </Cylinder>
      <Cylinder args={[0.58, 0.58, 0.24, 40]} position={[0, -0.16, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.05} />
      </Cylinder>
    </group>
  );
}

function FilmsShape({ color }: { color: string }) {
  // A tilted clapperboard-like panel with a lens dot — Corporate Films.
  return (
    <group rotation={[0, 0, Math.PI / 10]}>
      <RoundedBox args={[1.5, 1.0, 0.12]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0.1, 0.05, 0.1]}>
        <circleGeometry args={[0.16, 32]} />
        <meshStandardMaterial color={PALETTE.navyDeep} roughness={0.4} />
      </mesh>
    </group>
  );
}

function UniformsShape({ color }: { color: string }) {
  // A rolled, folded garment — Scrub & Uniforms.
  return (
    <Torus args={[0.62, 0.26, 24, 48]} rotation={[Math.PI / 2.4, 0.4, 0]}>
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.05} />
    </Torus>
  );
}

const SHAPES = [InteriorShape, SuppliesShape, FilmsShape, UniformsShape];

function DisciplineObject({
  def,
  Shape,
}: {
  def: DisciplineDef;
  Shape: (props: { color: string }) => JSX.Element;
}) {
  return (
    <Float
      speed={def.floatSpeed}
      rotationIntensity={0.5}
      floatIntensity={0.8}
      floatingRange={[-0.12, 0.12]}
    >
      <group position={def.position}>
        <Shape color={def.color} />
        <Text
          position={[0, -0.95, 0]}
          fontSize={0.14}
          letterSpacing={0.12}
          color={PALETTE.label}
          anchorX="center"
          anchorY="top"
          fillOpacity={0.75}
        >
          {def.label}
        </Text>
      </group>
    </Float>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    // Continuous slow orbit on Y, plus a small bounded tilt toward the
    // cursor on X/Z — the two never fight because they're separate axes.
    group.rotation.y += delta * 0.06;
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, state.pointer.y * -0.12, 0.03);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, state.pointer.x * 0.08, 0.03);
  });

  return (
    <group ref={groupRef}>
      {DISCIPLINES.map((def, i) => (
        <DisciplineObject key={def.label} def={def} Shape={SHAPES[i]} />
      ))}
    </group>
  );
}

export function DisciplinesScene3D() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0.4, 7.6], fov: 32 }}
    >
      <ambientLight intensity={0.55} color="#8fb3ad" />
      <directionalLight position={[4, 5, 4]} intensity={1.1} color="#f5e6b8" />
      <directionalLight position={[-5, -2, -3]} intensity={0.35} color="#1a6b63" />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Canvas>
  );
}
