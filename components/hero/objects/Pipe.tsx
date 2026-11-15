'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimeline } from '../TimeContext';
import { createClayMaterial, applyClayWobble } from '../clayUtils';

export function Pipe() {
  const timelineRef = useTimeline();
  const pulseGroupRef = useRef<THREE.Group>(null);

  const pipeMat = useMemo(() => createClayMaterial('#2BA4A0'), []);
  const pulseMat = useMemo(
    () =>
      createClayMaterial('#4DB6E2', {
        emissive: new THREE.Color('#4DB6E2'),
        emissiveIntensity: 0.6,
      }),
    []
  );

  // Curve from Mic base [4.45, 0.65, 0.5] dipping down and connecting to Machine [5.25, 0.75, 0]
  const curve = useMemo(() => {
    return new THREE.CubicBezierCurve3(
      new THREE.Vector3(4.45, 0.65, 0.5),
      new THREE.Vector3(4.70, 0.15, 0.4),
      new THREE.Vector3(4.95, 0.35, 0.1),
      new THREE.Vector3(5.25, 0.75, 0)
    );
  }, []);

  const tubeGeom = useMemo(() => {
    const geom = new THREE.TubeGeometry(curve, 32, 0.16, 16, false);
    return applyClayWobble(geom, 0.02, 4.0);
  }, [curve]);

  const pulseSphereGeom = useMemo(() => new THREE.SphereGeometry(0.24, 16, 16), []);

  useFrame(() => {
    if (!timelineRef?.current || !pulseGroupRef.current) return;
    const t = timelineRef.current.time;

    if (t >= 1.0 && t <= 2.6) {
      pulseGroupRef.current.visible = true;
      const progress = (t - 1.0) / 1.6;
      const pt = curve.getPoint(progress);
      pulseGroupRef.current.position.copy(pt);
      const bulge = Math.sin(progress * Math.PI) * 0.4 + 0.8;
      pulseGroupRef.current.scale.set(bulge, bulge, bulge);
    } else {
      pulseGroupRef.current.visible = false;
    }
  });

  return (
    <group>
      <mesh castShadow receiveShadow material={pipeMat}>
        <primitive object={tubeGeom} />
      </mesh>

      <group ref={pulseGroupRef} visible={false}>
        <mesh material={pulseMat}>
          <primitive object={pulseSphereGeom} />
        </mesh>
      </group>
    </group>
  );
}
