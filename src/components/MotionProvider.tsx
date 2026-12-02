'use client';

import { MotionConfig } from 'framer-motion';

// Skips transform and layout animations for visitors who ask their system for reduced motion.
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
