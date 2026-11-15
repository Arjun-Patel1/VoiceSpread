'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial } from '../clayUtils';

export function PaperPlanes() {
  const timelineRef = useTimeline();
  const plane1Ref = useRef<THREE.Group>(null);
  const plane2Ref = useRef<THREE.Group>(null);
  const trail1Refs = useRef<(THREE.Mesh | null)[]>([]);
  const trail2Refs = useRef<(THREE.Mesh | null)[]>([]);

  // Materials: White top, soft light-blue underside #CBE7F5
  const whiteMat = useMemo(() => createClayMaterial('#FFFFFF'), []);
  const undersideMat = useMemo(() => createClayMaterial('#CBE7F5'), []);
  const trailMat = useMemo(
    () =>
      createClayMaterial('#E0F2FE', {
        roughness: 0.9,
      }),
    []
  );

  // Scaled Paper Plane geometry: scale 2.2
  const planeGeom = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      // Top left wing
      0, 0, 0.45,
      -0.38, 0.08, -0.35,
      0, 0.05, -0.28,

      // Top right wing
      0, 0, 0.45,
      0, 0.05, -0.28,
      0.38, 0.08, -0.35,

      // Underside keel left
      0, 0, 0.45,
      -0.08, -0.15, -0.25,
      0, 0.05, -0.28,

      // Underside keel right
      0, 0, 0.45,
      0, 0.05, -0.28,
      0.08, -0.15, -0.25,
    ]);

    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  const dotGeom = useMemo(() => new THREE.SphereGeometry(0.045, 12, 12), []);

  useFrame(() => {
    if (!timelineRef?.current) return;
    const t = timelineRef.current.time;

    // Flight time: t = 4.2s to 6.2s
    if (t >= 4.2 && t <= 6.2) {
      const p = (t - 4.2) / 2.0;

      // Plane 1: from Slide 1 [7.10, 1.7, 0] to LinkedIn Block [8.95, 2.5, -0.5]
      if (plane1Ref.current) {
        plane1Ref.current.visible = true;
        const p0 = new THREE.Vector3(7.10, 1.7, 0);
        const p1 = new THREE.Vector3(8.05, 3.2, 0.3);
        const p2 = new THREE.Vector3(8.95, 2.5, -0.5);

        const curPos = new THREE.Vector3(
          (1 - p) * (1 - p) * p0.x + 2 * (1 - p) * p * p1.x + p * p * p2.x,
          (1 - p) * (1 - p) * p0.y + 2 * (1 - p) * p * p1.y + p * p * p2.y,
          (1 - p) * (1 - p) * p0.z + 2 * (1 - p) * p * p1.z + p * p * p2.z
        );
        plane1Ref.current.position.copy(curPos);

        const nextP = Math.min(1.0, p + 0.02);
        const nextPos = new THREE.Vector3(
          (1 - nextP) * (1 - nextP) * p0.x + 2 * (1 - nextP) * nextP * p1.x + nextP * nextP * p2.x,
          (1 - nextP) * (1 - nextP) * p0.y + 2 * (1 - nextP) * nextP * p1.y + nextP * nextP * p2.y,
          (1 - nextP) * (1 - nextP) * p0.z + 2 * (1 - nextP) * nextP * p1.z + nextP * nextP * p2.z
        );
        plane1Ref.current.lookAt(nextPos);
        plane1Ref.current.rotateZ(Math.sin(p * Math.PI * 2) * 0.3);

        trail1Refs.current.forEach((dot, idx) => {
          if (!dot) return;
          const lag = (idx + 1) * 0.04;
          const lagP = Math.max(0, p - lag);
          if (lagP > 0) {
            dot.visible = true;
            dot.position.set(
              (1 - lagP) * (1 - lagP) * p0.x + 2 * (1 - lagP) * lagP * p1.x + lagP * lagP * p2.x,
              (1 - lagP) * (1 - lagP) * p0.y + 2 * (1 - lagP) * lagP * p1.y + lagP * lagP * p2.y,
              (1 - lagP) * (1 - lagP) * p0.z + 2 * (1 - lagP) * lagP * p1.z + lagP * lagP * p2.z
            );
            const dotS = (1 - idx / 10) * 0.9;
            dot.scale.set(dotS, dotS, dotS);
          } else {
            dot.visible = false;
          }
        });
      }

      // Plane 2: from Slide 5 [8.30, 1.5, 0] to X Block [9.85, 1.3, -0.5] with 360 loop-de-loop
      if (plane2Ref.current) {
        plane2Ref.current.visible = true;
        const p0 = new THREE.Vector3(8.30, 1.5, 0);
        const p1 = new THREE.Vector3(9.10, 0.4, 0.2);
        const p2 = new THREE.Vector3(9.85, 1.3, -0.5);

        let loopY = 0;
        let loopZ = 0;
        let loopAngle = 0;
        if (p >= 0.35 && p <= 0.85) {
          const lp = (p - 0.35) / 0.5;
          const theta = lp * Math.PI * 2;
          loopY = Math.sin(theta) * 0.45;
          loopZ = (1 - Math.cos(theta)) * 0.25;
          loopAngle = theta;
        }

        const curPos = new THREE.Vector3(
          (1 - p) * (1 - p) * p0.x + 2 * (1 - p) * p * p1.x + p * p * p2.x,
          (1 - p) * (1 - p) * p0.y + 2 * (1 - p) * p * p1.y + p * p * p2.y + loopY,
          (1 - p) * (1 - p) * p0.z + 2 * (1 - p) * p * p1.z + p * p * p2.z + loopZ
        );
        plane2Ref.current.position.copy(curPos);

        const nextP = Math.min(1.0, p + 0.02);
        const nextPos = new THREE.Vector3(
          (1 - nextP) * (1 - nextP) * p0.x + 2 * (1 - nextP) * nextP * p1.x + nextP * nextP * p2.x,
          (1 - nextP) * (1 - nextP) * p0.y + 2 * (1 - nextP) * nextP * p1.y + nextP * nextP * p2.y + loopY,
          (1 - nextP) * (1 - nextP) * p0.z + 2 * (1 - nextP) * nextP * p1.z + nextP * nextP * p2.z + loopZ
        );
        plane2Ref.current.lookAt(nextPos);
        plane2Ref.current.rotateX(loopAngle);

        trail2Refs.current.forEach((dot, idx) => {
          if (!dot) return;
          const lag = (idx + 1) * 0.04;
          const lagP = Math.max(0, p - lag);
          if (lagP > 0) {
            dot.visible = true;
            dot.position.set(
              (1 - lagP) * (1 - lagP) * p0.x + 2 * (1 - lagP) * lagP * p1.x + lagP * lagP * p2.x,
              (1 - lagP) * (1 - lagP) * p0.y + 2 * (1 - lagP) * lagP * p1.y + lagP * lagP * p2.y,
              (1 - lagP) * (1 - lagP) * p0.z + 2 * (1 - lagP) * lagP * p1.z + lagP * lagP * p2.z
            );
            const dotS = (1 - idx / 10) * 0.9;
            dot.scale.set(dotS, dotS, dotS);
          } else {
            dot.visible = false;
          }
        });
      }
    } else {
      if (plane1Ref.current) plane1Ref.current.visible = false;
      if (plane2Ref.current) plane2Ref.current.visible = false;
      trail1Refs.current.forEach((d) => d && (d.visible = false));
      trail2Refs.current.forEach((d) => d && (d.visible = false));
    }
  });

  return (
    <group>
      {/* Plane 1: scale 2.2 */}
      <group ref={plane1Ref} scale={[2.2, 2.2, 2.2]} visible={false}>
        <mesh castShadow material={whiteMat}>
          <primitive object={planeGeom} />
        </mesh>
        <mesh position={[0, -0.02, 0]} material={undersideMat}>
          <primitive object={planeGeom} />
        </mesh>
      </group>

      {/* 10-dot dashed trail for Plane 1 */}
      {[...Array(10)].map((_, i) => (
        <mesh
          key={`trail1-${i}`}
          ref={(el) => {
            trail1Refs.current[i] = el;
          }}
          geometry={dotGeom}
          material={trailMat}
          visible={false}
        />
      ))}

      {/* Plane 2: scale 2.2 */}
      <group ref={plane2Ref} scale={[2.2, 2.2, 2.2]} visible={false}>
        <mesh castShadow material={whiteMat}>
          <primitive object={planeGeom} />
        </mesh>
        <mesh position={[0, -0.02, 0]} material={undersideMat}>
          <primitive object={planeGeom} />
        </mesh>
      </group>

      {/* 10-dot dashed trail for Plane 2 */}
      {[...Array(10)].map((_, i) => (
        <mesh
          key={`trail2-${i}`}
          ref={(el) => {
            trail2Refs.current[i] = el;
          }}
          geometry={dotGeom}
          material={trailMat}
          visible={false}
        />
      ))}
    </group>
  );
}
