/**
 * Tests : src/components/layout/Footer.tsx — pied de page.
 */
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/layout/Footer";
import { site } from "@/data/site";

describe("Footer", () => {
  it("est le pied de page du site (contentinfo)", () => {
    render(<Footer />);
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("présente le titre et la ville", () => {
    render(<Footer />);
    expect(screen.getByText(new RegExp(`Basé à ${site.location}`))).toBeInTheDocument();
  });

  it("affiche les liens sociaux configurés dans un nouvel onglet sécurisé", () => {
    render(<Footer />);
    for (const social of [site.social.github, site.social.linkedin]) {
      if (!social.href) continue;
      const link = screen.getByRole("link", { name: social.label });
      expect(link).toHaveAttribute("href", social.href);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("propose un retour en haut de page", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Haut de page" })).toHaveAttribute("href", "#contenu");
  });

  it("affiche la grande signature décorative, masquée aux lecteurs d'écran", () => {
    render(<Footer />);
    const signatures = screen.getAllByText(site.name);
    const decorative = signatures.find((el) => el.getAttribute("aria-hidden") === "true");
    expect(decorative).toBeDefined();
  });

  it("précise que les illustrations ne contiennent aucune donnée client", () => {
    render(<Footer />);
    expect(screen.getByText(/aucune donnée client n'est exposée/)).toBeInTheDocument();
  });
});
