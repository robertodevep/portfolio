/**
 * Rôle : savoir (côté serveur, au build) si le CV a été déposé.
 *
 * Le bouton « Télécharger mon CV » n'est affiché que si le fichier
 * /public/cv/<site.cv.file> existe : aucun lien mort possible.
 */
import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { site } from "@/data/site";

export function getCvHref(): string | null {
  const filePath = path.join(process.cwd(), "public", "cv", site.cv.file);
  return existsSync(filePath) ? `/cv/${site.cv.file}` : null;
}
