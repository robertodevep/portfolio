/**
 * Tests : src/components/ui/SectionHeading.tsx — en-tête de section.
 */
import { render, screen } from "@testing-library/react";
import { SectionHeading } from "@/components/ui/SectionHeading";

describe("SectionHeading", () => {
  it("affiche le numéro, le libellé et un titre de niveau 2", () => {
    render(<SectionHeading index="04" eyebrow="Projets" title="Des produits réels" />);
    expect(screen.getByText("04")).toBeInTheDocument();
    expect(screen.getByText("Projets")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Des produits réels" })).toBeInTheDocument();
  });

  it("pose l'identifiant sur le titre (pour aria-labelledby)", () => {
    render(<SectionHeading id="projects-title" index="04" eyebrow="Projets" title="Titre" />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "projects-title");
  });

  it("garde un nom accessible complet avec un mot mis en valeur", () => {
    render(
      <SectionHeading
        index="01"
        eyebrow="À propos"
        title={
          <>
            Du besoin métier à l&apos;écran, <span className="serif-em">sans raccourci.</span>
          </>
        }
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: /Du besoin métier à l'écran, sans raccourci\./ })).toBeInTheDocument();
  });

  it("affiche l'introduction seulement si elle est fournie", () => {
    const { rerender } = render(<SectionHeading index="02" eyebrow="Compétences" title="Titre" />);
    expect(screen.queryByText("Une introduction")).not.toBeInTheDocument();

    rerender(<SectionHeading index="02" eyebrow="Compétences" title="Titre" intro="Une introduction" />);
    expect(screen.getByText("Une introduction")).toBeInTheDocument();
  });
});
