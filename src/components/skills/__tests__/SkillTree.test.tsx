/**
 * Tests : src/components/skills/SkillTree.tsx — arbre qui pousse tout seul.
 *
 * L'entrée dans l'écran est simulée avec triggerIntersection. La pousse
 * est observée en temps réel (la boucle d'animation de Motion ne
 * fonctionne pas avec les minuteurs simulés de Jest) : le tronc est
 * adulte vers 36 % de la pousse, la cime s'allume vers 85 %.
 */
import { act, render, screen, waitFor, within } from "@testing-library/react";
import { SkillTree, type TreeGroup } from "@/components/skills/SkillTree";
import { setReducedMotion, triggerIntersection } from "@/test/browser-mocks";

const groups: TreeGroup[] = [
  {
    id: "web",
    title: "Frontend Web",
    description: "Interfaces web.",
    skills: [
      { name: "React", projects: ["AfrikOss", "Gestion des collectes"] },
      { name: "HTML5", projects: [] },
    ],
    projects: [
      { name: "AfrikOss", slug: "afrikoss" },
      { name: "Gestion des collectes", slug: "gestion-collectes" },
    ],
  },
  { id: "mobile", title: "Frontend Mobile", description: "iOS / Android.", skills: [{ name: "Expo", projects: ["Nofia"] }], projects: [{ name: "Nofia", slug: "nofia" }] },
  { id: "practices", title: "Pratiques", description: "Fiabilité.", skills: [{ name: "Tests", projects: [] }], projects: [] },
  {
    id: "tools",
    title: "Outils",
    description: "Quotidien.",
    skills: [{ name: "Git", projects: [] }],
    projects: Array.from({ length: 7 }, (_, i) => ({ name: `Projet ${i + 1}`, slug: `projet-${i + 1}` })),
  },
];
const foundations = ["HTML5", "CSS3", "JavaScript", "TypeScript"];

/** La scène bureau (celle qui contient le grand SVG). */
function desktopScene(container: HTMLElement) {
  return container.querySelector("svg[viewBox='0 0 1200 1000']")?.closest("div.lg\\:block") as HTMLElement;
}
function trunkHeight(container: HTMLElement) {
  return Number.parseFloat(container.querySelector("#tree-trunk-clip rect")?.getAttribute("height") ?? "0");
}

/** Opacité de l'invitation « Prochaine branche », qui s'allume en fin de pousse. */
function crownOpacity() {
  const crown = screen.getByRole("link", { name: /Prochaine branche/ }).parentElement as HTMLElement;
  return Number.parseFloat(crown.style.opacity || "0");
}

const sleep = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));
const GROWN = { timeout: 9000 };

