'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function Clouds() {
  // Pure white with subtle cool clay shading #EAF6FA
  const cloudMat = useMemo(
    () =>
      createClayMaterial('#FFFFFF', {
        roughness: 0.95,
      }),
    []
  );

  const sphereGeom = useMemo(() => {
    const geom = new THREE.SphereGeometry(1.0, 20, 16);
    return applyClayWobble(geom, 0.035, 3.0);
  }, []);

  // 4 Puffy Clouds drifting right at 0.15 - 0.3 units/sec
  const clouds = useMemo(
    () => [
      { startX: -10, y: 4.8, z: -12, speed: 0.18, scale: 1.15 },
      { startX: -2, y: 5.6, z: -14, speed: 0.24, scale: 1.35 },
      { startX: 6, y: 4.6, z: -9, speed: 0.28, scale: 0.95 },
      { startX: 13, y: 5.2, z: -13, speed: 0.20, scale: 1.2 },
    ],
    []
  );

  const cloudRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    cloudRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const c = clouds[idx];
      // Drifting right at 0.15 - 0.3 units/sec, wrap around when exiting
      const range = 40;
      const curX = ((c.startX + elapsed * c.speed + 15) % range) - 15;
      ref.position.x = curX;
      ref.position.y = c.y + Math.sin(elapsed * 0.35 + idx) * 0.12;
    });
  });

  return (
    <group>
      {clouds.map((c, i) => (
        <group
          key={`cloud-${i}`}
          ref={(el) => {
            cloudRefs.current[i] = el;
          }}
          position={[c.startX, c.y, c.z]}
          scale={[c.scale, c.scale * 0.78, c.scale]}
        >
          {/* Cluster of 5 puffy white spheres */}
          <mesh position={[0, 0, 0]} material={cloudMat}>
            <primitive object={sphereGeom} />
          </mesh>
          <mesh position={[-0.85, -0.15, 0.15]} scale={[0.75, 0.75, 0.75]} material={cloudMat}>
            <primitive object={sphereGeom} />
          </mesh>
          <mesh position={[0.85, -0.12, 0.1]} scale={[0.8, 0.8, 0.8]} material={cloudMat}>
            <primitive object={sphereGeom} />
          </mesh>
          <mesh position={[-0.4, 0.42, 0.2]} scale={[0.68, 0.68, 0.68]} material={cloudMat}>
            <primitive object={sphereGeom} />
          </mesh>
          <mesh position={[0.45, 0.45, -0.1]} scale={[0.72, 0.72, 0.72]} material={cloudMat}>
            <primitive object={sphereGeom} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
