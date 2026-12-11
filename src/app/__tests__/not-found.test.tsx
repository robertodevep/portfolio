/**
 * Tests : src/app/not-found.tsx — page 404.
 */
import { render, screen } from "@testing-library/react";
import NotFound from "@/app/not-found";

describe("NotFound", () => {
  it("indique clairement l'erreur 404", () => {
    render(<NotFound />);
    expect(screen.getByText("Erreur 404")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Cette page n'existe pas — ou plus.");
  });

  it("propose de revenir aux projets", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: /Retour aux projets/ })).toHaveAttribute("href", "/#projets");
  });
});