describe("SkillTree — contenu", () => {
  it("affiche une carte par groupe dans la scène bureau", () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    const scene = desktopScene(container);
    for (const group of groups) expect(within(scene).getByRole("heading", { level: 3, name: group.title })).toBeInTheDocument();
  });

  it("propose aussi une version mobile avec les mêmes groupes", () => {
    render(<SkillTree groups={groups} foundations={foundations} />);
    for (const group of groups) expect(screen.getAllByRole("heading", { level: 3, name: group.title })).toHaveLength(2);
  });

  it("indique le nombre de projets par compétence et les liste au survol (title)", () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    const chip = within(desktopScene(container)).getByText("React").closest("li") as HTMLElement;
    expect(chip).toHaveTextContent("React2");
    expect(chip).toHaveAttribute("title", "Utilisé dans : AfrikOss, Gestion des collectes");
    const html = within(desktopScene(container)).getAllByText("HTML5")[0].closest("li") as HTMLElement;
    expect(html).not.toHaveAttribute("title");
  });

  it("les « feuilles » sont des liens vers les projets, 5 au maximum puis un compteur", () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    const scene = within(desktopScene(container));
    expect(scene.getByRole("link", { name: "AfrikOss" })).toHaveAttribute("href", "/projets/afrikoss");
    expect(scene.getByRole("link", { name: "Projet 5" })).toBeInTheDocument();
    expect(scene.queryByRole("link", { name: "Projet 6" })).not.toBeInTheDocument();
    expect(scene.getByText("+2")).toBeInTheDocument();
  });

  it("n'affiche pas « Mis en œuvre dans » pour un groupe sans projet", () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    const card = within(desktopScene(container)).getByRole("heading", { name: "Pratiques" }).closest("article") as HTMLElement;
    expect(within(card).queryByText("Mis en œuvre dans")).not.toBeInTheDocument();
  });

  it("affiche les fondations et l'invitation « Prochaine branche » vers le contact", () => {
    render(<SkillTree groups={groups} foundations={foundations} />);
    expect(screen.getAllByText("HTML5 · CSS3 · JavaScript · TypeScript")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Prochaine branche/ })).toHaveAttribute("href", "#contact");
  });

  it("le dessin de l'arbre est décoratif (aria-hidden)", () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    expect(container.querySelector("svg[viewBox='0 0 1200 1000']")).toHaveAttribute("aria-hidden", "true");
  });

  it("génère un feuillage abondant et identique à chaque rendu", () => {
    const first = render(<SkillTree groups={groups} foundations={foundations} />);
    const leaves = first.container.querySelectorAll("svg[viewBox='0 0 1200 1000'] g[transform]");
    expect(leaves.length).toBeGreaterThan(300);
    const signature = [...leaves].slice(0, 20).map((g) => g.getAttribute("transform"));
    first.unmount();

    const second = render(<SkillTree groups={groups} foundations={foundations} />);
    const again = [...second.container.querySelectorAll("svg[viewBox='0 0 1200 1000'] g[transform]")]
      .slice(0, 20)
      .map((g) => g.getAttribute("transform"));
    expect(again).toEqual(signature);
  });
});

describe("SkillTree — pousse automatique", () => {
  jest.setTimeout(30_000);

  it("reste une graine tant que la section n'est pas à l'écran", async () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    await sleep(800);
    expect(trunkHeight(container)).toBe(0);
    expect(crownOpacity()).toBe(0);
  });

  it("pousse toute seule quand la section entre dans l'écran, sans clic, progressivement", async () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    act(() => triggerIntersection(true, desktopScene(container)));

    // Le tronc commence à pousser alors que la cime n'est pas encore là.
    await waitFor(() => expect(trunkHeight(container)).toBeGreaterThan(0));
    expect(crownOpacity()).toBeLessThan(1);

    // Quelques secondes plus tard, l'arbre est adulte.
    await waitFor(() => expect(crownOpacity()).toBe(1), GROWN);
    expect(trunkHeight(container)).toBe(780);
  });

  it("n'affiche aucun bouton à cliquer pour la faire pousser", () => {
    render(<SkillTree groups={groups} foundations={foundations} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("repousse depuis zéro à chaque retour sur la section", async () => {
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    const scene = desktopScene(container);

    act(() => triggerIntersection(true, scene));
    await waitFor(() => expect(crownOpacity()).toBe(1), GROWN);

    // L'utilisateur quitte entièrement la section : l'arbre redevient une graine.
    act(() => triggerIntersection(false, scene));
    await waitFor(() => expect(trunkHeight(container)).toBe(0));
    expect(crownOpacity()).toBe(0);

    // Il revient : l'arbre repousse tout seul.
    act(() => triggerIntersection(true, scene));
    await waitFor(() => expect(trunkHeight(container)).toBeGreaterThan(0));
    expect(crownOpacity()).toBeLessThan(1);
    await waitFor(() => expect(crownOpacity()).toBe(1), GROWN);
  });

  it("est affichée directement adulte si l'utilisateur réduit les animations", async () => {
    setReducedMotion(true);
    const { container } = render(<SkillTree groups={groups} foundations={foundations} />);
    act(() => triggerIntersection(true, desktopScene(container)));
    await waitFor(() => expect(trunkHeight(container)).toBe(780), { timeout: 500 });
    expect(crownOpacity()).toBe(1);
  });
});
