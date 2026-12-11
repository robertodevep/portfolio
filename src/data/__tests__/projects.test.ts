/**
 * Tests : src/data/projects.ts — projets professionnels.
 */
import { professionalProjects } from "@/data/projects";
import { describeProjectList } from "@/test/project-checks";

describeProjectList("professionalProjects", professionalProjects, "professional");

describe("professionalProjects — spécificités", () => {
  it("chaque projet professionnel indique son organisation", () => {
    for (const project of professionalProjects) expect(project.organization?.trim()).toBeTruthy();
  });

  it("au moins un projet est mis en avant dans la galerie", () => {
    expect(professionalProjects.some((p) => p.featured)).toBe(true);
  });
});
