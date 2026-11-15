'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial } from '../clayUtils';

export function CarouselSlides() {
  const timelineRef = useTimeline();
  const slidesGroupRef = useRef<(THREE.Group | null)[]>([]);

  // Materials with clay bump texture & zero specular
  const whiteMat = useMemo(() => createClayMaterial('#FFFFFF'), []);
  const headerMat = useMemo(() => createClayMaterial('#0A66C2'), []);
  const avatarMat = useMemo(() => createClayMaterial('#F2A65A'), []);
  const textBarMat = useMemo(() => createClayMaterial('#94A3B8'), []);
  const chartBlueMat = useMemo(() => createClayMaterial('#38BDF8'), []);
  const chartTealMat = useMemo(() => createClayMaterial('#2DD4BF'), []);
  const chartIndigoMat = useMemo(() => createClayMaterial('#6366F1'), []);

  // 5 Slides configurations
  const slideConfigs = useMemo(
    () => [
      { rotZ: -0.12, rotY: 0.18 },
      { rotZ: -0.06, rotY: 0.12 },
      { rotZ: 0.0, rotY: 0.06 },
      { rotZ: 0.06, rotY: 0.0 },
      { rotZ: 0.12, rotY: -0.06 },
    ],
    []
  );

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (!timelineRef?.current) return;
    const t = timelineRef.current.time;

    slidesGroupRef.current.forEach((ref, idx) => {
      if (!ref) return;

      if (t < 3.2) {
        ref.visible = false;
        ref.scale.set(0.001, 0.001, 0.001);
      } else if (t >= 3.2 && t <= 4.2) {
        ref.visible = true;
        const progress = (t - 3.2) / 1.0;
        const slideDelay = idx * 0.12;
        const localP = Math.max(0, Math.min(1, (progress - slideDelay) / (1 - slideDelay * 0.6)));

        const s = Math.sin(localP * Math.PI * 0.5) * 1.0;
        ref.scale.set(s, s, s);

        const targetX = 7.10 + idx * 0.30;
        const curX = 6.75 + (targetX - 6.75) * localP;
        const curY = 1.1 + 0.5 * localP;
        ref.position.set(curX, curY, idx * 0.06);

        const cfg = slideConfigs[idx];
        ref.rotation.z = cfg.rotZ * localP;
        ref.rotation.y = cfg.rotY * localP;
      } else if (t > 4.2 && t <= 6.4) {
        ref.visible = true;
        ref.scale.set(1.0, 1.0, 1.0);

        const bob = Math.sin(elapsed * 1.5 + idx * 0.6) * 0.06;
        const targetX = 7.10 + idx * 0.30;
        ref.position.set(targetX, 1.6 + bob, idx * 0.06);

        const cfg = slideConfigs[idx];
        ref.rotation.z = cfg.rotZ + Math.sin(elapsed * 1.2 + idx) * 0.02;
        ref.rotation.y = cfg.rotY + Math.cos(elapsed * 1.1 + idx) * 0.02;
      } else if (t > 6.4 && t <= 7.6) {
        const progress = (t - 6.4) / 1.2;
        ref.visible = true;

        const targetX = 7.10 + idx * 0.30 + progress * 2.0;
        const targetY = 1.6 + (idx === 0 ? 0.8 : -0.3) * progress;
        ref.position.set(targetX, targetY, idx * 0.06);

        const s = Math.max(0.001, 1.0 - progress);
        ref.scale.set(s, s, s);
      } else {
        ref.visible = false;
      }
    });
  });

  return (
    <group>
      {[0, 1, 2, 3, 4].map((i) => (
        <group
          key={`carousel-slide-${i}`}
          ref={(el) => {
            slidesGroupRef.current[i] = el;
          }}
          visible={false}
        >
          {/* Main White Rounded Slide Base (1.5 x 1.9 x 0.08) */}
          <RoundedBox
            args={[1.5, 1.9, 0.08]}
            radius={0.08}
            smoothness={4}
            castShadow
            receiveShadow
            material={whiteMat}
          />

          {/* Header Bar */}
          <RoundedBox
            position={[0, 0.72, 0.05]}
            args={[1.32, 0.18, 0.02]}
            radius={0.03}
            smoothness={3}
            material={headerMat}
          />

          {/* Corner Round Avatar Circle */}
          <mesh position={[-0.52, 0.44, 0.05]} material={avatarMat}>
            <circleGeometry args={[0.12, 24]} />
          </mesh>

          {/* 4 Text Bars */}
          <RoundedBox
            position={[0.1, 0.48, 0.05]}
            args={[0.85, 0.06, 0.02]}
            radius={0.015}
            smoothness={2}
            material={textBarMat}
          />
          <RoundedBox
            position={[0.02, 0.36, 0.05]}
            args={[0.7, 0.05, 0.02]}
            radius={0.015}
            smoothness={2}
            material={textBarMat}
          />
          <RoundedBox
            position={[-0.05, 0.15, 0.05]}
            args={[1.15, 0.05, 0.02]}
            radius={0.015}
            smoothness={2}
            material={textBarMat}
          />
          <RoundedBox
            position={[-0.15, 0.02, 0.05]}
            args={[0.95, 0.05, 0.02]}
            radius={0.015}
            smoothness={2}
            material={textBarMat}
          />

          {/* Slide 3 has Bottom Chart Bar Group */}
          {i === 2 && (
            <group position={[0, -0.45, 0.05]}>
              <RoundedBox
                position={[-0.32, 0.1, 0]}
                args={[0.18, 0.32, 0.02]}
                radius={0.02}
                smoothness={3}
                material={chartBlueMat}
              />
              <RoundedBox
                position={[0, 0.22, 0]}
                args={[0.18, 0.54, 0.02]}
                radius={0.02}
                smoothness={3}
                material={chartTealMat}
              />
              <RoundedBox
                position={[0.32, 0.35, 0]}
                args={[0.18, 0.8, 0.02]}
                radius={0.02}
                smoothness={3}
                material={chartIndigoMat}
              />
            </group>
          )}

          {/* Decorative bottom lines for other slides */}
          {i !== 2 && (
            <group position={[0, -0.45, 0.05]}>
              <RoundedBox
                position={[-0.1, 0.12, 0]}
                args={[1.05, 0.05, 0.02]}
                radius={0.015}
                smoothness={2}
                material={textBarMat}
              />
              <RoundedBox
                position={[-0.2, -0.02, 0]}
                args={[0.85, 0.05, 0.02]}
                radius={0.015}
                smoothness={2}
                material={textBarMat}
              />
              <RoundedBox
                position={[-0.05, -0.16, 0]}
                args={[1.15, 0.05, 0.02]}
                radius={0.015}
                smoothness={2}
                material={textBarMat}
              />
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
