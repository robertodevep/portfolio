/**
 * Rôle : couche d'accès aux données des projets.
 *
 * Les composants ne lisent jamais directement `src/data/*` pour les
 * projets : ils passent par ces fonctions, ce qui permettra de brancher
 * plus tard un CMS ou des fichiers MDX sans toucher à l'interface.
 */
import { libraries } from "@/data/libraries";
import { personalProjects } from "@/data/personal-projects";
import { professionalProjects } from "@/data/projects";
import { skillAliases } from "@/data/skills";
import type { Project, ProjectCategory, Verification } from "@/types";

/** Tous les projets, toutes sections confondues. */
export function getAllProjects(): Project[] {
  return [...professionalProjects, ...libraries, ...personalProjects];
}

/** Projets de la galerie « Projets professionnels » (bibliothèques incluses). */
export function getShowcaseProjects(): Project[] {
  return [...professionalProjects, ...libraries];
}

export function getProjectBySlug(slug: string): Project | undefined {
  return getAllProjects().find((project) => project.slug === slug);
}

/** Projet précédent / suivant dans la même section, pour la navigation des fiches. */
export function getAdjacentProjects(slug: string): { previous?: Project; next?: Project } {
  const current = getProjectBySlug(slug);
  if (!current) return {};
  const pool = current.kind === "personal" ? personalProjects : getShowcaseProjects();
  const index = pool.findIndex((project) => project.slug === slug);
  return {
    previous: index > 0 ? pool[index - 1] : pool[pool.length - 1],
    next: index < pool.length - 1 ? pool[index + 1] : pool[0],
  };
}

/** Noms des projets qui utilisent une compétence donnée. */
export function getProjectsUsingSkill(skill: string): Project[] {
  const aliases = skillAliases[skill] ?? [skill];
  return getAllProjects().filter((project) => project.stack.some((tech) => aliases.includes(tech)));
}

/** Filtres de la galerie (ordre d'affichage). */
export const projectFilters: Array<{ id: "all" | ProjectCategory; label: string }> = [
  { id: "all", label: "Tous" },
  { id: "web", label: "Web" },
  { id: "mobile", label: "Mobile" },
  { id: "library", label: "Bibliothèques" },
  { id: "qa", label: "Tests / QA" },
];

export const categoryLabels: Record<ProjectCategory, string> = {
  web: "Web",
  mobile: "Mobile",
  library: "Bibliothèque",
  qa: "Tests / QA",
  desktop: "Desktop",
};

export const verificationLabels: Record<Verification, { label: string; description: string }> = {
  verified: {
    label: "Vérifié dans le code",
    description: "Fonctionnalités confirmées par le code source et l'historique Git.",
  },
  partial: {
    label: "Partiellement documenté",
    description: "Une partie des informations est confirmée par le code ; le reste est en cours de documentation.",
  },
  declared: {
    label: "Fiche en cours de documentation",
    description: "Le code source n'est pas consultable publiquement ; la fiche sera enrichie.",
  },
};
