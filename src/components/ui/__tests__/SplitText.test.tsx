/**
 * Tests : src/components/ui/SplitText.tsx — titre animé mot par mot.
 */
import { render, screen } from "@testing-library/react";
import { SplitText } from "@/components/ui/SplitText";

/** Mots découpés (aria-hidden), dans l'ordre. */
function animatedWords(container: HTMLElement) {
  return [...container.querySelectorAll("span[aria-hidden] > span")].map((span) => span.textContent);
}

describe("SplitText", () => {
  it("découpe un texte simple en mots", () => {
    const { container } = render(<SplitText>Je transforme des besoins</SplitText>);
    expect(animatedWords(container)).toEqual(["Je", "transforme", "des", "besoins"]);
  });

  it("garde le texte complet lisible pour les lecteurs d'écran", () => {
    render(<SplitText>Du besoin à l&apos;écran</SplitText>);
    const srOnly = screen.getByText("Du besoin à l'écran");
    expect(srOnly).toHaveClass("sr-only");
  });

  it("masque les mots animés aux lecteurs d'écran", () => {
    const { container } = render(<SplitText>Deux mots</SplitText>);
    const masks = container.querySelectorAll("span[aria-hidden='true']");
    expect(masks).toHaveLength(2);
  });

  it("reporte la classe d'un span enfant sur chacun de ses mots", () => {
    const { container } = render(
      <SplitText>
        Des expériences <span className="serif-em text-gradient">web & mobiles</span> performantes.
      </SplitText>,
    );
    expect(animatedWords(container)).toEqual(["Des", "expériences", "web", "&", "mobiles", "performantes."]);
    const styled = [...container.querySelectorAll("span.serif-em")].map((s) => s.textContent);
    expect(styled).toEqual(["web", "&", "mobiles"]);
  });

  it("parcourt les fragments et les éléments imbriqués", () => {
    const { container } = render(
      <SplitText>
        <>
          Écrire une fois, <span className="a">intégrer <span className="b">partout.</span></span>
        </>
      </SplitText>,
    );
    expect(animatedWords(container)).toEqual(["Écrire", "une", "fois,", "intégrer", "partout."]);
    const nested = [...container.querySelectorAll("span.b")].map((s) => s.textContent);
    expect(nested).toEqual(["partout."]);
    // La classe parente est conservée sur le mot imbriqué.
    expect(container.querySelector("span.b")).toHaveClass("a");
  });

  it("accepte les nombres et ignore les espaces multiples", () => {
    const { container } = render(<SplitText>{"  Depuis   "}{2025}</SplitText>);
    expect(animatedWords(container)).toEqual(["Depuis", "2025"]);
  });

  it("applique la classe du conteneur", () => {
    const { container } = render(<SplitText className="titre">Bonjour</SplitText>);
    expect(container.firstChild).toHaveClass("titre");
  });
});
