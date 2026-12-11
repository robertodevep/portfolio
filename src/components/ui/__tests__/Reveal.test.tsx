/**
 * Tests : src/components/ui/Reveal.tsx — apparition au défilement
 * (Reveal) et trait qui se trace (GrowLine).
 */
import { act, render, screen } from "@testing-library/react";
import { GrowLine, Reveal } from "@/components/ui/Reveal";
import { triggerIntersection } from "@/test/browser-mocks";

describe("Reveal", () => {
  it("rend son contenu dans une div par défaut", () => {
    render(<Reveal className="custom">Bonjour</Reveal>);
    const element = screen.getByText("Bonjour");
    expect(element.tagName).toBe("DIV");
    expect(element).toHaveClass("custom");
  });

  it.each(["li", "span"] as const)("peut être rendu en <%s>", (as) => {
    render(as === "li" ? <ul><Reveal as="li">Élément</Reveal></ul> : <Reveal as="span">Élément</Reveal>);
    expect(screen.getByText("Élément").tagName).toBe(as.toUpperCase());
  });

  it("est invisible avant d'entrer dans l'écran", () => {
    render(<Reveal>Caché</Reveal>);
    expect(screen.getByText("Caché")).toHaveStyle({ opacity: "0" });
  });

  it("observe son entrée dans l'écran", () => {
    render(<Reveal>Observé</Reveal>);
    // Ne lève pas d'erreur et garde le contenu accessible après l'intersection.
    act(() => triggerIntersection(true));
    expect(screen.getByText("Observé")).toBeInTheDocument();
  });
});

describe("GrowLine", () => {
  it("rend un trait décoratif masqué aux lecteurs d'écran", () => {
    const { container } = render(<GrowLine className="h-px w-10" />);
    const line = container.querySelector("span");
    expect(line).toHaveAttribute("aria-hidden", "true");
    expect(line).toHaveClass("h-px", "w-10");
  });
});
