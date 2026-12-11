/**
 * Tests : src/components/ui/Magnetic.tsx — attraction vers le curseur.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { Magnetic } from "@/components/ui/Magnetic";

function wrapperOf(element: HTMLElement) {
  return element.parentElement as HTMLElement;
}

describe("Magnetic", () => {
  it("rend son enfant sans le modifier", () => {
    render(
      <Magnetic>
        <button type="button">Voir mes projets</button>
      </Magnetic>,
    );
    expect(screen.getByRole("button", { name: "Voir mes projets" })).toBeInTheDocument();
  });

  it("enveloppe l'enfant dans un conteneur inline-flex", () => {
    render(
      <Magnetic>
        <a href="#x">Lien</a>
      </Magnetic>,
    );
    expect(wrapperOf(screen.getByRole("link"))).toHaveClass("inline-flex");
  });

  it("supporte les mouvements de souris, de doigt et la sortie du curseur", () => {
    render(
      <Magnetic strength={0.5}>
        <span>Cible</span>
      </Magnetic>,
    );
    const wrapper = wrapperOf(screen.getByText("Cible"));
    expect(() => {
      fireEvent.pointerMove(wrapper, { clientX: 40, clientY: 20, pointerType: "mouse" });
      fireEvent.pointerMove(wrapper, { clientX: 40, clientY: 20, pointerType: "touch" });
      fireEvent.pointerLeave(wrapper);
    }).not.toThrow();
    expect(screen.getByText("Cible")).toBeInTheDocument();
  });
});
