/**
 * Rôle : source unique des BIBLIOTHÈQUES réutilisables.
 *
 * Les bibliothèques ont leur propre section et leur propre schéma
 * d'intégrations (`integrations`). Le schéma d'écosystème de la page
 * d'accueil est dérivé de `ecosystem` ci-dessous.
 */
import type { Project } from "@/types";

export interface EcosystemNode {
  id: string;
  label: string;
  /** Fiche liée (/projets/<slug>), si elle existe. */
  slug?: string;
}

export interface Ecosystem {
  layers: Array<{ id: string; label: string; nodes: EcosystemNode[] }>;
  links: Array<{ from: string; to: string }>;
}

export const libraries: Project[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "canal-auto-mobile",
    kind: "library",
    name: "Canal Auto Mobile",
    tagline: "Bibliothèque React Native du parcours d'abonnement Canal+",
    summary:
      "Un module métier complet — reconduction, changement de formule, options, réactivation — packagé une fois et intégré dans plusieurs applications.",
    categories: ["library", "mobile"],
    role: "Développeur Mobile — maquettes, implémentation initiale et évolutions",
    organization: "Afrikpay",
    period: "Décembre 2025 – janvier 2026, puis évolutions",
    context:
      "Plusieurs applications du groupe devaient proposer le paiement et la gestion des abonnements Canal+. Développer ce parcours dans chaque application aurait multiplié le code et les corrections.",
    objective:
      "Centraliser toutes les fonctionnalités Canal Auto dans une bibliothèque installable, que chaque application intègre avec son propre client HTTP.",
    problem:
      "La bibliothèque devait embarquer navigation, écrans et appels API tout en restant agnostique de l'application hôte : authentification, environnement et thème différents selon l'intégration.",
    features: [
      "Accueil du module : menu des actions Canal+",
      "Reconduction de l'abonnement actuel, avec récapitulatif et paiement",
      "Changement de formule et choix de la durée",
      "Achat d'options et récapitulatif",
      "Réactivation et montée en gamme (upgrade)",
      "Gestion des numéros d'abonnés favoris (ajout, suppression)",
      "Dialogues de succès et de confirmation",
    ],
    stack: [
      "React Native",
      "TypeScript",
      "React Navigation",
      "Redux Toolkit",
      "React Hook Form",
      "rnStepForm",
      "Jest",
      "Testing Library",
      "react-native-builder-bob",
    ],
    contributions: [
      "Conception du prototype et des maquettes Figma du parcours",
      "Implémentation initiale de la bibliothèque : écrans, composants, navigation",
      "Couche API séparée (authentification, formules, options) avec mappers et types dédiés",
      "Bascule des appels vers l'API partenaire et séparation de l'appel des formules",
      "Typage strict de la navigation (RootStackParamList)",
      "Tests de composants avec Jest",
      "Gestion des peerDependencies / devDependencies et publication sur registre privé",
    ],
    challenges: [
      {
        title: "Rester indépendante de l'application hôte",
        detail:
          "Le client HTTP est injecté par l'application via un provider : la bibliothèque ne connaît ni l'URL ni le mode d'authentification de son hôte.",
      },
      {
        title: "Éviter les doublons de dépendances",
        detail:
          "React, React Native, la navigation et rnStepForm sont déclarés en peerDependencies : l'application hôte fournit une seule version de chacun.",
      },
      {
        title: "Tester une bibliothèque avant de la publier",
        detail:
          "Application d'exemple intégrée et publication sur un registre npm privé (Verdaccio) pour valider l'intégration dans les applications réelles.",
      },
    ],
    results: [
      "Un seul code pour le parcours Canal+, intégré dans AfrikPay et AfrikOss",
      "Les corrections et évolutions profitent immédiatement à toutes les applications",
    ],
    learnings: [
      "Concevoir une API publique de composant",
      "Cycle de vie d'un package : build, version, publication, intégration",
    ],
    integrations: [
      { app: "AfrikPay", note: "Application client — installée comme dépendance", verification: "verified" },
      { app: "AfrikOss", note: "Application mobile agents — installée comme dépendance", verification: "verified" },
    ],
    visual: { variant: "package", accent: "#7c8cff", screens: ["Reconduire", "Formules", "Options"] },
    verification: "verified",
    featured: true,
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "rn-step-form",
    kind: "library",
    name: "rnStepForm",
    tagline: "Formulaires multi-étapes déclaratifs pour React Native",
    summary:
      "Décrire un formulaire en données, obtenir navigation, validation et progression. Principal contributeur de la v2, le socle commun des parcours de saisie de plusieurs applications.",
    categories: ["library", "mobile"],
    role: "Développeur Mobile — principal contributeur de la v2 (32 commits)",
    organization: "Afrikpay",
    period: "Avril – septembre 2026",
    context:
      "Inscription, souscription, KYC, paiement : les formulaires à étapes sont partout dans les applications mobiles du groupe. rnStepForm est la bibliothèque interne qui les mutualise ; j'en ai porté l'essentiel des évolutions de la v2.",
    objective:
      "Supprimer la logique de navigation, de validation et d'état recodée dans chaque formulaire : il suffit de décrire les étapes et les champs.",
    problem:
      "Les applications avaient besoin de formulaires plus riches (champs conditionnels, étapes optionnelles, fichiers, messages d'aide) sans perdre la simplicité d'une configuration déclarative.",
    features: [
      "Construction d'un formulaire à partir d'un tableau d'étapes (StepFormBuilder)",
      "Affichage conditionnel des champs selon les valeurs saisies",
      "Champs : texte, nombre, téléphone, date, sélection (bottom sheet), radio, switch, fichier",
      "Étapes optionnelles et barre de progression compacte",
      "Types de fichiers acceptés configurables",
      "Messages d'aide (helperText) et validation au blur",
      "Validation par étape via React Hook Form",
    ],
    stack: ["React Native", "TypeScript", "React Hook Form", "NativeWind", "Jest", "Yarn workspaces"],
    contributions: [
      "Migration des champs radio et switch vers la v2",
      "Gestion de l'affichage conditionnel des champs",
      "Étapes optionnelles, styles des titres d'étape et réduction de la barre de progression",
      "Correction du positionnement des boutons et notification des boutons lors d'un changement de type custom",
      "Types de fichiers dynamiques et icône de réinitialisation dans la bottom sheet",
      "Correction de la validation des étapes, ajout du onBlur et du helperText",
      "Refactorisation : suppression du header et de la centralisation des étapes",
      "Guide d'installation et guide d'utilisation de la bibliothèque",
      "Intégration comme peerDependency dans Canal Auto et Assurance",
    ],
    challenges: [
      {
        title: "Rester déclaratif avec des formulaires complexes",
        detail:
          "Les conditions d'affichage et les étapes optionnelles se décrivent dans la configuration, sans code spécifique dans l'application hôte.",
      },
      {
        title: "Une seule version partagée",
        detail:
          "Déclarée en peerDependency dans les modules (Canal Auto, Assurance), la bibliothèque est fournie une seule fois par l'application hôte.",
      },
    ],
    results: [
      "Formulaires à étapes homogènes dans plusieurs applications",
      "Maintenance centralisée : une correction profite à tous les parcours",
      "Bibliothèque documentée pour les autres développeurs",
    ],
    learnings: ["Faire évoluer une API déclarative sans casser les intégrations", "Documenter une bibliothèque pour une équipe"],
    integrations: [
      { app: "AfrikEuro", note: "Dépendance directe de l'application", verification: "verified" },
      { app: "Canal Auto", note: "peerDependency du module", verification: "verified" },
      { app: "Assurance", note: "Module d'assurance (peerDependency)", verification: "partial" },
      { app: "Nofia", note: "Parcours de saisie de collecte", verification: "declared" },
      { app: "AfrikOss", note: "Dépendance directe de l'application mobile", verification: "verified" },
    ],
    visual: { variant: "package", accent: "#3ee6b0", screens: ["Étape 1", "Étape 2", "Validation"] },
    verification: "verified",
    featured: true,
  },
];

