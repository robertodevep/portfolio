/**
 * Tests : src/components/providers/MotionProvider.tsx — configuration
 * globale des animations.
 */
import { render, screen } from "@testing-library/react";
import { MotionConfigContext } from "motion/react";
import { useContext } from "react";
import { MotionProvider } from "@/components/providers/MotionProvider";

function ReadConfig() {
  const config = useContext(MotionConfigContext);
  return <p>{config.reducedMotion}</p>;
}

describe("MotionProvider", () => {
  it("rend ses enfants", () => {
    render(
      <MotionProvider>
        <span>Contenu</span>
      </MotionProvider>,
    );
    expect(screen.getByText("Contenu")).toBeInTheDocument();
  });

  it("respecte la préférence « réduire les animations » du système", () => {
    render(
      <MotionProvider>
        <ReadConfig />
      </MotionProvider>,
    );
    expect(screen.getByText("user")).toBeInTheDocument();
  });
});
