'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function SoundRings() {
  const timelineRef = useTimeline();

  const cyanMat = useMemo(() => createClayMaterial('#4DB6E2'), []);
  const pinkMat = useMemo(() => createClayMaterial('#F25C8A'), []);
  const yellowMat = useMemo(() => createClayMaterial('#F7D154'), []);

  const ringMaterials = [cyanMat, pinkMat, yellowMat];

  const ringGeometries = useMemo(() => {
    return [0, 1, 2].map((i) => {
      const geom = new THREE.TorusGeometry(0.36 + i * 0.08, 0.075, 16, 32);
      return applyClayWobble(geom, 0.02, 3.5);
    });
  }, []);

  const ringsGroupRef = useRef<(THREE.Group | null)[]>([]);

  useFrame(() => {
    if (!timelineRef?.current) return;
    const t = timelineRef.current.time;

    ringsGroupRef.current.forEach((ref, idx) => {
      if (!ref) return;

      const stagger = idx * 0.35;
      const startTime = 0.5 + stagger;
      const endTime = 2.4 + stagger;

      if (t >= startTime && t <= endTime) {
        ref.visible = true;
        const progress = (t - startTime) / (endTime - startTime);

        // Path: from Mic Head [4.45, 1.85, 0.5] along arch to Machine Funnel [5.25, 1.70, 0]
        const p0 = new THREE.Vector3(4.45, 1.85, 0.5);
        const p1 = new THREE.Vector3(4.85, 2.45, 0.25);
        const p2 = new THREE.Vector3(5.25, 1.70, 0);

        const x = (1 - progress) * (1 - progress) * p0.x + 2 * (1 - progress) * progress * p1.x + progress * progress * p2.x;
        const y = (1 - progress) * (1 - progress) * p0.y + 2 * (1 - progress) * progress * p1.y + progress * progress * p2.y;
        const z = (1 - progress) * (1 - progress) * p0.z + 2 * (1 - progress) * progress * p1.z + progress * progress * p2.z;

        ref.position.set(x, y, z);

        let s = 1.0;
        if (progress < 0.2) {
          s = 0.4 + (progress / 0.2) * 0.6;
        } else if (progress > 0.75) {
          s = 1.0 - ((progress - 0.75) / 0.25) * 0.7;
        }
        ref.scale.set(s, s, s);

        ref.rotation.x = Math.sin(t * 5 + idx) * 0.4;
        ref.rotation.y = Math.PI / 2 + Math.cos(t * 4 + idx) * 0.3;
        ref.rotation.z = Math.sin(t * 3 + idx) * 0.2;
      } else {
        ref.visible = false;
      }
    });
  });

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group
          key={`sound-ring-${i}`}
          ref={(el) => {
            ringsGroupRef.current[i] = el;
          }}
          visible={false}
        >
          <mesh castShadow material={ringMaterials[i]}>
            <primitive object={ringGeometries[i]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
