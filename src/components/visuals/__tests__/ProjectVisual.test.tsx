/**
 * Tests : src/components/visuals/ProjectVisual.tsx — illustration générée.
 */
import { render, screen } from "@testing-library/react";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";
import type { VisualVariant } from "@/types";

const variants: VisualVariant[] = ["phone", "browser", "package", "checklist", "desktop"];
const screens = ["Connexion", "Tableau de bord", "Paiement"];

describe("ProjectVisual", () => {
  it.each(variants)("variante %s : image accessible décrivant les écrans", (variant) => {
    render(<ProjectVisual visual={{ variant, accent: "#ff7a45", screens }} name="Démo" />);
    expect(screen.getByRole("img", { name: "Illustration de Démo : Connexion, Tableau de bord, Paiement" })).toBeInTheDocument();
  });

  it.each(variants)("variante %s : se rend sans erreur avec un seul écran", (variant) => {
    expect(() => render(<ProjectVisual visual={{ variant, accent: "#ff7a45", screens: ["Accueil"] }} name="Solo" />)).not.toThrow();
  });

  it("transmet la couleur d'accent du projet via la variable --pa", () => {
    render(<ProjectVisual visual={{ variant: "browser", accent: "#38bdf8", screens }} name="Démo" />);
    expect(screen.getByRole("img").style.getPropertyValue("--pa")).toBe("#38bdf8");
  });

  it("accepte une classe supplémentaire", () => {
    render(<ProjectVisual visual={{ variant: "phone", accent: "#000000", screens }} name="Démo" className="rounded-xl" />);
    expect(screen.getByRole("img")).toHaveClass("rounded-xl");
  });

  it("la variante package affiche le nom de la bibliothèque", () => {
    const { container } = render(<ProjectVisual visual={{ variant: "package", accent: "#000000", screens }} name="rnStepForm" />);
    expect(container.textContent).toContain("rnStepForm");
  });

  it("la version compacte reste rendue", () => {
    render(<ProjectVisual visual={{ variant: "phone", accent: "#000000", screens }} name="Démo" compact />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
