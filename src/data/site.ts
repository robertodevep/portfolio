/**
 * Rôle : configuration centrale du site (identité, liens, CV, SEO).
 *
 * ➜ C'est le premier fichier à modifier :
 *   - `social.linkedin` : colle l'URL de ton profil LinkedIn.
 *   - `email` : ton adresse professionnelle (laisse `null` pour la masquer).
 *   - `cv.file` : nom du PDF déposé dans /public/cv/ (le bouton apparaît
 *     automatiquement dès que le fichier existe).
 *   - `url` : l'URL de production (ou la variable NEXT_PUBLIC_SITE_URL).
 */
import type { SocialLink } from "@/types";

export const site = {
  name: "Roberto",
  fullName: "Roberto Kadji",
  title: "Frontend Developer",
  location: "Douala, Cameroun",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "fr_FR",

  /** Accroche principale du Hero. */
  headline: {
    before: "Je transforme des besoins métier en expériences",
    emphasis: "web & mobiles",
    after: "performantes.",
  },

  /** Positionnement (balise description, À propos, Open Graph). */
  description:
    "Développeur Frontend spécialisé dans la création d'expériences web et mobiles performantes, la conception de composants réutilisables et l'intégration de solutions métier — React Native, React, Angular, TypeScript.",

  domains: [
    "Web Development",
    "Mobile Development",
    "UI Integration",
    "Reusable Component Libraries",
  ],

  /** Adresse e-mail professionnelle — `null` tant qu'elle n'est pas définie. */
  email: null as string | null,

  cv: {
    /** Fichier attendu dans /public/cv/ */
    file: "CV-Roberto-Frontend.pdf",
  },

  social: {
    github: { label: "GitHub", href: "https://github.com/robertodevep", icon: "github" },
    linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/roberto-kadji-85310132a/", icon: "linkedin" },
  } satisfies Record<string, SocialLink>,
} as const;

/** Ancres de la page d'accueil, utilisées par le header et le menu mobile. */
export const navigation = [
  { id: "a-propos", label: "À propos" },
  { id: "competences", label: "Compétences" },
  { id: "parcours", label: "Parcours" },
  { id: "projets", label: "Projets" },
  { id: "bibliotheques", label: "Bibliothèques" },
  { id: "personnels", label: "Personnels" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navigation)[number]["id"] | "accueil";
