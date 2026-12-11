/**
 * Tests : src/data/personal-projects.ts — projets personnels et académiques.
 */
import { personalProjects } from "@/data/personal-projects";
import { describeProjectList } from "@/test/project-checks";

describeProjectList("personalProjects", personalProjects, "personal");

describe("personalProjects — spécificités", () => {
  it("les liens GitHub pointent vers github.com", () => {
    for (const project of personalProjects) {
      for (const link of project.links ?? []) {
        if (link.kind === "github") expect(link.href).toMatch(/^https:\/\/github\.com\//);
      }
    }
  });

  it("au moins un projet publie son code sur GitHub", () => {
    expect(personalProjects.some((p) => p.links?.some((l) => l.kind === "github"))).toBe(true);
  });
});
