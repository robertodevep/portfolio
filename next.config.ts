/**
 * Rôle : configuration de Next.js (build, rendu, Turbopack).
 */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Build « autonome » utilisé par l'image Docker.
   * `next build` produit en plus un dossier `.next/standalone` qui contient
   * un petit serveur (`server.js`) et UNIQUEMENT les fichiers de node_modules
   * réellement utilisés. L'image finale n'a donc pas besoin de `bun install`.
   * Sans effet sur `bun run dev` ni sur un déploiement Vercel.
   */
  output: "standalone",

  /* Rendu : composants mis en cache + préchargement partiel des liens. */
  cacheComponents: true,
  partialPrefetching: true,

  /* Tailwind CSS 4 compilé directement par Turbopack. */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
