/**
 * Rôle : liste des thèmes de couleur proposés aux visiteurs.
 *
 * Chaque thème a un identifiant (attribut data-theme sur <html>, couleurs
 * définies dans globals.css) et un « mode » sombre ou clair (classe
 * .dark / .light, utilisée par le variant `dark:` et color-scheme).
 * Les couleurs `preview` ne servent qu'aux pastilles du sélecteur.
 */
export type ThemeMode = "dark" | "light";

export interface ThemeOption {
  id: string;
  label: string;
  mode: ThemeMode;
  preview: { bg: string; accent: string; accent2: string };
}

export const themes = [
  { id: "dark", label: "Nuit", mode: "dark", preview: { bg: "#07080c", accent: "#5b7cff", accent2: "#3ee6d0" } },
  { id: "light", label: "Clair", mode: "light", preview: { bg: "#f3f1ec", accent: "#2f55f5", accent2: "#0d9c8c" } },
  { id: "emerald", label: "Émeraude", mode: "dark", preview: { bg: "#050f0c", accent: "#2fd18a", accent2: "#c4f25a" } },
  { id: "sunset", label: "Crépuscule", mode: "dark", preview: { bg: "#100a09", accent: "#ff7a45", accent2: "#ffc857" } },
  { id: "aurora", label: "Aurore", mode: "dark", preview: { bg: "#0b0814", accent: "#a679ff", accent2: "#ff6fcf" } },
  { id: "ocean", label: "Océan", mode: "dark", preview: { bg: "#06101a", accent: "#38bdf8", accent2: "#5eead4" } },
  { id: "sand", label: "Sable", mode: "light", preview: { bg: "#f5ede1", accent: "#c2410c", accent2: "#0f766e" } },
  { id: "mint", label: "Menthe", mode: "light", preview: { bg: "#ecf5f0", accent: "#0d8a5f", accent2: "#6d4ee8" } },
] as const satisfies readonly ThemeOption[];

export type ThemeId = (typeof themes)[number]["id"];

export const defaultTheme: ThemeId = "light";
