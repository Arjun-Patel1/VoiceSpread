'use client';

import React, { createContext, useContext, useRef } from 'react';

export interface TimelineState {
  time: number;
  isReducedMotion: boolean;
}

export const TimeContext = createContext<React.MutableRefObject<TimelineState> | null>(null);

export function useTimeline() {
  const ctx = useContext(TimeContext);
  return ctx;
}

