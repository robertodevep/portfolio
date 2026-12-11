/**
 * Tests : src/components/sections/Contact.tsx — section de contact.
 */
import { render, screen } from "@testing-library/react";
import { Contact } from "@/components/sections/Contact";
import { site } from "@/data/site";

describe("Contact", () => {
  it("est la section #contact, nommée par son titre", () => {
    render(<Contact />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("Construisons quelque chose d'utile.");
    expect(screen.getByRole("region", { name: /Construisons/ })).toHaveAttribute("id", "contact");
  });

  it("affiche uniquement les canaux configurés (aucun lien mort)", () => {
    render(<Contact />);
    if (site.email) {
      expect(screen.getByRole("link", { name: new RegExp(site.email) })).toHaveAttribute("href", `mailto:${site.email}`);
    } else {
      expect(screen.queryByText("E-mail", { selector: "span" })).not.toBeInTheDocument();
    }
    if (site.social.github.href) {
      const github = screen.getByRole("link", { name: /GitHub/ });
      expect(github).toHaveAttribute("href", site.social.github.href);
      expect(github).toHaveAttribute("target", "_blank");
    }
    if (site.social.linkedin.href) {
      expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", site.social.linkedin.href);
    }
  });

  it("contient le formulaire de contact", () => {
    render(<Contact />);
    expect(screen.getByLabelText("Nom")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Envoyer le message/ })).toBeInTheDocument();
  });
});
