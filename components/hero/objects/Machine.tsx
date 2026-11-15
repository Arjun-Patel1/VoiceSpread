'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function Machine() {
  const timelineRef = useTimeline();
  const machineBodyRef = useRef<THREE.Group>(null);
  const funnelRimRef = useRef<THREE.Mesh>(null);
  const antennaBallRef = useRef<THREE.Mesh>(null);
  const eqBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const steamPuffRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Materials
  const creamMat = useMemo(() => createClayMaterial('#F6EEDC'), []);
  const tealMat = useMemo(() => createClayMaterial('#2BA4A0'), []);
  const darkTealMat = useMemo(() => createClayMaterial('#164E4D'), []);
  const pinkMat = useMemo(() => createClayMaterial('#F25C8A'), []);
  const eqMat = useMemo(() => createClayMaterial('#4DB6E2'), []);
  const steamMat = useMemo(
    () =>
      createClayMaterial('#FFFFFF', {
        roughness: 0.9,
      }),
    []
  );

  const funnelGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.55, 0.22, 0.65, 32);
    return applyClayWobble(geom, 0.02, 3.5);
  }, []);

  const chimneyGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.18, 0.22, 0.60, 24);
    return applyClayWobble(geom, 0.02, 3.0);
  }, []);

  const steamSphereGeom = useMemo(() => new THREE.SphereGeometry(0.16, 16, 16), []);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    if (!timelineRef?.current) return;
    const t = timelineRef.current.time;

    // 1. Elastic squish bounce during t = 2.0s to 3.2s
    if (machineBodyRef.current) {
      if (t >= 2.0 && t <= 3.2) {
        const p = (t - 2.0) / 1.2;
        const squish = Math.sin(p * Math.PI * 4) * Math.exp(-p * 3) * 0.14;
        machineBodyRef.current.scale.set(1.0 + squish * 0.7, 1.0 - squish, 1.0 + squish * 0.7);
      } else {
        machineBodyRef.current.scale.set(1.0, 1.0, 1.0);
      }
    }

    // 2. Funnel rim wobbles when rings enter (2.0 - 3.5s)
    if (funnelRimRef.current) {
      if (t >= 2.0 && t <= 3.5) {
        const wobble = Math.sin(elapsed * 18) * 0.12;
        funnelRimRef.current.rotation.z = wobble;
        funnelRimRef.current.scale.set(1.0 + wobble * 0.5, 1.0, 1.0 - wobble * 0.5);
      } else {
        funnelRimRef.current.rotation.z = 0;
        funnelRimRef.current.scale.set(1.0, 1.0, 1.0);
      }
    }

    // 3. Antenna ball bouncing
    if (antennaBallRef.current) {
      const bounce = Math.sin(elapsed * 6) * 0.08;
      antennaBallRef.current.position.y = 1.35 + bounce;
    }

    // 4. Equalizer bars in window animate faster during 2.0 - 3.5s
    const eqSpeed = t >= 2.0 && t <= 3.5 ? 12 : 4;
    eqBarRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const h = Math.abs(Math.sin(elapsed * eqSpeed + idx * 1.2)) * 0.35 + 0.1;
      ref.scale.y = h;
    });

    // 5. Chimney steam puffs
    steamPuffRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      const puffOffset = idx * 0.8;
      const puffTime = (elapsed + puffOffset) % 2.4;
      const progress = puffTime / 2.4;

      ref.position.y = 1.25 + progress * 0.9;
      ref.position.x = 0.85 + Math.sin(progress * 4 + idx) * 0.08;
      const s = Math.sin(progress * Math.PI) * 0.85;
      ref.scale.set(s, s, s);
    });
  });

  return (
    <group position={[5.85, 0.95, 0]}>
      <group ref={machineBodyRef}>
        {/* Main Body */}
        <RoundedBox
          args={[1.7, 1.5, 1.4]}
          radius={0.28}
          smoothness={6}
          castShadow
          receiveShadow
          material={creamMat}
        />

        {/* Teal Funnel Intake */}
        <group position={[-0.60, 0.85, 0]}>
          <mesh castShadow material={tealMat}>
            <primitive object={funnelGeom} />
          </mesh>
          <mesh ref={funnelRimRef} position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkTealMat}>
            <torusGeometry args={[0.56, 0.06, 16, 32]} />
          </mesh>
        </group>

        {/* Chimney on right top */}
        <group position={[0.55, 0.85, 0]}>
          <mesh castShadow material={tealMat}>
            <primitive object={chimneyGeom} />
          </mesh>
          <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]} material={darkTealMat}>
            <torusGeometry args={[0.20, 0.04, 16, 24]} />
          </mesh>
        </group>

        {/* 3 Rising Steam Puffs */}
        {[0, 1, 2].map((i) => (
          <mesh
            key={`steam-${i}`}
            ref={(el) => {
              steamPuffRefs.current[i] = el;
            }}
            material={steamMat}
          >
            <primitive object={steamSphereGeom} />
          </mesh>
        ))}

        {/* Antenna */}
        <group position={[0.0, 0.75, 0]}>
          <mesh material={darkTealMat}>
            <cylinderGeometry args={[0.035, 0.035, 0.55, 12]} />
          </mesh>
          <mesh ref={antennaBallRef} position={[0, 0.35, 0]} material={pinkMat} castShadow>
            <sphereGeometry args={[0.14, 16, 16]} />
          </mesh>
        </group>

        {/* Front Circular Equalizer Window */}
        <group position={[0, 0.05, 0.72]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={darkTealMat}>
            <cylinderGeometry args={[0.42, 0.42, 0.06, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={tealMat}>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 32]} />
          </mesh>

          {/* 5 Equalizer Bars */}
          {[-0.20, -0.10, 0, 0.10, 0.20].map((xOffset, idx) => (
            <mesh
              key={`eq-${idx}`}
              ref={(el) => {
                eqBarRefs.current[idx] = el;
              }}
              position={[xOffset, 0, 0.06]}
              material={eqMat}
            >
              <boxGeometry args={[0.05, 0.45, 0.02]} />
            </mesh>
          ))}
        </group>

        {/* Side Dials & Buttons */}
        <mesh position={[-0.88, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={tealMat}>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 20]} />
        </mesh>
        <mesh position={[-0.88, -0.2, 0]} rotation={[0, 0, Math.PI / 2]} material={pinkMat}>
          <cylinderGeometry args={[0.12, 0.12, 0.08, 20]} />
        </mesh>
      </group>
    </group>
  );
}
