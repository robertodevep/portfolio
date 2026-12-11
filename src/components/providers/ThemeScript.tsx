/**
 * Rôle : appliquer le thème choisi AVANT le premier rendu, pour éviter
 * tout flash de couleur au chargement.
 *
 * Script minuscule et synchrone, injecté dans <head> : il lit le thème
 * dans localStorage, pose data-theme et la classe de mode (.dark/.light).
 */
import { defaultTheme, themes } from "@/lib/themes";

const modes = Object.fromEntries(themes.map((t) => [t.id, t.mode]));

const script = `(function(){try{var m=${JSON.stringify(modes)};var t=localStorage.getItem("theme");if(!m[t]){t=${JSON.stringify(defaultTheme)}}var r=document.documentElement;r.dataset.theme=t;r.classList.remove("light","dark");r.classList.add(m[t])}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
