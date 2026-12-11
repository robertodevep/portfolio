/**
 * Tests : src/components/sections/PersonalProjects.tsx — index des projets personnels.
 */
import { render, screen, within } from "@testing-library/react";
import { PersonalProjects } from "@/components/sections/PersonalProjects";
import { personalProjects } from "@/data/personal-projects";
import { site } from "@/data/site";

describe("PersonalProjects", () => {
  it("est la section #personnels", () => {
    render(<PersonalProjects />);
    expect(screen.getByRole("region", { name: /Le laboratoire/ })).toHaveAttribute("id", "personnels");
  });

  it("liste tous les projets personnels, numérotés dans l'ordre", () => {
    render(<PersonalProjects />);
    const items = screen.getAllByRole("article");
    expect(items).toHaveLength(personalProjects.length);
    personalProjects.forEach((project, i) => {
      expect(within(items[i]).getByRole("heading", { level: 3, name: project.name })).toBeInTheDocument();
      expect(within(items[i]).getByText(String(i + 1).padStart(2, "0"))).toBeInTheDocument();
    });
  });

  it("chaque projet a un lien vers sa fiche", () => {
    render(<PersonalProjects />);
    for (const project of personalProjects) {
      const links = screen.getAllByRole("link").filter((a) => a.getAttribute("href") === `/projets/${project.slug}`);
      expect(links.length).toBeGreaterThanOrEqual(2); // titre + bouton « Fiche »
    }
  });

  it("affiche le lien GitHub seulement pour les dépôts déclarés", () => {
    render(<PersonalProjects />);
    for (const project of personalProjects) {
      const repo = project.links?.find((l) => l.kind === "github");
      const link = screen.queryByRole("link", { name: `Code source de ${project.name} sur GitHub` });
      if (repo) {
        expect(link).toHaveAttribute("href", repo.href);
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
      } else {
        expect(link).not.toBeInTheDocument();
      }
    }
  });

  it("limite la stack affichée à 5 technologies", () => {
    render(<PersonalProjects />);
    const items = screen.getAllByRole("article");
    personalProjects.forEach((project, i) => {
      for (const tech of project.stack.slice(5)) {
        if (!project.stack.slice(0, 5).includes(tech)) expect(within(items[i]).queryByText(tech)).not.toBeInTheDocument();
      }
    });
  });

  it("renvoie vers tous les dépôts GitHub", () => {
    render(<PersonalProjects />);
    if (site.social.github.href) {
      expect(screen.getByRole("link", { name: /Tous mes dépôts sur GitHub/ })).toHaveAttribute("href", site.social.github.href);
    }
  });
});
