/**
 * Tests : src/components/projects/ProjectCard.tsx — carte de la galerie.
 */
import { render, screen } from "@testing-library/react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { categoryLabels } from "@/lib/projects";
import type { Project } from "@/types";

const project: Project = {
  slug: "demo",
  kind: "professional",
  name: "Démo Pay",
  tagline: "Application de paiement",
  summary: "Encaisser des paiements mobiles sur le terrain.",
  categories: ["mobile", "web"],
  role: "Développement de l'application mobile",
  organization: "Afrikpay",
  period: "2026",
  context: "c",
  objective: "o",
  problem: "p",
  features: [],
  stack: ["React Native", "Expo", "TypeScript", "Zustand", "Axios", "Jest"],
  contributions: [],
  challenges: [],
  results: [],
  learnings: [],
  visual: { variant: "phone", accent: "#5b7cff", screens: ["Accueil", "Paiement"] },
  verification: "verified",
};

describe("ProjectCard", () => {
  it("affiche le nom en titre, cliquable vers la fiche", () => {
    render(<ProjectCard project={project} />);
    const link = screen.getByRole("link", { name: "Démo Pay" });
    expect(link).toHaveAttribute("href", "/projets/demo");
    expect(screen.getByRole("heading", { level: 3, name: "Démo Pay" })).toBeInTheDocument();
  });

  it("n'expose qu'un seul lien (toute la carte est cliquable via ce lien)", () => {
    render(<ProjectCard project={project} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("affiche l'organisation et la période", () => {
    render(<ProjectCard project={project} />);
    expect(screen.getByText("Afrikpay · 2026")).toBeInTheDocument();
  });

  it("indique « Projet personnel » sans organisation, et omet la période absente", () => {
    render(<ProjectCard project={{ ...project, organization: undefined, period: undefined }} />);
    expect(screen.getByText("Projet personnel")).toBeInTheDocument();
  });

  it("affiche l'accroche, le résumé et le rôle (annoncé aux lecteurs d'écran)", () => {
    render(<ProjectCard project={project} />);
    expect(screen.getByText(project.tagline)).toBeInTheDocument();
    expect(screen.getByText(project.summary)).toBeInTheDocument();
    expect(screen.getByText("Mon rôle :")).toHaveClass("sr-only");
    expect(screen.getByText(project.role)).toBeInTheDocument();
  });

  it("affiche les catégories", () => {
    render(<ProjectCard project={project} />);
    for (const category of project.categories) expect(screen.getByText(categoryLabels[category])).toBeInTheDocument();
  });

  it("limite la stack à 4 technologies et résume le reste", () => {
    render(<ProjectCard project={project} />);
    for (const tech of project.stack.slice(0, 4)) expect(screen.getByText(tech)).toBeInTheDocument();
    expect(screen.queryByText("Axios")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("n'affiche pas de compteur quand la stack tient en 4 technologies", () => {
    render(<ProjectCard project={{ ...project, stack: ["React"] }} />);
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
  });

  it("contient l'illustration générée du projet", () => {
    render(<ProjectCard project={project} />);
    expect(screen.getByRole("img", { name: "Illustration de Démo Pay : Accueil, Paiement" })).toBeInTheDocument();
  });

  it("adopte la mise en page large pour une carte mise en avant", () => {
    const { container, rerender } = render(<ProjectCard project={project} />);
    expect(container.querySelector("article")).not.toHaveClass("lg:flex-row");
    rerender(<ProjectCard project={project} wide />);
    expect(container.querySelector("article")).toHaveClass("lg:flex-row");
    expect(screen.getByRole("heading", { level: 3 })).toHaveClass("text-3xl");
  });

  it("active l'effet spotlight", () => {
    const { container } = render(<ProjectCard project={project} />);
    expect(container.querySelector("article")).toHaveAttribute("data-spotlight");
  });
});
