/**
 * Tests : src/components/sections/About.tsx — section « À propos ».
 */
import { render, screen, within } from "@testing-library/react";
import { About } from "@/components/sections/About";

describe("About", () => {
  it("est la section #a-propos, nommée par son titre", () => {
    render(<About />);
    const section = screen.getByRole("region", { name: /Du besoin métier à l'écran/ });
    expect(section).toHaveAttribute("id", "a-propos");
  });

  it("affiche les repères factuels (entreprise, formation, ambition)", () => {
    const { container } = render(<About />);
    const facts = container.querySelector("dl") as HTMLElement;
    expect(within(facts).getByText("Afrikpay")).toBeInTheDocument();
    expect(within(facts).getByText("Depuis février 2025")).toBeInTheDocument();
    expect(within(facts).getByText("Master 2 en cours")).toBeInTheDocument();
    expect(within(facts).getByText(/CTO/)).toBeInTheDocument();
  });

  it("présente le parcours et les bibliothèques réalisées", () => {
    render(<About />);
    expect(screen.getByText(/développeur Frontend chez Afrikpay/)).toBeInTheDocument();
    expect(screen.getByText("Canal Auto")).toBeInTheDocument();
    expect(screen.getByText("rnStepForm")).toBeInTheDocument();
  });

  it("liste les trois principes de travail, avec un titre chacun", () => {
    render(<About />);
    const titles = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(["Réutiliser avant de réécrire", "Du besoin jusqu'à l'API", "La qualité se vérifie"]);
  });

  it("active l'effet spotlight sur les cartes de principes", () => {
    const { container } = render(<About />);
    expect(container.querySelector("[data-spotlight-group]")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-spotlight]")).toHaveLength(3);
  });

  it("n'affiche aucune statistique inventée (pas de pourcentage)", () => {
    const { container } = render(<About />);
    expect(container.textContent).not.toMatch(/\d+\s?%/);
  });
});
