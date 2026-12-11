/**
 * Tests : src/components/ui/Marquee.tsx — bandeau défilant infini.
 */
import { render, screen, within } from "@testing-library/react";
import { Marquee } from "@/components/ui/Marquee";

const items = ["React", "Angular", "TypeScript"] as const;

describe("Marquee", () => {
  it("expose une région nommée", () => {
    render(<Marquee items={items} label="Technologies principales" />);
    expect(screen.getByRole("region", { name: "Technologies principales" })).toBeInTheDocument();
  });

  it("duplique le contenu pour une boucle sans couture", () => {
    render(<Marquee items={items} label="Techs" />);
    for (const item of items) expect(screen.getAllByText(item)).toHaveLength(2);
  });

  it("masque la copie aux lecteurs d'écran (chaque élément n'est annoncé qu'une fois)", () => {
    render(<Marquee items={items} label="Techs" />);
    const lists = screen.getByRole("region").querySelectorAll("ul");
    expect(lists).toHaveLength(2);
    expect(lists[0]).not.toHaveAttribute("aria-hidden");
    expect(lists[1]).toHaveAttribute("aria-hidden", "true");
    // La liste accessible contient chaque technologie une seule fois.
    for (const item of items) expect(within(lists[0] as HTMLElement).getByText(item)).toBeInTheDocument();
  });

  it("ajoute un séparateur décoratif après chaque élément", () => {
    render(<Marquee items={items} label="Techs" />);
    expect(screen.getAllByText("✦")).toHaveLength(items.length * 2);
    for (const star of screen.getAllByText("✦")) expect(star).toHaveAttribute("aria-hidden", "true");
  });
});
