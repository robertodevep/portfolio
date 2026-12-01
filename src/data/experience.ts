/**
 * Rôle : parcours professionnel et formation (section « Parcours »).
 *
 * Sources : CV (entreprises, intitulés, dates) et historique Git (périodes
 * des missions). Une période absente (`undefined`) s'affiche « à compléter ».
 */
import type { Education, Experience } from "@/types";

export const experiences: Experience[] = [
  {
    id: "afrikpay",
    organization: "Afrikpay",
    location: "Douala, Cameroun",
    title: "Développeur Frontend — React Native",
    period: "Février 2025 — aujourd'hui",
    description:
      "Développement d'applications mobiles et web de paiement et de collecte, conception de bibliothèques partagées entre applications et contribution à l'assurance qualité.",
    missions: [
      { projectSlug: "afrikcash", label: "AfrikCash — application de caisse", track: "frontend", period: "2026" },
      { projectSlug: "canal-plus-oss-web", label: "Canal+ × OSS Web — reconduction (Angular)", track: "frontend", period: "2026" },
      { projectSlug: "afrikeuro", label: "AfrikEuro — catalogue de services", track: "frontend", period: "2026" },
      { projectSlug: "afrikoss", label: "AfrikOss — plateforme agents", track: "frontend" },
      { projectSlug: "nofia", label: "Nofia — application de collecte", track: "frontend" },
      { projectSlug: "glpi-support-mobile", label: "GLPI — application mobile de tickets", track: "frontend", period: "2025" },
      { projectSlug: "canal-auto-mobile", label: "Canal Auto Mobile — bibliothèque", track: "library", period: "2025 — 2026" },
      { projectSlug: "rn-step-form", label: "rnStepForm — bibliothèque de formulaires", track: "library", period: "2026" },
      { projectSlug: "tradex-qa", label: "Tradex — tests et qualité", track: "qa", period: "2025" },
    ],
  },
  {
    id: "devia",
    organization: "Devia Technology",
    location: "Douala, Cameroun",
    title: "Développeur PHP",
    period: "Juillet — août 2023",
    description:
      "Conception et développement d'une application de gestion de stock pour un dépôt de boissons : entrées, sorties, fournisseurs, produits.",
    missions: [{ projectSlug: "gestion-stock", label: "Gestion de stock — PHP / MySQL", track: "fullstack", period: "2023" }],
  },
];

export const education: Education[] = [
  { id: "m2", degree: "Master 2", period: "En cours", current: true },
  {
    id: "licence",
    degree: "Licence professionnelle",
    school: "Institut Universitaire des Grandes Écoles des Tropiques (IUGET)",
    period: "2024 — 2025",
  },
  {
    id: "bts",
    degree: "Brevet de Technicien Supérieur (BTS)",
    school: "Institut Universitaire des Grandes Écoles des Tropiques (IUGET)",
    period: "2023 — 2024",
  },
];

/** Libellés et couleurs des trois natures de mission. */
export const tracks = {
  frontend: { label: "Développement frontend", short: "Frontend" },
  library: { label: "Conception de bibliothèques", short: "Bibliothèques" },
  qa: { label: "Assurance qualité", short: "QA" },
  fullstack: { label: "Développement full-stack", short: "Full-stack" },
} as const;
