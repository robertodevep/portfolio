/**
 * Rôle : définir les types partagés par tout le portfolio.
 *
 * Toutes les données affichées (projets, bibliothèques, expériences,
 * compétences) sont décrites ici, ce qui garantit qu'une nouvelle
 * réalisation ajoutée dans `src/data` respecte la même structure.
 */

/** Catégories utilisées par les filtres de la galerie de projets. */
export type ProjectCategory = "web" | "mobile" | "library" | "qa" | "desktop";

/** Nature du projet : détermine la section où il apparaît. */
export type ProjectKind = "professional" | "library" | "personal";

/**
 * Degré de vérification de l'information.
 * - verified : confirmé par le code source / l'historique Git.
 * - partial  : en partie confirmé, le reste vient de ta description.
 * - declared : uniquement déclaré (aucune source consultable).
 */
export type Verification = "verified" | "partial" | "declared";

/** Style d'illustration générée pour représenter un projet sans capture. */
export type VisualVariant = "phone" | "browser" | "package" | "checklist" | "desktop";

export interface ProjectVisual {
  variant: VisualVariant;
  /** Couleur d'accent propre au projet (hex). */
  accent: string;
  /** Libellés des écrans / modules illustrés (3 maximum conseillé). */
  screens: string[];
}

/** Capture d'écran réelle (à placer dans /public/projects/<slug>/). */
export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: "github" | "demo" | "doc";
}

/** Point technique : un problème rencontré et la manière de le traiter. */
export interface Challenge {
  title: string;
  detail: string;
}

/** Intégration d'une bibliothèque dans une application consommatrice. */
export interface Integration {
  app: string;
  note: string;
  verification: Verification;
}

export interface Project {
  /** Identifiant d'URL : /projets/<slug> */
  slug: string;
  kind: ProjectKind;
  name: string;
  /** Une ligne d'accroche (cartes, en-tête de fiche). */
  tagline: string;
  /** Description courte pour les cartes (2 phrases max). */
  summary: string;
  categories: ProjectCategory[];
  /** Ton rôle exact sur le projet. */
  role: string;
  organization?: string;
  /** Période ; `undefined` = à compléter. */
  period?: string;
  context: string;
  objective: string;
  problem: string;
  features: string[];
  stack: string[];
  contributions: string[];
  challenges: Challenge[];
  results: string[];
  learnings: string[];
  integrations?: Integration[];
  visual: ProjectVisual;
  images?: ProjectImage[];
  links?: ProjectLink[];
  verification: Verification;
  /** Mise en avant (carte large dans la galerie). */
  featured?: boolean;
}

export interface ExperienceMission {
  /** Slug du projet lié, pour pointer vers sa fiche. */
  projectSlug: string;
  label: string;
  track: "frontend" | "library" | "qa" | "fullstack";
  period?: string;
}

export interface Experience {
  id: string;
  organization: string;
  location: string;
  title: string;
  period: string;
  description: string;
  missions: ExperienceMission[];
}

export interface Education {
  id: string;
  degree: string;
  school?: string;
  period: string;
  current?: boolean;
}

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface SocialLink {
  label: string;
  /** `null` = non configuré : le lien est masqué (aucun lien mort). */
  href: string | null;
  icon: "github" | "linkedin" | "mail";
}
