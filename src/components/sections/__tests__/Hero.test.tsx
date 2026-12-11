/**
 * Tests : src/components/sections/Hero.tsx — section d'accueil.
 */
import { render, screen } from "@testing-library/react";
import { Hero } from "@/components/sections/Hero";
import { site } from "@/data/site";

describe("Hero", () => {
  it("est une section nommée par son titre principal (h1)", () => {
    render(<Hero cvHref={null} />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveAttribute("id", "hero-title");
    expect(screen.getByRole("region", { name: new RegExp(site.headline.before) })).toHaveAttribute("id", "accueil");
  });

  it("affiche l'accroche complète, lisible par les lecteurs d'écran", () => {
    render(<Hero cvHref={null} />);
    const expected = `${site.headline.before} ${site.headline.emphasis} ${site.headline.after}`;
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(expected);
  });

  it("présente le titre, la ville et les technologies principales", () => {
    render(<Hero cvHref={null} />);
    expect(screen.getByText(`${site.name} — ${site.title}`)).toBeInTheDocument();
    expect(screen.getByText(site.location)).toBeInTheDocument();
    for (const tech of ["React Native", "React", "Angular"]) {
      expect(screen.getAllByText(tech).length).toBeGreaterThan(0);
    }
  });

  it("propose les actions principales vers les projets et le contact", () => {
    render(<Hero cvHref={null} />);
    expect(screen.getByRole("link", { name: /Voir mes projets/ })).toHaveAttribute("href", "#projets");
    expect(screen.getByRole("link", { name: /Me contacter/ })).toHaveAttribute("href", "#contact");
  });

  it("n'affiche pas le bouton CV quand le fichier n'existe pas", () => {
    render(<Hero cvHref={null} />);
    expect(screen.queryByRole("link", { name: /Télécharger mon CV/ })).not.toBeInTheDocument();
  });

  it("affiche le bouton CV téléchargeable quand le fichier existe", () => {
    render(<Hero cvHref="/cv/CV.pdf" />);
    const link = screen.getByRole("link", { name: /Télécharger mon CV/ });
    expect(link).toHaveAttribute("href", "/cv/CV.pdf");
    expect(link).toHaveAttribute("download");
  });

  it("affiche les liens sociaux configurés, avec un nom accessible", () => {
    render(<Hero cvHref={null} />);
    for (const social of [site.social.github, site.social.linkedin]) {
      if (!social.href) continue;
      const link = screen.getByRole("link", { name: social.label });
      expect(link).toHaveAttribute("href", social.href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });

  it("liste les domaines d'expertise numérotés", () => {
    render(<Hero cvHref={null} />);
    site.domains.forEach((domain, i) => {
      expect(screen.getByText(domain)).toBeInTheDocument();
      expect(screen.getByText(String(i + 1).padStart(2, "0"))).toBeInTheDocument();
    });
  });
});
