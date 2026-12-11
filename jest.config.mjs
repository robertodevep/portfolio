/**
 * Rôle : configuration de Jest (tests unitaires et de composants).
 *
 * `next/jest` branche le compilateur de Next.js (SWC) pour transformer
 * TypeScript / JSX, simule les feuilles de style, les images et
 * `next/font`, et charge les fichiers .env.
 *
 *   bun run test            → lance tous les tests
 *   bun run test:watch      → relance les tests à chaque modification
 *   bun run test:coverage   → rapport de couverture (dossier /coverage)
 */
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const config = {
  // Navigateur simulé par défaut ; la route API utilise `@jest-environment node`.
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}"],
  moduleNameMapper: {
    // Alias d'import du projet (tsconfig.json → paths).
    "^@/(.*)$": "<rootDir>/src/$1",
    // `server-only` lève une erreur hors d'un composant serveur : neutralisé en test.
    "^server-only$": "<rootDir>/src/test/empty-module.ts",
  },
  clearMocks: true,
  restoreMocks: true,
  coverageProvider: "v8",
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/__tests__/**",
    "!src/test/**",
    "!src/types/**",
    "!src/**/*.d.ts",
  ],
};

export default createJestConfig(config);
