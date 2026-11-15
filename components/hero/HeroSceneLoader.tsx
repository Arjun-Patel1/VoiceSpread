'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamic import with ssr: false so Three.js/Canvas is strictly client-side
const HeroScene = dynamic(() => import('./HeroScene').then((mod) => mod.HeroScene), {
  ssr: false,
  loading: () => (
    <div
      style={{ backgroundColor: '#BFE9F2' }}
      className="w-full h-full bg-gradient-to-b from-[#BFE9F2] to-[#CFEFFF] animate-pulse rounded-3xl"
    />
  ),
});

export function HeroSceneLoader() {
  return <HeroScene />;
}
