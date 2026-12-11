/**
 * Tests : src/components/visuals/HeroComposition.tsx — téléphone animé
 * qui déroule un formulaire à étapes.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { HeroComposition } from "@/components/visuals/HeroComposition";
import { setReducedMotion } from "@/test/browser-mocks";

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

function stepLabel() {
  return screen.getByText(/^Étape \d \/ 3$/).textContent;
}

describe("HeroComposition", () => {
  it("est entièrement décorative (aria-hidden)", () => {
    const { container } = render(<HeroComposition />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("affiche la carte de code et les technologies flottantes", () => {
    render(<HeroComposition />);
    expect(screen.getByText("Payment.tsx")).toBeInTheDocument();
    for (const chip of ["React Native", "Angular", "TypeScript", "API REST"]) {
      expect(screen.getByText(chip)).toBeInTheDocument();
    }
  });

  it("démarre sur l'étape Paiement", () => {
    render(<HeroComposition />);
    expect(stepLabel()).toBe("Étape 2 / 3");
    expect(screen.getByText("Mobile Money")).toBeInTheDocument();
  });

  it("passe automatiquement à l'étape suivante, en boucle", () => {
    render(<HeroComposition />);
    act(() => jest.advanceTimersByTime(2800));
    expect(stepLabel()).toBe("Étape 3 / 3");
    expect(screen.getByText("Terminer")).toBeInTheDocument();

    act(() => jest.advanceTimersByTime(2800));
    expect(stepLabel()).toBe("Étape 1 / 3");
    expect(screen.getByText("Suivant")).toBeInTheDocument();
  });

  it("reste immobile si l'utilisateur réduit les animations", () => {
    setReducedMotion(true);
    render(<HeroComposition />);
    act(() => jest.advanceTimersByTime(10_000));
    expect(stepLabel()).toBe("Étape 2 / 3");
  });

  it("arrête son minuteur au démontage", () => {
    const clear = jest.spyOn(window, "clearInterval");
    const { unmount } = render(<HeroComposition />);
    unmount();
    expect(clear).toHaveBeenCalled();
  });

  it("suit la souris sans erreur (inclinaison 3D)", () => {
    render(<HeroComposition />);
    expect(() => fireEvent.pointerMove(window, { clientX: 100, clientY: 50 })).not.toThrow();
  });
});
