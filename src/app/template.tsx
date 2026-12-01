"use client";

/**
 * Rôle : transition entre les pages.
 *
 * Un template est recréé à chaque navigation : on y place un fondu léger.
 * Au tout premier chargement, aucune animation (le contenu rendu par le
 * serveur doit être visible immédiatement, sans attendre JavaScript).
 * Respecte prefers-reduced-motion via MotionProvider.
 */
import { motion } from "motion/react";
import { useEffect } from "react";

let hasMountedOnce = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const animate = hasMountedOnce;
  useEffect(() => {
    hasMountedOnce = true;
  }, []);

  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
