/**
 * Tests : src/components/ui/BrandIcons.tsx — logos GitHub et LinkedIn.
 */
import { render } from "@testing-library/react";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";

describe.each([
  ["GitHubIcon", GitHubIcon],
  ["LinkedInIcon", LinkedInIcon],
])("%s", (_name, Icon) => {
  it("rend un SVG décoratif qui hérite de la couleur du texte", () => {
    const { container } = render(<Icon />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg?.querySelector("path")).toBeInTheDocument();
  });

  it("transmet les props SVG (classe, taille)", () => {
    const { container } = render(<Icon className="size-5" width={20} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveClass("size-5");
    expect(svg).toHaveAttribute("width", "20");
  });
});
