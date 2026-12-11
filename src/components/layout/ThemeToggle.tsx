"use client";

/**
 * Rôle : sélecteur de thème de couleur (Nuit, Clair, Émeraude…).
 *
 * - le thème est stocké dans localStorage et appliqué sur <html>
 *   (data-theme + classe de mode), voir ThemeScript et src/lib/themes.ts ;
 * - l'attribut data-theme de <html> est la source de vérité ;
 * - le nouveau thème se déploie en cercle depuis le bouton quand le
 *   navigateur gère les View Transitions (sinon : simple fondu CSS) ;
 * - menu accessible : Échap ou clic extérieur le ferment, focus rendu.
 */
import { AnimatePresence, motion } from "motion/react";
import { Check, Palette } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { defaultTheme, themes, type ThemeId } from "@/lib/themes";
import { cn } from "@/lib/utils";

/* Petit store externe autour de l'attribut data-theme de <html>. */
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function getTheme(): ThemeId {
  const current = document.documentElement.dataset.theme;
  return themes.some((t) => t.id === current) ? (current as ThemeId) : defaultTheme;
}

function applyTheme(id: ThemeId) {
  const theme = themes.find((t) => t.id === id) ?? themes[0];
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  root.classList.remove("light", "dark");
  root.classList.add(theme.mode);
  try {
    localStorage.setItem("theme", theme.id);
  } catch {
    /* navigation privée : le thème reste valable pour la session */
  }
  listeners.forEach((listener) => listener());
}

/** Change de thème avec une transition circulaire partant du point (x, y). */
function switchTheme(id: ThemeId, x: number, y: number) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduce) {
    applyTheme(id);
    return;
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(() => applyTheme(id));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => defaultTheme);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* Fermeture : clic extérieur ou touche Échap. */
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = themes.find((t) => t.id === theme) ?? themes[0];

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Choisir le thème de couleur (actuel : ${current.label})`}
        title="Thème de couleur"
        className="group relative grid size-10 place-items-center rounded-full border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
      >
        <Palette className="size-4 transition-transform duration-500 group-hover:-rotate-12" aria-hidden />
        {/* Pastille de la couleur active */}
        <span
          aria-hidden
          className="absolute -right-0.5 -top-0.5 size-3 rounded-full ring-2 ring-bg"
          style={{ background: `linear-gradient(135deg, ${current.preview.accent}, ${current.preview.accent2})` }}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            id={menuId}
            role="group"
            aria-label="Thèmes de couleur"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ originX: 1, originY: 0 }}
            className="glass absolute right-0 top-[calc(100%+0.75rem)] z-50 w-64 rounded-2xl p-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)]"
          >
            <p className="px-3 pb-2 pt-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">Thème</p>
            <ul className="grid grid-cols-2 gap-1">
              {themes.map((option) => {
                const selected = option.id === theme;
                return (
                  <li key={option.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect();
                        // Clavier : clientX/Y valent 0, on part alors du centre du bouton.
                        const x = event.clientX || rect.left + rect.width / 2;
                        const y = event.clientY || rect.top + rect.height / 2;
                        if (!selected) switchTheme(option.id, x, y);
                      }}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors",
                        selected ? "bg-surface-strong text-ink ring-1 ring-line-strong" : "text-ink-muted hover:bg-surface-strong hover:text-ink",
                      )}
                    >
                      {/* Aperçu : fond du thème + ses deux accents */}
                      <span
                        aria-hidden
                        className="relative grid size-7 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-line-strong"
                        style={{ background: option.preview.bg }}
                      >
                        <span
                          className="size-3.5 rounded-full"
                          style={{ background: `linear-gradient(135deg, ${option.preview.accent}, ${option.preview.accent2})` }}
                        />
                      </span>
                      <span className="flex-1 truncate">{option.label}</span>
                      {selected ? <Check className="size-3.5 shrink-0 text-accent" aria-hidden /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
