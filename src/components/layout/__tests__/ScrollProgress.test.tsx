/**
 * Tests : src/components/layout/ScrollProgress.tsx — barre de lecture.
 */
import { render } from "@testing-library/react";
import { ScrollProgress } from "@/components/layout/ScrollProgress";

describe("ScrollProgress", () => {
  it("rend une barre fixe en haut de l'écran, décorative", () => {
    const { container } = render(<ScrollProgress />);
    const bar = container.firstChild as HTMLElement;
    expect(bar).toHaveAttribute("aria-hidden", "true");
    expect(bar).toHaveClass("fixed", "top-0", "origin-left");
  });

  it("démarre vide (échelle horizontale à 0)", () => {
    const { container } = render(<ScrollProgress />);
    expect((container.firstChild as HTMLElement).style.transform).toMatch(/scaleX\(0\)/);
  });
});
