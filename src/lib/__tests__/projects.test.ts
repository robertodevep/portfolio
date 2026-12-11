/**
 * Tests : src/lib/projects.ts — couche d'accès aux projets.
 */
import { libraries } from "@/data/libraries";
import { personalProjects } from "@/data/personal-projects";
import { professionalProjects } from "@/data/projects";
import {
  categoryLabels,
  getAdjacentProjects,
  getAllProjects,
  getProjectBySlug,
  getProjectsUsingSkill,
  getShowcaseProjects,
  projectFilters,
  verificationLabels,
} from "@/lib/projects";

describe("getAllProjects", () => {
  it("regroupe projets professionnels, bibliothèques et projets personnels, dans cet ordre", () => {
    expect(getAllProjects()).toEqual([...professionalProjects, ...libraries, ...personalProjects]);
  });
});

describe("getShowcaseProjects", () => {
  it("contient les projets professionnels et les bibliothèques, sans projet personnel", () => {
    const showcase = getShowcaseProjects();
    expect(showcase).toHaveLength(professionalProjects.length + libraries.length);
    expect(showcase.some((project) => project.kind === "personal")).toBe(false);
  });
});

describe("getProjectBySlug", () => {
  it("retrouve chaque projet par son slug", () => {
    for (const project of getAllProjects()) {
      expect(getProjectBySlug(project.slug)).toBe(project);
    }
  });

  it("retourne undefined pour un slug inconnu", () => {
    expect(getProjectBySlug("projet-inexistant")).toBeUndefined();
  });
});

describe("getAdjacentProjects", () => {
  it("retourne un objet vide pour un slug inconnu", () => {
    expect(getAdjacentProjects("projet-inexistant")).toEqual({});
  });

  it("navigue dans la galerie professionnelle, en boucle", () => {
    const pool = getShowcaseProjects();
    const first = pool[0];
    const last = pool[pool.length - 1];

    expect(getAdjacentProjects(first.slug)).toEqual({ previous: last, next: pool[1] });
    expect(getAdjacentProjects(last.slug)).toEqual({ previous: pool[pool.length - 2], next: first });
  });

  it("navigue uniquement parmi les projets personnels pour un projet personnel", () => {
    const first = personalProjects[0];
    const { previous, next } = getAdjacentProjects(first.slug);
    expect(previous?.kind).toBe("personal");
    expect(next?.kind).toBe("personal");
    expect(previous).toBe(personalProjects[personalProjects.length - 1]);
    expect(next).toBe(personalProjects[1]);
  });

  it("ne renvoie jamais le projet courant comme voisin (galeries de plus d'un projet)", () => {
    for (const project of getAllProjects()) {
      const { previous, next } = getAdjacentProjects(project.slug);
      expect(previous?.slug).not.toBe(project.slug);
      expect(next?.slug).not.toBe(project.slug);
    }
  });
});

describe("getProjectsUsingSkill", () => {
  it("trouve les projets dont la stack contient la compétence", () => {
    const projects = getProjectsUsingSkill("React Native");
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) expect(project.stack).toContain("React Native");
  });

  it("utilise les alias : « Intégration API REST » couvre API REST, API REST GLPI et Axios", () => {
    const projects = getProjectsUsingSkill("Intégration API REST");
    expect(projects.length).toBeGreaterThan(0);
    for (const project of projects) {
      expect(project.stack.some((tech) => ["API REST", "API REST GLPI", "Axios"].includes(tech))).toBe(true);
    }
  });

  it("n'accepte pas de correspondance partielle (« React » ne trouve pas « React Native » seul)", () => {
    for (const project of getProjectsUsingSkill("React")) {
      expect(project.stack).toContain("React");
    }
  });

  it("retourne une liste vide pour une compétence absente des projets", () => {
    expect(getProjectsUsingSkill("COBOL")).toEqual([]);
  });
});

describe("libellés", () => {
  it("les filtres commencent par « Tous » et ont des identifiants uniques", () => {
    expect(projectFilters[0]).toEqual({ id: "all", label: "Tous" });
    const ids = projectFilters.map((filter) => filter.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("chaque filtre (hors « Tous ») a un libellé de catégorie", () => {
    for (const filter of projectFilters) {
      if (filter.id !== "all") expect(categoryLabels[filter.id]).toBeTruthy();
    }
  });

  it("chaque niveau de vérification a un libellé et une description", () => {
    for (const value of ["verified", "partial", "declared"] as const) {
      expect(verificationLabels[value].label).toBeTruthy();
      expect(verificationLabels[value].description).toBeTruthy();
    }
  });
});
