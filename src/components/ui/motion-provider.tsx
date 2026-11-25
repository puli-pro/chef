'use client';

import { MotionConfig } from 'framer-motion';

/**
 * App-wide motion settings. `reducedMotion="user"` follows the device's Reduce Motion setting:
 * transform and layout animations are switched off, opacity and colour changes stay.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
