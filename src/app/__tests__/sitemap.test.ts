/**
 * Tests : src/app/sitemap.ts — plan du site (/sitemap.xml).
 * @jest-environment node
 */
import sitemap from "@/app/sitemap";
import { site } from "@/data/site";
import { getAllProjects } from "@/lib/projects";

describe("sitemap", () => {
  const entries = sitemap();

  it("commence par l'accueil, en priorité maximale", () => {
    expect(entries[0]).toEqual({ url: site.url, changeFrequency: "monthly", priority: 1 });
  });

  it("contient une entrée par fiche projet", () => {
    const projects = getAllProjects();
    expect(entries).toHaveLength(projects.length + 1);
    for (const project of projects) {
      expect(entries.some((e) => e.url === `${site.url}/projets/${project.slug}`)).toBe(true);
    }
  });

  it("donne une priorité plus faible aux projets personnels", () => {
    for (const project of getAllProjects()) {
      const entry = entries.find((e) => e.url.endsWith(`/projets/${project.slug}`));
      expect(entry?.priority).toBe(project.kind === "personal" ? 0.5 : 0.8);
    }
  });

  it("n'a aucune URL en double", () => {
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
  });
});
