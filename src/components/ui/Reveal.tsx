"use client";

/**
 * Rôle : apparition progressive d'un bloc quand il entre dans l'écran.
 *
 * Une seule animation, sobre (opacité + léger déplacement), jouée une
 * fois. Respecte prefers-reduced-motion via MotionProvider.
 */
import { motion } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Distance de départ en pixels. */
  y?: number;
  as?: "div" | "li" | "span";
}

export function Reveal({ children, className, delay = 0, y = 18, as = "div" }: RevealProps) {
  const Component = motion[as];
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Component>
  );
}
