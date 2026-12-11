/**
 * Tests : src/data/skills.ts — groupes de compétences et alias.
 */
import { skillAliases, skillGroups } from "@/data/skills";
import { getProjectsUsingSkill } from "@/lib/projects";

const allSkills = skillGroups.flatMap((g) => g.skills);

describe("skillGroups", () => {
  it("contient les quatre branches de l'arbre, dans l'ordre", () => {
    expect(skillGroups.map((g) => g.id)).toEqual(["web", "mobile", "practices", "tools"]);
  });

  it("chaque groupe a un titre, une description et des compétences", () => {
    for (const group of skillGroups) {
      expect(group.title.trim()).not.toBe("");
      expect(group.description.trim()).not.toBe("");
      expect(group.skills.length).toBeGreaterThan(0);
    }
  });

  it("une compétence n'apparaît que dans un seul groupe", () => {
    expect(new Set(allSkills).size).toBe(allSkills.length);
  });

  it("les compétences mobiles principales sont prouvées par des projets", () => {
    for (const skill of ["React Native", "Expo"]) expect(getProjectsUsingSkill(skill).length).toBeGreaterThan(0);
  });
});

describe("skillAliases", () => {
  it("porte uniquement sur des compétences affichées", () => {
    for (const skill of Object.keys(skillAliases)) expect(allSkills).toContain(skill);
  });

  it("chaque alias est relié à au moins un projet réel", () => {
    for (const skill of Object.keys(skillAliases)) expect(getProjectsUsingSkill(skill).length).toBeGreaterThan(0);
  });
});
