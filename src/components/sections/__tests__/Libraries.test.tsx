/**
 * Tests : src/components/sections/Libraries.tsx — bibliothèques réutilisables.
 */
import { render, screen, within } from "@testing-library/react";
import { Libraries } from "@/components/sections/Libraries";
import { ecosystem, libraries } from "@/data/libraries";

describe("Libraries", () => {
  it("est la section #bibliotheques", () => {
    render(<Libraries />);
    expect(screen.getByRole("region", { name: /Écrire une fois/ })).toHaveAttribute("id", "bibliotheques");
  });

  it("affiche une fiche par bibliothèque, avec son lien de détail", () => {
    render(<Libraries />);
    for (const library of libraries) {
      const card = screen.getByRole("heading", { level: 3, name: library.name }).closest("article") as HTMLElement;
      expect(within(card).getByText(library.tagline)).toBeInTheDocument();
      expect(within(card).getByRole("link", { name: /Architecture et intégration détaillées/ })).toHaveAttribute(
        "href",
        `/projets/${library.slug}`,
      );
    }
  });

  it("liste au plus 4 fonctionnalités et 6 technologies par fiche", () => {
    render(<Libraries />);
    for (const library of libraries) {
      const card = screen.getByRole("heading", { level: 3, name: library.name }).closest("article") as HTMLElement;
      for (const feature of library.features.slice(0, 4)) expect(within(card).getByText(feature)).toBeInTheDocument();
      for (const feature of library.features.slice(4)) expect(within(card).queryByText(feature)).not.toBeInTheDocument();
    }
  });

  it("décrit l'écosystème en texte pour les lecteurs d'écran", () => {
    const { container } = render(<Libraries />);
    const srList = container.querySelector("ul.sr-only") as HTMLElement;
    expect(srList.querySelectorAll("li")).toHaveLength(ecosystem.links.length);
    expect(srList).toHaveTextContent(/intègre/);
  });

  it("active l'effet spotlight sur les fiches", () => {
    const { container } = render(<Libraries />);
    expect(container.querySelectorAll("article[data-spotlight]")).toHaveLength(libraries.length);
  });
});
