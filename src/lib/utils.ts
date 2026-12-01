/**
 * Rôle : petites fonctions utilitaires sans dépendance.
 */

/** Concatène des classes CSS en ignorant les valeurs falsy. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Numérotation éditoriale : 1 → "01". */
export function pad(index: number): string {
  return String(index).padStart(2, "0");
}
