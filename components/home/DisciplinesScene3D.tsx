'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Billboard, Cylinder, Float, RoundedBox, Text, Torus } from '@react-three/drei';
import * as THREE from 'three';

/**
 * The one 3D moment on the site. Each of the four forms is built from the
 * shape of its own discipline — a cushion, stacked crate lids, a tilted
 * clapperboard, a rolled garment — in the brand's own matte palette, not a
 * generic gradient blob. Soft studio lighting, a slow bounded sway (never a
 * full spin — that would eventually swing objects past the frame edge and
 * into each other), a little tilt toward the cursor. Mounted only once
 * scrolled near and only without reduced motion (see DisciplinesOrbit.tsx).
 */

const PALETTE = {
  cream: '#e8dcc0',
  mustardPale: '#c9b98a',
  mustard: '#d4b74a',
  mustardDark: '#a68b30',
  navyDeep: '#00302E',
  label: '#f5f0e6',
} as const;

interface DisciplineDef {
  label: string;
  /** X as a fraction of the computed safe half-spread, not a world unit —
   * see Scene(), which turns this into an actual position from the live
   * viewport size. A fixed world-space X only looks right at the one
   * aspect ratio it was tuned against: this section's canvas goes from a
   * wide ~2:1 on desktop to a near-square ~0.9:1 on a phone (same fixed
   * height, much narrower width), and a vertical-FOV camera's horizontal
   * reach shrinks with it, so the outer objects clipped off the mobile
   * frame edge until this was made responsive. */
  xFraction: number;
  y: number;
  z: number;
  color: string;
  floatSpeed: number;
}

// All four colors stay in the cream/mustard family: a navy-toned object on
// this section's near-black navy background all but disappears.
const DISCIPLINES: DisciplineDef[] = [
  { label: 'INTERIOR', xFraction: -1, y: 0.25, z: 0, color: PALETTE.cream, floatSpeed: 1.1 },
  { label: 'SUPPLIES', xFraction: -0.34, y: -0.3, z: 0.4, color: PALETTE.mustardPale, floatSpeed: 1.4 },
  { label: 'CORPORATE FILMS', xFraction: 0.39, y: 0.2, z: -0.25, color: PALETTE.mustard, floatSpeed: 0.9 },
  { label: 'UNIFORMS', xFraction: 1, y: -0.15, z: 0.15, color: PALETTE.mustardDark, floatSpeed: 1.2 },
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
  position,
  Shape,
}: {
  def: DisciplineDef;
  position: [number, number, number];
  Shape: (props: { color: string }) => JSX.Element;
}) {
  return (
    <Float
      speed={def.floatSpeed}
      rotationIntensity={0.5}
      floatIntensity={0.8}
      floatingRange={[-0.12, 0.12]}
    >
      <group position={position}>
        <Shape color={def.color} />
        {/* Billboard: the label always faces the camera, independent of
            the parent group's sway, so it never turns edge-on and vanishes. */}
        <Billboard position={[0, -0.95, 0]}>
          <Text
            fontSize={0.14}
            letterSpacing={0.12}
            color={PALETTE.label}
            anchorX="center"
            anchorY="top"
            textAlign="center"
            maxWidth={1.3}
            fillOpacity={0.75}
          >
            {def.label}
          </Text>
        </Billboard>
      </group>
    </Float>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  // viewport.width/height are the visible scene size in world units at z=0
  // for the CURRENT canvas aspect ratio — this is what makes the layout
  // actually responsive, rather than tuned to one screenshot's aspect.
  const viewport = useThree((state) => state.viewport);
  const halfSpread = Math.min(viewport.width * 0.36, 2.6);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    // A bounded side-to-side sway (never a full accumulating spin, which
    // would eventually swing objects past the camera's edge and overlap
    // them), plus a small bounded tilt toward the cursor on X/Z.
    const sway = Math.sin(state.clock.elapsedTime * 0.15) * 0.18;
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, sway, 0.02);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, state.pointer.y * -0.1, 0.03);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, state.pointer.x * 0.06, 0.03);
  });

  return (
    <group ref={groupRef}>
      {DISCIPLINES.map((def, i) => (
        <DisciplineObject
          key={def.label}
          def={def}
          position={[def.xFraction * halfSpread, def.y, def.z]}
          Shape={SHAPES[i]}
        />
      ))}
    </group>
  );
}

export function DisciplinesScene3D() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0.4, 9], fov: 30 }}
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
