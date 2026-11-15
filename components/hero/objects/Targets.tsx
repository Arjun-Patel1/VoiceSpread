'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial } from '../clayUtils';

const CONFETTI_COLORS = [
  '#F25C8A',
  '#F7D154',
  '#4DB6E2',
  '#2BA4A0',
  '#10B981',
  '#F28C38',
  '#A855F7',
  '#FFFFFF',
];

export function Targets() {
  const timelineRef = useTimeline();
  const linkedinGroupRef = useRef<THREE.Group>(null);
  const xGroupRef = useRef<THREE.Group>(null);
  const liCheckmarkRef = useRef<THREE.Group>(null);
  const xCheckmarkRef = useRef<THREE.Group>(null);
  const liConfettiRef = useRef<THREE.Group>(null);
  const xConfettiRef = useRef<THREE.Group>(null);

  // Materials with clay bump texture & zero specular
  const linkedinMat = useMemo(() => createClayMaterial('#0A66C2'), []);
  const xMat = useMemo(() => createClayMaterial('#111111'), []);
  const whiteMat = useMemo(() => createClayMaterial('#FFFFFF'), []);
  const checkmarkGreenMat = useMemo(() => createClayMaterial('#10B981'), []);

  const confettiMaterials = useMemo(
    () => CONFETTI_COLORS.map((c) => createClayMaterial(c)),
    []
  );

  const confettiGeom = useMemo(() => new THREE.SphereGeometry(0.065, 12, 12), []);

  useFrame(() => {
    if (!timelineRef?.current) return;
    const t = timelineRef.current.time;

    // 1. LinkedIn: Plane 1 lands at ~6.0s (landing active 6.0s - 7.3s)
    let liScale = 1.0;
    if (t >= 6.0 && t < 7.3) {
      const p = (t - 6.0) / 1.3;
      liScale = 1.0 + Math.sin(p * Math.PI) * 0.25 * (1 - p);

      if (liCheckmarkRef.current) {
        if (p < 0.9) {
          liCheckmarkRef.current.visible = true;
          const s = Math.min(1.0, p * 4);
          liCheckmarkRef.current.scale.set(s, s, s);
        } else {
          liCheckmarkRef.current.visible = false;
        }
      }

      if (liConfettiRef.current) {
        liConfettiRef.current.visible = true;
        liConfettiRef.current.children.forEach((child, idx) => {
          const angle = (idx / 8) * Math.PI * 2;
          const dist = p * 1.4;
          child.position.x = Math.cos(angle) * dist;
          child.position.y = Math.sin(angle) * dist + (1 - p * p) * 0.4;
          child.position.z = Math.sin(angle * 2) * 0.3;
          const s = Math.max(0.01, (1 - p) * 1.2);
          child.scale.set(s, s, s);
        });
      }
    } else {
      if (liCheckmarkRef.current) liCheckmarkRef.current.visible = false;
      if (liConfettiRef.current) liConfettiRef.current.visible = false;
    }

    if (linkedinGroupRef.current) {
      linkedinGroupRef.current.scale.set(liScale * 1.4, liScale * 1.4, liScale * 1.4);
    }

    // 2. X Block: Plane 2 lands at ~6.2s (active 6.2s - 7.5s)
    let xScale = 1.0;
    if (t >= 6.2 && t < 7.5) {
      const p = (t - 6.2) / 1.3;
      xScale = 1.0 + Math.sin(p * Math.PI) * 0.25 * (1 - p);

      if (xCheckmarkRef.current) {
        if (p < 0.9) {
          xCheckmarkRef.current.visible = true;
          const s = Math.min(1.0, p * 4);
          xCheckmarkRef.current.scale.set(s, s, s);
        } else {
          xCheckmarkRef.current.visible = false;
        }
      }

      if (xConfettiRef.current) {
        xConfettiRef.current.visible = true;
        xConfettiRef.current.children.forEach((child, idx) => {
          const angle = (idx / 8) * Math.PI * 2 + 0.4;
          const dist = p * 1.4;
          child.position.x = Math.cos(angle) * dist;
          child.position.y = Math.sin(angle) * dist + (1 - p * p) * 0.4;
          child.position.z = Math.sin(angle * 2) * 0.3;
          const s = Math.max(0.01, (1 - p) * 1.2);
          child.scale.set(s, s, s);
        });
      }
    } else {
      if (xCheckmarkRef.current) xCheckmarkRef.current.visible = false;
      if (xConfettiRef.current) xConfettiRef.current.visible = false;
    }

    if (xGroupRef.current) {
      xGroupRef.current.scale.set(xScale * 1.4, xScale * 1.4, xScale * 1.4);
    }
  });

  return (
    <group>
      {/* 1. LinkedIn Block: at [8.95, 2.5, -0.5], scale 1.4 */}
      <group position={[8.95, 2.5, -0.5]}>
        <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.4}>
          <group ref={linkedinGroupRef} scale={[1.4, 1.4, 1.4]}>
            <RoundedBox
              args={[1.0, 1.0, 1.0]}
              radius={0.18}
              smoothness={6}
              castShadow
              receiveShadow
              material={linkedinMat}
            />

            {/* Inset "in" logo */}
            <group position={[0, 0, 0.52]}>
              <RoundedBox
                position={[-0.24, -0.07, 0]}
                args={[0.09, 0.32, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[-0.24, 0.16, 0]}
                args={[0.09, 0.09, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[-0.04, -0.07, 0]}
                args={[0.09, 0.32, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[0.08, 0.05, 0]}
                args={[0.18, 0.09, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[0.16, -0.07, 0]}
                args={[0.09, 0.32, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
            </group>

            {/* Green Clay Checkmark above block */}
            <group ref={liCheckmarkRef} position={[0, 0.85, 0]} visible={false}>
              <RoundedBox
                position={[-0.1, -0.05, 0]}
                rotation={[0, 0, -Math.PI / 4]}
                args={[0.1, 0.26, 0.08]}
                radius={0.03}
                smoothness={4}
                material={checkmarkGreenMat}
              />
              <RoundedBox
                position={[0.12, 0.06, 0]}
                rotation={[0, 0, Math.PI / 4]}
                args={[0.1, 0.52, 0.08]}
                radius={0.03}
                smoothness={4}
                material={checkmarkGreenMat}
              />
            </group>

            {/* Confetti Burst */}
            <group ref={liConfettiRef} position={[0, 0, 0]} visible={false}>
              {CONFETTI_COLORS.map((_, idx) => (
                <mesh key={`li-confetti-${idx}`} geometry={confettiGeom} material={confettiMaterials[idx]} />
              ))}
            </group>
          </group>
        </Float>
      </group>

      {/* 2. X Block: at [9.85, 1.3, -0.5], scale 1.4 */}
      <group position={[9.85, 1.3, -0.5]}>
        <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.4}>
          <group ref={xGroupRef} scale={[1.4, 1.4, 1.4]}>
            <RoundedBox
              args={[1.0, 1.0, 1.0]}
              radius={0.18}
              smoothness={6}
              castShadow
              receiveShadow
              material={xMat}
            />

            {/* Inset "𝕏" logo */}
            <group position={[0, 0, 0.52]}>
              <RoundedBox
                position={[0, 0, 0]}
                rotation={[0, 0, Math.PI / 4]}
                args={[0.12, 0.72, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[-0.14, 0.14, 0]}
                rotation={[0, 0, -Math.PI / 4]}
                args={[0.12, 0.34, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
              <RoundedBox
                position={[0.14, -0.14, 0]}
                rotation={[0, 0, -Math.PI / 4]}
                args={[0.12, 0.34, 0.02]}
                radius={0.02}
                smoothness={3}
                material={whiteMat}
              />
            </group>

            {/* Green Clay Checkmark above block */}
            <group ref={xCheckmarkRef} position={[0, 0.85, 0]} visible={false}>
              <RoundedBox
                position={[-0.1, -0.05, 0]}
                rotation={[0, 0, -Math.PI / 4]}
                args={[0.1, 0.26, 0.08]}
                radius={0.03}
                smoothness={4}
                material={checkmarkGreenMat}
              />
              <RoundedBox
                position={[0.12, 0.06, 0]}
                rotation={[0, 0, Math.PI / 4]}
                args={[0.1, 0.52, 0.08]}
                radius={0.03}
                smoothness={4}
                material={checkmarkGreenMat}
              />
            </group>

            {/* Confetti Burst */}
            <group ref={xConfettiRef} position={[0, 0, 0]} visible={false}>
              {CONFETTI_COLORS.map((_, idx) => (
                <mesh key={`x-confetti-${idx}`} geometry={confettiGeom} material={confettiMaterials[idx]} />
              ))}
            </group>
          </group>
        </Float>
      </group>
    </group>
  );
}
