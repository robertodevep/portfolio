"use client";

/**
 * Rôle : bouton de bascule thème sombre / clair.
 *
 * Le thème est stocké dans localStorage et appliqué via une classe sur
 * <html>. On lit l'état réel du DOM au montage (posé par ThemeScript).
 */
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

type Theme = "dark" | "light";

/* Petit store externe : la classe de <html> est la source de vérité. */
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function getTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}
function setTheme(theme: Theme) {
  const root = document.documentElement.classList;
  root.remove("light", "dark");
  root.add(theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* navigation privée : le thème reste valable pour la session */
  }
  listeners.forEach((listener) => listener());
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "dark" as Theme);
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={next === "light" ? "Activer le thème clair" : "Activer le thème sombre"}
      title={next === "light" ? "Thème clair" : "Thème sombre"}
      className="group relative grid size-10 place-items-center rounded-full border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
    >
      <Sun className="size-4 transition-transform duration-500 group-hover:rotate-45 [.light_&]:hidden" aria-hidden />
      <Moon className="hidden size-4 transition-transform duration-500 group-hover:-rotate-12 [.light_&]:block" aria-hidden />
    </button>
  );
}
