/**
 * Tests : src/components/sections/Skills.tsx — section Compétences
 * (prépare les données de l'arbre côté serveur).
 */
import { render, screen } from "@testing-library/react";
import { Skills } from "@/components/sections/Skills";
import { skillGroups } from "@/data/skills";
import { getProjectsUsingSkill } from "@/lib/projects";

describe("Skills", () => {
  it("est la section #competences, nommée par son titre", () => {
    render(<Skills />);
    expect(screen.getByRole("region", { name: /Une boîte à outils/ })).toHaveAttribute("id", "competences");
  });

  it("affiche chaque groupe de compétences (version bureau et mobile)", () => {
    render(<Skills />);
    for (const group of skillGroups) {
      expect(screen.getAllByRole("heading", { level: 3, name: group.title }).length).toBeGreaterThanOrEqual(1);
    }
  });

  it("affiche chaque compétence", () => {
    render(<Skills />);
    for (const skill of skillGroups.flatMap((g) => g.skills)) {
      expect(screen.getAllByText(skill).length).toBeGreaterThan(0);
    }
  });

  it("indique dans quels projets une compétence est utilisée", () => {
    render(<Skills />);
    const projects = getProjectsUsingSkill("React Native");
    const chip = screen.getAllByText("React Native")[0].closest("li") as HTMLElement;
    expect(chip).toHaveAttribute("title", `Utilisé dans : ${projects.map((p) => p.name).join(", ")}`);
    expect(chip).toHaveTextContent(String(projects.length));
  });

  it("affiche les fondations (racines de l'arbre)", () => {
    render(<Skills />);
    expect(screen.getAllByText("HTML5 · CSS3 · JavaScript · TypeScript").length).toBeGreaterThan(0);
  });
});
