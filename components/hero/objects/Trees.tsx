'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

interface TreesProps {
  isMobile?: boolean;
}

export function Trees({ isMobile = false }: TreesProps) {
  // 14 Trees in 3 sizes across back (z ~ -17), mid (z ~ -8.5), and front (z ~ 0.5)
  // Heights calibrated to hill surfaces so trees stand proudly in the landscape:
  // Back hill surface: y ~ 2.4 - 2.8 at z = -17
  // Mid hill surface: y ~ 1.0 - 1.4 at z = -8.5
  // Front hill surface: y ~ -0.15 at z = 0.5
  const trees = useMemo(() => {
    const list = [
      // Back row trees (z ~ -17 to -15, scale 0.7 - 0.85, higher up on distant ridge)
      { pos: [-6.5, 2.3, -16.5], scale: 0.8, phase: 0.3, color: '#4BAE68' },
      { pos: [-2.0, 2.6, -17.0], scale: 0.85, phase: 1.1, color: '#3A9D57' },
      { pos: [2.5, 2.7, -17.5], scale: 0.9, phase: 2.4, color: '#4BAE68' },
      { pos: [7.0, 2.5, -16.0], scale: 0.85, phase: 3.7, color: '#3A9D57' },
      { pos: [11.5, 2.2, -15.5], scale: 0.75, phase: 4.8, color: '#4BAE68' },

      // Mid row trees (z ~ -9 to -8, medium size 1.0 - 1.25, on middle green hills)
      { pos: [-5.0, 1.0, -8.5], scale: 1.1, phase: 1.8, color: '#2BA4A0' },
      { pos: [-1.5, 1.25, -8.2], scale: 1.2, phase: 3.1, color: '#3C8650' },
      { pos: [3.5, 1.3, -8.8], scale: 1.25, phase: 4.5, color: '#2BA4A0' },
      { pos: [7.5, 1.15, -8.4], scale: 1.15, phase: 0.9, color: '#3C8650' },
      { pos: [10.5, 0.95, -9.0], scale: 1.05, phase: 2.2, color: '#2BA4A0' },

      // Front row trees (z ~ 0.5 to 1.2, large size 1.25 - 1.4, framing outer edges)
      { pos: [1.8, -0.12, 0.5], scale: 1.25, phase: 0.5, color: '#2E6F3E' },
      { pos: [2.8, -0.12, 0.8], scale: 1.35, phase: 1.6, color: '#2BA4A0' },
      { pos: [10.8, -0.15, 0.6], scale: 1.4, phase: 3.9, color: '#2E6F3E' },
      { pos: [11.8, -0.16, 0.2], scale: 1.3, phase: 5.2, color: '#2BA4A0' },
    ];
    return isMobile ? list.filter((_, i) => i % 2 === 0) : list;
  }, [isMobile]);

  const treeRefs = useRef<(THREE.Group | null)[]>([]);

  // Trunk material
  const trunkMat = useMemo(() => createClayMaterial('#684224', { roughness: 1.0 }), []);

  // Shared foliage materials
  const foliageMats = useMemo(
    () => ({
      '#4BAE68': createClayMaterial('#4BAE68'),
      '#3A9D57': createClayMaterial('#3A9D57'),
      '#2BA4A0': createClayMaterial('#2BA4A0'),
      '#3C8650': createClayMaterial('#3C8650'),
      '#2E6F3E': createClayMaterial('#2E6F3E'),
    }),
    []
  );

  // Wobbled geometries
  const trunkGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.12, 0.18, 0.7, 16);
    return applyClayWobble(geom, 0.02, 4.0);
  }, []);

  const foliageBottomGeom = useMemo(() => {
    const geom = new THREE.ConeGeometry(0.85, 1.1, 16);
    return applyClayWobble(geom, 0.035, 3.0);
  }, []);

  const foliageTopGeom = useMemo(() => {
    const geom = new THREE.ConeGeometry(0.65, 0.9, 16);
    return applyClayWobble(geom, 0.03, 3.5);
  }, []);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    // Sway each tree +-3 degrees with its own phase
    treeRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const t = trees[idx];
      const angle = Math.sin(elapsed * 1.5 + t.phase) * (3 * (Math.PI / 180));
      ref.rotation.z = angle;
    });
  });

  return (
    <group>
      {trees.map((t, i) => (
        <group
          key={`tree-${i}`}
          ref={(el) => {
            treeRefs.current[i] = el;
          }}
          position={t.pos as [number, number, number]}
          scale={[t.scale, t.scale, t.scale]}
        >
          {/* Trunk */}
          <mesh position={[0, 0.35, 0]} material={trunkMat} castShadow>
            <primitive object={trunkGeom} />
          </mesh>

          {/* Lower Foliage Tier */}
          <mesh
            position={[0, 0.95, 0]}
            material={foliageMats[t.color as keyof typeof foliageMats]}
            castShadow
          >
            <primitive object={foliageBottomGeom} />
          </mesh>

          {/* Upper Foliage Tier */}
          <mesh
            position={[0, 1.45, 0]}
            material={foliageMats[t.color as keyof typeof foliageMats]}
            castShadow
          >
            <primitive object={foliageTopGeom} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
