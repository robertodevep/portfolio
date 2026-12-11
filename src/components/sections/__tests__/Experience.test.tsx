/**
 * Tests : src/components/sections/Experience.tsx — parcours et formation.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Experience } from "@/components/sections/Experience";
import { education, experiences, tracks } from "@/data/experience";

const allMissions = experiences.flatMap((e) => e.missions);

function missionLink(label: string) {
  return screen.getByRole("link", { name: new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) });
}

describe("Experience", () => {
  it("est la section #parcours", () => {
    render(<Experience />);
    expect(screen.getByRole("region", { name: /Développer, mutualiser/ })).toHaveAttribute("id", "parcours");
  });

  it("affiche chaque expérience avec sa période, son entreprise et son lieu", () => {
    render(<Experience />);
    for (const experience of experiences) {
      expect(screen.getByRole("heading", { level: 3, name: experience.title })).toBeInTheDocument();
      expect(screen.getByText(experience.period)).toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(experience.organization)).length).toBeGreaterThan(0);
    }
  });

  it("chaque mission renvoie vers sa fiche projet", () => {
    render(<Experience />);
    for (const mission of allMissions) {
      expect(missionLink(mission.label)).toHaveAttribute("href", `/projets/${mission.projectSlug}`);
    }
  });

  it("signale les missions dont la période reste à compléter", () => {
    render(<Experience />);
    const withoutPeriod = allMissions.filter((m) => !m.period);
    expect(screen.queryAllByText(/période à compléter/)).toHaveLength(withoutPeriod.length);
  });

  it("le filtre « Tout » est sélectionné par défaut", () => {
    render(<Experience />);
    const group = screen.getByRole("group", { name: "Filtrer les missions par nature" });
    expect(within(group).getByRole("button", { name: "Tout" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filtrer sur une nature retire les autres missions de la navigation clavier", async () => {
    render(<Experience />);
    const group = screen.getByRole("group", { name: "Filtrer les missions par nature" });
    await userEvent.click(within(group).getByRole("button", { name: tracks.qa.label }));

    expect(within(group).getByRole("button", { name: tracks.qa.label })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Tout" })).toHaveAttribute("aria-pressed", "false");

    for (const mission of allMissions) {
      const link = missionLink(mission.label);
      if (mission.track === "qa") expect(link).not.toHaveAttribute("tabindex");
      else expect(link).toHaveAttribute("tabindex", "-1");
    }
  });

  it("revenir sur « Tout » rend toutes les missions accessibles", async () => {
    render(<Experience />);
    const group = screen.getByRole("group", { name: "Filtrer les missions par nature" });
    await userEvent.click(within(group).getByRole("button", { name: tracks.library.label }));
    await userEvent.click(within(group).getByRole("button", { name: "Tout" }));
    for (const mission of allMissions) expect(missionLink(mission.label)).not.toHaveAttribute("tabindex");
  });

  it("affiche la formation et met en avant la formation en cours", () => {
    render(<Experience />);
    const aside = screen.getByRole("complementary", { name: "Formation" });
    for (const item of education) expect(within(aside).getByText(item.degree)).toBeInTheDocument();
    const current = education.find((e) => e.current);
    if (current) expect(within(aside).getByText(current.period)).toHaveClass("text-accent");
  });
});
