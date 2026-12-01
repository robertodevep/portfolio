/**
 * Rôle : appliquer le thème (sombre par défaut / clair) AVANT le premier
 * rendu, pour éviter tout flash de couleur au chargement.
 *
 * Script minuscule et synchrone, injecté dans <head>.
 */
const script = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t="dark"}var c=document.documentElement.classList;c.remove("light","dark");c.add(t)}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
