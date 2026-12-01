/**
 * Rôle : compétences techniques, regroupées par catégorie.
 *
 * Volontairement sans pourcentage ni niveau : la preuve d'une compétence,
 * ce sont les projets. La section affiche donc, pour chaque compétence,
 * les projets où elle est utilisée (calculé depuis les `stack` des projets).
 */
import type { SkillGroup } from "@/types";

export const skillGroups: SkillGroup[] = [
  {
    id: "web",
    title: "Frontend Web",
    description: "Interfaces web, de la maquette à l'intégration API.",
    skills: ["React", "Angular", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"],
  },
  {
    id: "mobile",
    title: "Frontend Mobile",
    description: "Applications iOS / Android avec un seul code.",
    skills: ["React Native", "Expo", "Expo Router", "Zustand", "NativeWind"],
  },
  {
    id: "practices",
    title: "Pratiques",
    description: "Ce qui rend un frontend fiable et maintenable.",
    skills: [
      "Intégration API REST",
      "Architecture de composants",
      "Bibliothèques réutilisables",
      "Tests fonctionnels",
      "Tests mobiles",
    ],
  },
  {
    id: "tools",
    title: "Outils & environnement",
    description: "Le quotidien d'une équipe produit.",
    skills: ["Git", "GitHub", "Jira", "Bun", "npm", "Android Studio", "VS Code", "Figma"],
  },
];

/**
 * Correspondance compétence → libellés de `stack` des projets,
 * pour retrouver où chaque compétence a été mise en œuvre.
 */
export const skillAliases: Record<string, string[]> = {
  React: ["React"],
  Angular: ["Angular"],
  TypeScript: ["TypeScript"],
  JavaScript: ["JavaScript"],
  "React Native": ["React Native"],
  Expo: ["Expo"],
  "Expo Router": ["Expo Router"],
  Zustand: ["Zustand"],
  NativeWind: ["NativeWind"],
  "Intégration API REST": ["API REST", "API REST GLPI", "Axios"],
  "Tests fonctionnels": ["Tests fonctionnels"],
  "Tests mobiles": ["Tests mobiles"],
  "Bibliothèques réutilisables": ["rnStepForm", "Canal Auto", "react-native-builder-bob"],
};
