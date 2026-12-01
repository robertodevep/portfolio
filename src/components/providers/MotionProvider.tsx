"use client";

/**
 * Rôle : configuration globale de Motion.
 *
 * `reducedMotion="user"` : si le visiteur a activé « réduire les
 * animations » dans son système, Motion désactive automatiquement les
 * transformations (seules les opacités restent).
 */
import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.7 }}>
      {children}
    </MotionConfig>
  );
}
