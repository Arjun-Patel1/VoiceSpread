'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function GroundHills() {
  // Pre-create clay materials with roughness 1.0 and procedural noise bumpMap
  const backMat = useMemo(() => createClayMaterial('#A9DDB0'), []);
  const midMat = useMemo(() => createClayMaterial('#6FBF78'), []);
  const frontMat = useMemo(() => createClayMaterial('#3C8650'), []);
  const bushDarkMat = useMemo(() => createClayMaterial('#2E6F3E'), []);
  const bushLightMat = useMemo(() => createClayMaterial('#4BAE68'), []);
  const flowerPinkMat = useMemo(() => createClayMaterial('#F25C8A'), []);
  const flowerYellowMat = useMemo(() => createClayMaterial('#F7D154'), []);
  const flowerWhiteMat = useMemo(() => createClayMaterial('#FFFFFF'), []);
  const stemMat = useMemo(() => createClayMaterial('#235831'), []);
  const rockMat = useMemo(() => createClayMaterial('#B9B2A5'), []);

  // Pre-create wobbled hill spheres
  const sphereGeomFront = useMemo(() => {
    const geom = new THREE.SphereGeometry(14, 48, 32);
    return applyClayWobble(geom, 0.035, 1.8);
  }, []);

  const sphereGeomMid = useMemo(() => {
    const geom = new THREE.SphereGeometry(10, 40, 28);
    return applyClayWobble(geom, 0.04, 2.2);
  }, []);

  const sphereGeomBack = useMemo(() => {
    const geom = new THREE.SphereGeometry(16, 36, 24);
    return applyClayWobble(geom, 0.045, 1.5);
  }, []);

  const bushGeom = useMemo(() => {
    const geom = new THREE.SphereGeometry(0.38, 18, 16);
    return applyClayWobble(geom, 0.03, 4.0);
  }, []);

  const rockGeom = useMemo(() => {
    const geom = new THREE.SphereGeometry(0.32, 16, 14);
    return applyClayWobble(geom, 0.04, 3.5);
  }, []);

  // 8 Small Clay Bushes (spheres 0.3 - 0.5, two greens) positioned on hill crest (world y ~ -0.12)
  // Inside group y=-3.2, local y = 3.12 sits right on surface!
  const bushes = useMemo(
    () => [
      { pos: [-3.8, 3.10, 1.8], scale: 1.15, dark: false },
      { pos: [-2.2, 3.12, 2.2], scale: 0.85, dark: true },
      { pos: [-0.6, 3.14, 2.0], scale: 1.0, dark: false },
      { pos: [1.2, 3.14, 2.3], scale: 1.25, dark: true },
      { pos: [2.8, 3.13, 2.1], scale: 0.9, dark: false },
      { pos: [4.4, 3.11, 2.2], scale: 1.1, dark: true },
      { pos: [6.0, 3.09, 1.9], scale: 0.95, dark: false },
      { pos: [7.6, 3.06, 1.7], scale: 1.05, dark: true },
    ],
    []
  );

  // 12 Tiny Flowers (stem cylinder + sphere head, pink, yellow, white)
  const flowers = useMemo(
    () => [
      { pos: [-3.2, 3.11, 2.1], color: 'pink' },
      { pos: [-2.7, 3.12, 2.3], color: 'yellow' },
      { pos: [-1.4, 3.13, 2.2], color: 'white' },
      { pos: [-0.9, 3.14, 2.4], color: 'pink' },
      { pos: [0.3, 3.14, 2.3], color: 'yellow' },
      { pos: [0.8, 3.14, 2.5], color: 'white' },
      { pos: [2.1, 3.13, 2.2], color: 'pink' },
      { pos: [2.5, 3.13, 2.4], color: 'yellow' },
      { pos: [3.7, 3.12, 2.3], color: 'white' },
      { pos: [5.1, 3.10, 2.1], color: 'pink' },
      { pos: [6.6, 3.08, 2.0], color: 'yellow' },
      { pos: [7.1, 3.07, 1.9], color: 'white' },
    ],
    []
  );

  // 3 Small Rocks (squashed spheres, warm grey #B9B2A5)
  const rocks = useMemo(
    () => [
      { pos: [-1.8, 3.11, 2.1], scale: [1.3, 0.65, 0.9], rot: 0.4 },
      { pos: [1.8, 3.13, 2.3], scale: [1.4, 0.6, 1.0], rot: -0.6 },
      { pos: [5.5, 3.09, 2.0], scale: [1.2, 0.7, 0.85], rot: 0.8 },
    ],
    []
  );

  return (
    <group position={[0, -3.2, 0]}>
      {/* 1. Back Row: 3 wide low hills (#A9DDB0, z = -18, slight fog haze) */}
      <group position={[0, 0, -18]}>
        <mesh position={[-16, 0.5, 0]} scale={[1.6, 0.32, 1.0]} material={backMat}>
          <primitive object={sphereGeomBack} />
        </mesh>
        <mesh position={[0, 1.2, 0]} scale={[1.8, 0.36, 1.0]} material={backMat}>
          <primitive object={sphereGeomBack} />
        </mesh>
        <mesh position={[16, 0.6, 0]} scale={[1.6, 0.33, 1.0]} material={backMat}>
          <primitive object={sphereGeomBack} />
        </mesh>
      </group>

      {/* 2. Middle Row: 3 hills (#6FBF78, z = -9, different heights) */}
      <group position={[0, 0, -9]}>
        <mesh position={[-10, 0.1, 0]} scale={[1.35, 0.34, 1.0]} material={midMat}>
          <primitive object={sphereGeomMid} />
        </mesh>
        <mesh position={[1.5, 0.7, 0]} scale={[1.45, 0.38, 1.0]} material={midMat}>
          <primitive object={sphereGeomMid} />
        </mesh>
        <mesh position={[11, 0.2, 0]} scale={[1.4, 0.33, 1.0]} material={midMat}>
          <primitive object={sphereGeomMid} />
        </mesh>
      </group>

      {/* 3. Front Row: lowered (y = 0 relative to group = -3.2 world) and flattened (scale.y 0.22, #3C8650) */}
      <group position={[0, 0, 0]}>
        <mesh
          position={[-4.0, 0, 0]}
          scale={[2.8, 0.22, 1.8]}
          receiveShadow
          material={frontMat}
        >
          <primitive object={sphereGeomFront} />
        </mesh>
        <mesh
          position={[6.0, 0, 0]}
          scale={[2.8, 0.22, 1.8]}
          receiveShadow
          material={frontMat}
        >
          <primitive object={sphereGeomFront} />
        </mesh>
      </group>

      {/* 4. 8 Small Clay Bushes spread across the front hill */}
      {bushes.map((b, i) => (
        <group
          key={`bush-${i}`}
          position={b.pos as [number, number, number]}
          scale={[b.scale, b.scale * 0.8, b.scale]}
        >
          <mesh castShadow receiveShadow material={b.dark ? bushDarkMat : bushLightMat}>
            <primitive object={bushGeom} />
          </mesh>
          <mesh
            position={[0.22, -0.04, 0.08]}
            scale={[0.65, 0.65, 0.65]}
            material={b.dark ? bushLightMat : bushDarkMat}
          >
            <primitive object={bushGeom} />
          </mesh>
        </group>
      ))}

      {/* 5. 12 Tiny Flowers (pink, yellow, white) */}
      {flowers.map((fl, i) => {
        const pMat =
          fl.color === 'pink'
            ? flowerPinkMat
            : fl.color === 'yellow'
            ? flowerYellowMat
            : flowerWhiteMat;
        return (
          <group key={`flower-${i}`} position={fl.pos as [number, number, number]}>
            {/* Stem */}
            <mesh position={[0, 0.12, 0]} material={stemMat}>
              <cylinderGeometry args={[0.024, 0.024, 0.24, 8]} />
            </mesh>
            {/* Flower Head */}
            <mesh position={[0, 0.24, 0]} material={pMat} castShadow>
              <sphereGeometry args={[0.08, 12, 12]} />
            </mesh>
          </group>
        );
      })}

      {/* 6. 3 Small Rocks (squashed spheres, warm grey #B9B2A5) */}
      {rocks.map((rk, i) => (
        <mesh
          key={`rock-${i}`}
          position={rk.pos as [number, number, number]}
          scale={rk.scale as [number, number, number]}
          rotation={[0, rk.rot, 0]}
          material={rockMat}
          castShadow
          receiveShadow
        >
          <primitive object={rockGeom} />
        </mesh>
      ))}
    </group>
  );
}
