/**
 * Tests : src/data/experience.ts — expériences, missions et formation.
 */
import { education, experiences, tracks } from "@/data/experience";
import { getProjectBySlug } from "@/lib/projects";

describe("experiences", () => {
  it("ont des identifiants uniques et des champs remplis", () => {
    expect(new Set(experiences.map((e) => e.id)).size).toBe(experiences.length);
    for (const experience of experiences) {
      for (const field of ["organization", "location", "title", "period", "description"] as const) {
        expect(experience[field].trim()).not.toBe("");
      }
      expect(experience.missions.length).toBeGreaterThan(0);
    }
  });

  it("chaque mission pointe vers une fiche projet existante", () => {
    for (const mission of experiences.flatMap((e) => e.missions)) {
      expect(getProjectBySlug(mission.projectSlug)).toBeDefined();
    }
  });

  it("chaque mission a une nature connue et un libellé", () => {
    for (const mission of experiences.flatMap((e) => e.missions)) {
      expect(Object.keys(tracks)).toContain(mission.track);
      expect(mission.label.trim()).not.toBe("");
    }
  });

  it("une fiche projet n'est rattachée qu'à une seule mission", () => {
    const slugs = experiences.flatMap((e) => e.missions.map((m) => m.projectSlug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("education", () => {
  it("a des identifiants uniques et des diplômes renseignés", () => {
    expect(new Set(education.map((e) => e.id)).size).toBe(education.length);
    for (const item of education) {
      expect(item.degree.trim()).not.toBe("");
      expect(item.period.trim()).not.toBe("");
    }
  });

  it("compte au plus une formation en cours", () => {
    expect(education.filter((e) => e.current).length).toBeLessThanOrEqual(1);
  });
});

describe("tracks", () => {
  it("a un libellé long et court pour chaque nature", () => {
    for (const track of Object.values(tracks)) {
      expect(track.label.trim()).not.toBe("");
      expect(track.short.trim()).not.toBe("");
    }
  });
});
