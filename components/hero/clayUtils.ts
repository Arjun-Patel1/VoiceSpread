'use client';

import * as THREE from 'three';

// 1. Procedural 256x256 Clay Noise Texture (Cached Singleton)
let cachedNoiseTexture: THREE.CanvasTexture | null = null;

export function getClayNoiseTexture(): THREE.CanvasTexture {
  if (cachedNoiseTexture) return cachedNoiseTexture;

  if (typeof document === 'undefined') {
    // Fallback if rendered on server
    const data = new Uint8Array(256 * 256 * 4);
    for (let i = 0; i < data.length; i += 4) {
      const v = 120 + Math.floor(Math.random() * 30);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, 256, 256, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return tex as unknown as THREE.CanvasTexture;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const imgData = ctx.createImageData(256, 256);
    const d = imgData.data;

    // Generate random soft grey noise
    for (let i = 0; i < d.length; i += 4) {
      // Noise between 115 and 145 for subtle thumbprint grain
      const noise = 120 + Math.floor(Math.random() * 26);
      d[i] = noise;
      d[i + 1] = noise;
      d[i + 2] = noise;
      d[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);

    // Subtle blur pass to give organic thumbprint clay feel
    ctx.filter = 'blur(1px)';
    ctx.drawImage(canvas, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.needsUpdate = true;
  cachedNoiseTexture = texture;

  return texture;
}

// 2. Factory for True Matte Clay Material (No glints, roughness 1.0, bumpMap)
export function createClayMaterial(
  color: string | number | THREE.Color,
  options?: Partial<THREE.MeshStandardMaterialParameters>
): THREE.MeshStandardMaterial {
  const bump = getClayNoiseTexture();

  return new THREE.MeshStandardMaterial({
    color,
    roughness: 1.0,
    metalness: 0,
    bumpMap: bump,
    bumpScale: 0.6,
    flatShading: false,
    ...options,
  });
}

// 3. Hand-made wobble: Displace vertices once at creation by low-frequency noise (amplitude 0.02 - 0.04)
export function applyClayWobble(
  geometry: THREE.BufferGeometry,
  amplitude = 0.03,
  frequency = 3.5
): THREE.BufferGeometry {
  const pos = geometry.attributes.position;
  if (!pos) return geometry;

  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Simple multi-sine pseudo noise
    const nx = Math.sin(v.y * frequency + 1.2) * Math.cos(v.z * frequency + 2.4);
    const ny = Math.sin(v.z * frequency + 0.8) * Math.cos(v.x * frequency + 1.7);
    const nz = Math.sin(v.x * frequency + 2.1) * Math.cos(v.y * frequency + 0.5);

    v.x += nx * amplitude;
    v.y += ny * amplitude;
    v.z += nz * amplitude;

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geometry.computeVertexNormals();
  return geometry;
}

