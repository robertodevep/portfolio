/**
 * Rôle : contrôles communs aux fichiers de données de projets
 * (projects.ts, libraries.ts, personal-projects.ts).
 */
import { getAllProjects } from "@/lib/projects";
import type { Project, ProjectKind } from "@/types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function describeProjectList(label: string, list: Project[], kind: ProjectKind) {
  describe(`${label} — structure commune`, () => {
    it("n'est pas vide", () => {
      expect(list.length).toBeGreaterThan(0);
    });

    it(`ne contient que des projets de type « ${kind} »`, () => {
      for (const project of list) expect(project.kind).toBe(kind);
    });

    it("a des slugs au format URL, uniques dans tout le site", () => {
      const allSlugs = getAllProjects().map((p) => p.slug);
      for (const project of list) {
        expect(project.slug).toMatch(SLUG);
        expect(allSlugs.filter((slug) => slug === project.slug)).toHaveLength(1);
      }
    });

    it.each(list.map((p) => [p.slug, p] as const))("%s a ses champs obligatoires remplis", (_slug, project) => {
      for (const field of ["name", "tagline", "summary", "role", "context", "objective", "problem"] as const) {
        expect(project[field].trim()).not.toBe("");
      }
      expect(project.categories.length).toBeGreaterThan(0);
      expect(project.stack.length).toBeGreaterThan(0);
      expect(new Set(project.stack).size).toBe(project.stack.length);
      expect(project.visual.screens.length).toBeGreaterThan(0);
      expect(project.visual.accent).toMatch(/^#[0-9a-f]{3,8}$/i);
      expect(["verified", "partial", "declared"]).toContain(project.verification);
    });

    it("n'a que des liens externes en https", () => {
      for (const project of list) {
        for (const link of project.links ?? []) expect(link.href).toMatch(/^https:\/\//);
      }
    });

    it("décrit chaque capture d'écran (texte alternatif, dimensions)", () => {
      for (const project of list) {
        for (const image of project.images ?? []) {
          expect(image.alt.trim()).not.toBe("");
          expect(image.width).toBeGreaterThan(0);
          expect(image.height).toBeGreaterThan(0);
        }
      }
    });
  });
}
