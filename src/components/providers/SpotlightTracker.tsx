"use client";

/**
 * Rôle : alimente l'effet « spotlight » des cartes.
 *
 * Un seul écouteur pour toute la page : à chaque mouvement du pointeur
 * (limité à une fois par frame), chaque élément [data-spotlight] reçoit
 * la position du curseur relative à lui-même dans --mx / --my.
 * Le rendu est entièrement en CSS (voir globals.css).
 */
import { useEffect } from "react";

export function SpotlightTracker() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;

    const update = () => {
      frame = 0;
      document.querySelectorAll<HTMLElement>("[data-spotlight]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        // Inutile de calculer pour les cartes loin du curseur / hors écran.
        if (rect.bottom < -300 || rect.top > window.innerHeight + 300) return;
        el.style.setProperty("--mx", `${x - rect.left}px`);
        el.style.setProperty("--my", `${y - rect.top}px`);
      });
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