/**
 * Écosystème en couches : bibliothèque socle → modules métier → applications.
 * Chaque lien `from → to` signifie « `to` dépend de `from` ».
 */
export const ecosystem: Ecosystem = {
  layers: [
    { id: "foundation", label: "Socle", nodes: [{ id: "rn-step-form", label: "rnStepForm", slug: "rn-step-form" }] },
    {
      id: "modules",
      label: "Modules métier",
      nodes: [
        { id: "canal-auto", label: "Canal Auto", slug: "canal-auto-mobile" },
        { id: "assurance", label: "Assurance" },
      ],
    },
    {
      id: "apps",
      label: "Applications",
      nodes: [
        { id: "afrikpay", label: "AfrikPay" },
        { id: "afrikoss", label: "AfrikOss", slug: "afrikoss" },
        { id: "afrikeuro", label: "AfrikEuro", slug: "afrikeuro" },
        { id: "nofia", label: "Nofia", slug: "nofia" },
      ],
    },
  ],
  links: [
    { from: "rn-step-form", to: "canal-auto" },
    { from: "rn-step-form", to: "assurance" },
    { from: "rn-step-form", to: "afrikeuro" },
    { from: "rn-step-form", to: "nofia" },
    { from: "rn-step-form", to: "afrikoss" },
    { from: "canal-auto", to: "afrikpay" },
    { from: "canal-auto", to: "afrikoss" },
    { from: "assurance", to: "afrikpay" },
  ],
};
