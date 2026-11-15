'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function Microphone() {
  const timelineRef = useTimeline();
  const swayGroupRef = useRef<THREE.Group>(null);

  // Materials with clay bump texture & zero specular
  const headMat = useMemo(
    () =>
      createClayMaterial('#F28C38', {
        emissive: new THREE.Color('#F25C8A'),
        emissiveIntensity: 0,
      }),
    []
  );

  const grilleBandMat = useMemo(() => createClayMaterial('#D96F1C'), []);
  const neckRingMat = useMemo(() => createClayMaterial('#164E4D'), []); // Dark teal
  const yokeMat = useMemo(() => createClayMaterial('#2BA4A0'), []); // Teal yoke
  const standMat = useMemo(() => createClayMaterial('#F4EFE6'), []); // Warm cream stand

  // Geometries
  const capsuleGeom = useMemo(() => {
    const geom = new THREE.CapsuleGeometry(0.55, 0.7, 32, 32);
    return applyClayWobble(geom, 0.02, 3.5);
  }, []);

  const grilleTorusGeom = useMemo(() => {
    return new THREE.TorusGeometry(0.555, 0.028, 16, 40);
  }, []);

  const yokeGeom = useMemo(() => {
    return new THREE.TorusGeometry(0.85, 0.075, 16, 36, Math.PI);
  }, []);

  const baseGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.85, 0.95, 0.28, 32);
    return applyClayWobble(geom, 0.015, 3.0);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();

    // Rotate on Y +-0.3 rad (sway back and forth)
    if (swayGroupRef.current) {
      swayGroupRef.current.rotation.y = Math.sin(elapsed * 1.2) * 0.3;
      swayGroupRef.current.rotation.z = Math.sin(elapsed * 0.8) * 0.05;
    }

    // Glow pulse during t = 0.0 to 2.0s
    if (timelineRef?.current) {
      const t = timelineRef.current.time;
      if (t >= 0 && t <= 2.0) {
        const progress = t / 2.0;
        headMat.emissiveIntensity = Math.sin(progress * Math.PI) * 0.5;
      } else {
        headMat.emissiveIntensity = 0;
      }
    }
  });

  return (
    // Mic position at [4.45, 0.25, 0.5] (starts at ~42.8% of screen width)
    <group position={[4.45, 0.25, 0.5]} scale={[1.15, 1.15, 1.15]}>
      <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.3}>
        <group ref={swayGroupRef}>
          {/* Capsule Head (Orange #F28C38, vertical, radius 0.55) */}
          <group position={[0, 1.45, 0]}>
            <mesh castShadow material={headMat}>
              <primitive object={capsuleGeom} />
            </mesh>

            {/* 6 Thin darker-orange torus bands around it as grille lines */}
            {[-0.45, -0.27, -0.09, 0.09, 0.27, 0.45].map((yOffset, i) => (
              <mesh
                key={`grille-${i}`}
                position={[0, yOffset, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={grilleBandMat}
              >
                <primitive object={grilleTorusGeom} />
              </mesh>
            ))}
          </group>

          {/* Short Dark-Teal Neck Ring */}
          <mesh position={[0, 0.86, 0]} material={neckRingMat}>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 24]} />
          </mesh>

          {/* U-shaped Yoke (Half Torus) holding the capsule */}
          <mesh
            position={[0, 1.40, 0]}
            rotation={[0, 0, Math.PI]}
            material={yokeMat}
            castShadow
          >
            <primitive object={yokeGeom} />
          </mesh>
          <mesh position={[-0.85, 1.40, 0]} rotation={[0, 0, Math.PI / 2]} material={neckRingMat}>
            <cylinderGeometry args={[0.08, 0.08, 0.14, 16]} />
          </mesh>
          <mesh position={[0.85, 1.40, 0]} rotation={[0, 0, Math.PI / 2]} material={neckRingMat}>
            <cylinderGeometry args={[0.08, 0.08, 0.14, 16]} />
          </mesh>

          {/* Stubby Stand */}
          <mesh position={[0, 0.48, 0]} material={standMat} castShadow>
            <cylinderGeometry args={[0.14, 0.16, 0.60, 20]} />
          </mesh>

          {/* Round Weighted Base */}
          <mesh position={[0, 0.14, 0]} material={standMat} receiveShadow castShadow>
            <primitive object={baseGeom} />
          </mesh>
        </group>
      </Float>
    </group>
  );
}
