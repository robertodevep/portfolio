/**
 * Tests : src/components/ui/Button.tsx — bouton / lien d'action unique.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("sans href, rend un <button type=button> cliquable", async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Valider</Button>);
    const button = screen.getByRole("button", { name: "Valider" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("respecte le type submit", () => {
    render(<Button type="submit">Envoyer</Button>);
    expect(screen.getByRole("button", { name: "Envoyer" })).toHaveAttribute("type", "submit");
  });

  it("désactivé, ne déclenche pas le clic", async () => {
    const onClick = jest.fn();
    render(
      <Button disabled onClick={onClick}>
        Envoyer
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Envoyer" });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("avec un href interne, rend un lien de navigation sans target", () => {
    render(<Button href="#projets">Voir mes projets</Button>);
    const link = screen.getByRole("link", { name: "Voir mes projets" });
    expect(link).toHaveAttribute("href", "#projets");
    expect(link).not.toHaveAttribute("target");
  });

  it("avec un href externe, ouvre un nouvel onglet en sécurité", () => {
    render(<Button href="https://github.com/exemple">GitHub</Button>);
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("external force l'ouverture dans un nouvel onglet", () => {
    render(
      <Button href="/cv.pdf" external>
        CV
      </Button>,
    );
    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute("target", "_blank");
  });

  it("download ajoute l'attribut download sur un lien classique", () => {
    render(
      <Button href="/cv/CV.pdf" download>
        Télécharger
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Télécharger" });
    expect(link).toHaveAttribute("download", "");
    expect(link).not.toHaveAttribute("target");
  });

  it("applique la variante et les classes supplémentaires", () => {
    const { rerender } = render(<Button className="extra">Primaire</Button>);
    const primary = screen.getByRole("button");
    expect(primary).toHaveClass("bg-ink", "extra");

    rerender(<Button variant="secondary">Secondaire</Button>);
    expect(screen.getByRole("button")).toHaveClass("border-line-strong");
    expect(screen.getByRole("button")).not.toHaveClass("bg-ink");

    rerender(<Button variant="ghost">Discret</Button>);
    expect(screen.getByRole("button")).toHaveClass("text-ink-muted");
  });

  it("transmet les attributs supplémentaires (aria-label…)", () => {
    render(
      <Button href="#contact" aria-label="Aller au contact">
        →
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Aller au contact" })).toBeInTheDocument();
  });
});
