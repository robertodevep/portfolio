/**
 * Rôle : plan du site pour les moteurs de recherche (/sitemap.xml).
 */
import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getAllProjects } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    ...getAllProjects().map((project) => ({
      url: `${site.url}/projets/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: project.kind === "personal" ? 0.5 : 0.8,
    })),
  ];
}
