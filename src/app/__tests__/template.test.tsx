/**
 * Tests : src/app/template.tsx — transition entre les pages.
 *
 * Le template mémorise au niveau du module qu'il a déjà été affiché une
 * fois : les tests ci-dessous s'exécutent donc dans l'ordre, du premier
 * chargement du site à une navigation suivante.
 */
import { render, screen } from "@testing-library/react";
import Template from "@/app/template";

/** Le conteneur animé qui enveloppe la page. */
function wrapperOf(text: string) {
  return screen.getByText(text).parentElement as HTMLElement;
}

describe("Template", () => {
  it("1. au tout premier chargement, la page est visible immédiatement (pas de fondu)", () => {
    const { unmount } = render(
      <Template>
        <p>Premier affichage</p>
      </Template>,
    );
    expect(screen.getByText("Premier affichage")).toBeInTheDocument();
    expect(wrapperOf("Premier affichage").style.opacity).not.toBe("0");
    unmount();
  });

  it("2. lors d'une navigation suivante, la nouvelle page apparaît en fondu", () => {
    render(
      <Template>
        <p>Fiche projet</p>
      </Template>,
    );
    const wrapper = wrapperOf("Fiche projet");
    expect(wrapper.style.opacity).toBe("0");
    expect(wrapper.style.transform).toContain("translateY(12px)");
  });

  it("3. rend toujours le contenu de la page", () => {
    render(
      <Template>
        <main>Contenu</main>
      </Template>,
    );
    expect(screen.getByRole("main")).toHaveTextContent("Contenu");
  });
});
