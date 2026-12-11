/**
 * Tests : src/components/sections/Projects.tsx — galerie filtrable.
 */
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Projects } from "@/components/sections/Projects";
import { getShowcaseProjects, projectFilters } from "@/lib/projects";

const projects = getShowcaseProjects();

function filterGroup() {
  return screen.getByRole("group", { name: "Filtrer les projets" });
}

function visibleProjectNames() {
  return screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
}

describe("Projects", () => {
  it("est la section #projets", () => {
    render(<Projects projects={projects} />);
    expect(screen.getByRole("region", { name: /Des produits réels/ })).toHaveAttribute("id", "projets");
  });

  it("affiche tous les projets par défaut, avec le compteur", () => {
    render(<Projects projects={projects} />);
    expect(visibleProjectNames()).toEqual(projects.map((p) => p.name));
    expect(screen.getByText(`${projects.length} projets`)).toBeInTheDocument();
  });

  it("chaque filtre affiche le nombre de projets correspondants", () => {
    render(<Projects projects={projects} />);
    for (const filter of projectFilters) {
      const count = filter.id === "all" ? projects.length : projects.filter((p) => p.categories.includes(filter.id as never)).length;
      expect(within(filterGroup()).getByRole("button", { name: `${filter.label} ${count}` })).toBeInTheDocument();
    }
  });

  it.each(projectFilters.filter((f) => f.id !== "all").map((f) => [f.label, f.id] as const))(
    "le filtre « %s » n'affiche que les projets de cette catégorie",
    async (label, id) => {
      render(<Projects projects={projects} />);
      await userEvent.click(within(filterGroup()).getByRole("button", { name: new RegExp(`^${label}`) }));
      const expected = projects.filter((p) => p.categories.includes(id as never)).map((p) => p.name);
      await waitFor(() => expect(visibleProjectNames()).toEqual(expected));
      expect(within(filterGroup()).getByRole("button", { name: new RegExp(`^${label}`) })).toHaveAttribute("aria-pressed", "true");
    },
  );

  it("annonce le nombre de résultats aux lecteurs d'écran", async () => {
    render(<Projects projects={projects} />);
    await userEvent.click(within(filterGroup()).getByRole("button", { name: /^Tests \/ QA/ }));
    const qa = projects.filter((p) => p.categories.includes("qa")).length;
    const live = screen.getByText(new RegExp(`^${qa} projet`));
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveTextContent(qa > 1 ? `${qa} projets` : `${qa} projet`);
  });

  it("met en avant les projets « featured » uniquement sans filtre", async () => {
    const { container } = render(<Projects projects={projects} />);
    const featured = projects.filter((p) => p.featured && p.kind === "professional").length;
    expect(container.querySelectorAll("li.md\\:col-span-2")).toHaveLength(featured);

    await userEvent.click(within(filterGroup()).getByRole("button", { name: /^Mobile/ }));
    await waitFor(() => expect(container.querySelectorAll("li.md\\:col-span-2")).toHaveLength(0));
  });

  it("gère une liste vide sans planter", () => {
    render(<Projects projects={[]} />);
    expect(screen.getByText("0 projet")).toBeInTheDocument();
  });
});
