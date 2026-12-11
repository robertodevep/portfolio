/**
 * Tests : src/app/projets/[slug]/page.tsx — fiche détaillée d'un projet.
 *
 * La page est un composant serveur asynchrone : on l'appelle, on attend
 * son résultat, puis on rend le JSX obtenu.
 */
import { render, screen, within } from "@testing-library/react";
import ProjectPage, { generateMetadata, generateStaticParams } from "@/app/projets/[slug]/page";
import { libraries } from "@/data/libraries";
import { personalProjects } from "@/data/personal-projects";
import { professionalProjects } from "@/data/projects";
import { getAdjacentProjects, getAllProjects } from "@/lib/projects";
import type { Project } from "@/types";

jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

type Props = Parameters<typeof ProjectPage>[0];
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const propsFor = (slug: string) => ({ params: Promise.resolve({ slug }) }) as unknown as Props;

async function renderProject(project: Project) {
  render(await ProjectPage(propsFor(project.slug)));
}

const professional = professionalProjects[0];
const library = libraries[0];
const personal = personalProjects[0];

describe("generateStaticParams", () => {
  it("génère une page par projet", () => {
    expect(generateStaticParams()).toEqual(getAllProjects().map((p) => ({ slug: p.slug })));
  });
});

describe("generateMetadata", () => {
  it("donne un titre, une description et une URL canonique propres au projet", async () => {
    const metadata = await generateMetadata(propsFor(professional.slug));
    expect(metadata.title).toBe(`${professional.name} — ${professional.tagline}`);
    expect(metadata.description).toBe(professional.summary);
    expect(metadata.alternates?.canonical).toBe(`/projets/${professional.slug}`);
    expect(metadata.openGraph).toMatchObject({ type: "article", url: `/projets/${professional.slug}` });
  });

  it("renvoie des métadonnées vides pour un projet inconnu", async () => {
    expect(await generateMetadata(propsFor("inconnu"))).toEqual({});
  });
});

describe("ProjectPage", () => {
  it("déclenche la page 404 pour un slug inconnu", async () => {
    await expect(ProjectPage(propsFor("inconnu"))).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("affiche le nom en titre principal et l'accroche", async () => {
    await renderProject(professional);
    expect(screen.getByRole("heading", { level: 1, name: professional.name })).toBeInTheDocument();
    expect(screen.getByText(professional.tagline)).toBeInTheDocument();
  });

  it("affiche le rôle, le contexte, la période et l'origine des informations", async () => {
    await renderProject(professional);
    const { container } = { container: document.body };
    const meta = container.querySelector("dl") as HTMLElement;
    expect(within(meta).getByText(professional.role)).toBeInTheDocument();
    if (professional.organization) expect(within(meta).getByText(professional.organization)).toBeInTheDocument();
    expect(within(meta).getByText(professional.period ?? "À compléter")).toBeInTheDocument();
    expect(within(meta).getByText("Sources")).toBeInTheDocument();
  });

  it.each([
    [professional, "/#projets", "Projets professionnels"],
    [library, "/#bibliotheques", "Bibliothèques"],
    [personal, "/#personnels", "Projets personnels"],
  ] as const)("le lien retour de « %s » mène à la bonne section", async (project, href, label) => {
    await renderProject(project);
    expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
  });

  it("le sommaire liste les rubriques présentes, chacune avec son ancre", async () => {
    await renderProject(professional);
    const toc = screen.getByRole("navigation", { name: "Sommaire de la fiche" });
    const links = within(toc).getAllByRole("link");
    expect(links.length).toBeGreaterThanOrEqual(5);
    for (const link of links) {
      const id = (link.getAttribute("href") as string).slice(1);
      expect(document.getElementById(id)).toBeInTheDocument();
    }
  });

  it("toujours présentes : présentation, objectif, rôle, problématiques, architecture, visuels", async () => {
    await renderProject(professional);
    for (const title of ["Présentation & contexte", "Objectif", "Mon rôle", "Problématiques techniques", "Architecture & technologies"]) {
      expect(screen.getByRole("heading", { level: 2, name: new RegExp(title) })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 2, name: /Visuels|Captures d'écran/ })).toBeInTheDocument();
  });

  it("n'affiche aucune rubrique vide (fonctionnalités, résultats)", async () => {
    const bare: Project = { ...professional, features: [], results: [], learnings: [] };
    // On remplace temporairement le projet dans les données.
    const index = professionalProjects.indexOf(professional);
    professionalProjects[index] = bare;
    try {
      await renderProject(bare);
      expect(screen.queryByRole("heading", { level: 2, name: /Fonctionnalités/ })).not.toBeInTheDocument();
      expect(screen.queryByRole("heading", { level: 2, name: /Résultats & apprentissages/ })).not.toBeInTheDocument();
    } finally {
      professionalProjects[index] = professional;
    }
  });

  it("affiche toute la stack technique", async () => {
    await renderProject(professional);
    for (const tech of professional.stack) expect(screen.getAllByText(tech).length).toBeGreaterThan(0);
  });

  it("affiche les intégrations d'une bibliothèque", async () => {
    await renderProject(library);
    expect(screen.getByText("Intégrations dans les applications")).toBeInTheDocument();
    for (const integration of library.integrations ?? []) {
      expect(screen.getAllByText(integration.app).length).toBeGreaterThan(0);
    }
  });

  it("explique l'absence de captures pour un projet d'entreprise", async () => {
    if (professional.images?.length) return;
    await renderProject(professional);
    expect(screen.getByText(/préserver la confidentialité/)).toBeInTheDocument();
  });

  it("propose les liens externes (GitHub…) dans un nouvel onglet", async () => {
    const withLinks = getAllProjects().find((p) => p.links?.length);
    if (!withLinks) return;
    await renderProject(withLinks);
    for (const link of withLinks.links ?? []) {
      const anchor = screen.getByRole("link", { name: new RegExp(escape(link.label)) });
      expect(anchor).toHaveAttribute("href", link.href);
      expect(anchor).toHaveAttribute("target", "_blank");
    }
  });

  it("propose les fiches précédente et suivante", async () => {
    await renderProject(professional);
    const { previous, next } = getAdjacentProjects(professional.slug);
    const nav = screen.getByRole("navigation", { name: "Autres projets" });
    if (previous) expect(within(nav).getByRole("link", { name: new RegExp(escape(previous.name)) })).toHaveAttribute("href", `/projets/${previous.slug}`);
    if (next) expect(within(nav).getByRole("link", { name: new RegExp(escape(next.name)) })).toHaveAttribute("href", `/projets/${next.slug}`);
  });

  it.each(getAllProjects().map((p) => [p.slug, p] as const))("la fiche %s se rend sans erreur", async (_slug, project) => {
    await renderProject(project);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(project.name);
  });
});
