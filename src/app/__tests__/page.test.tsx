/**
 * Tests : src/app/page.tsx — page d'accueil (assemblage des sections).
 */
import { render, screen } from "@testing-library/react";
import { navigation } from "@/data/site";

const mockGetCvHref = jest.fn<string | null, []>(() => null);
jest.mock("@/lib/cv", () => ({ getCvHref: () => mockGetCvHref() }));

import HomePage from "@/app/page";

describe("HomePage", () => {
  it("contient toutes les sections de la navigation, dans l'ordre", () => {
    const { container } = render(<HomePage />);
    const ids = [...container.querySelectorAll("section[id]")].map((s) => s.id);
    const expected = ["accueil", ...navigation.map((n) => n.id)];
    expect(ids).toEqual(expected);
  });

  it("a un seul titre de niveau 1", () => {
    render(<HomePage />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("affiche le bandeau des technologies sous le Hero", () => {
    render(<HomePage />);
    expect(screen.getByRole("region", { name: "Technologies principales" })).toBeInTheDocument();
  });

  it("transmet le lien du CV au Hero quand il existe", () => {
    mockGetCvHref.mockReturnValue("/cv/CV-Roberto-Frontend.pdf");
    render(<HomePage />);
    expect(screen.getByRole("link", { name: /Télécharger mon CV/ })).toHaveAttribute("href", "/cv/CV-Roberto-Frontend.pdf");
  });

  it("n'affiche pas de bouton CV sans fichier", () => {
    mockGetCvHref.mockReturnValue(null);
    render(<HomePage />);
    expect(screen.queryByRole("link", { name: /Télécharger mon CV/ })).not.toBeInTheDocument();
  });

  it("chaque section est nommée par un titre (aria-labelledby valide)", () => {
    const { container } = render(<HomePage />);
    for (const section of container.querySelectorAll("section[aria-labelledby]")) {
      const id = section.getAttribute("aria-labelledby") as string;
      expect(container.querySelector(`#${CSS.escape(id)}`)).toBeInTheDocument();
    }
  });
});
