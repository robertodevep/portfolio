/**
 * Tests : src/components/ui/Tag.tsx — étiquette technologique.
 */
import { render, screen } from "@testing-library/react";
import { Tag } from "@/components/ui/Tag";

describe("Tag", () => {
  it("affiche son contenu", () => {
    render(<Tag>React Native</Tag>);
    expect(screen.getByText("React Native")).toBeInTheDocument();
  });

  it("utilise le ton neutre par défaut", () => {
    render(<Tag>TypeScript</Tag>);
    const tag = screen.getByText("TypeScript");
    expect(tag).toHaveClass("border-line", "text-ink-muted");
    expect(tag).not.toHaveClass("text-accent");
  });

  it("applique le ton accent", () => {
    render(<Tag tone="accent">Nouveau</Tag>);
    expect(screen.getByText("Nouveau")).toHaveClass("text-accent", "bg-accent/10");
  });

  it("ajoute les classes personnalisées", () => {
    render(<Tag className="px-3">Expo</Tag>);
    expect(screen.getByText("Expo")).toHaveClass("px-3", "rounded-full");
  });
});
