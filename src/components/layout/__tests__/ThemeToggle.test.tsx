/**
 * Tests : src/components/layout/ThemeToggle.tsx — sélecteur de thème.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { themes } from "@/lib/themes";
import { setReducedMotion } from "@/test/browser-mocks";

const root = document.documentElement;

function setInitialTheme(id: string, mode: "light" | "dark") {
  root.dataset.theme = id;
  root.classList.add(mode);
}

async function openMenu() {
  await userEvent.click(screen.getByRole("button", { name: /Choisir le thème de couleur/ }));
  return screen.getByRole("group", { name: "Thèmes de couleur" });
}

afterEach(() => {
  delete (document as { startViewTransition?: unknown }).startViewTransition;
});

describe("ThemeToggle", () => {
  it("annonce le thème actuel dans le nom du bouton", () => {
    setInitialTheme("emerald", "dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "Choisir le thème de couleur (actuel : Émeraude)" })).toBeInTheDocument();
  });

  it("utilise le thème par défaut (Clair) si data-theme est absent ou inconnu", () => {
    root.dataset.theme = "inconnu";
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: /actuel : Clair/ })).toBeInTheDocument();
  });

  it("le menu est fermé au départ, puis s'ouvre au clic", async () => {
    setInitialTheme("light", "light");
    render(<ThemeToggle />);
    const trigger = screen.getByRole("button", { name: /Choisir le thème/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("group", { name: "Thèmes de couleur" })).not.toBeInTheDocument();

    await openMenu();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("liste tous les thèmes et indique le thème actif", async () => {
    setInitialTheme("ocean", "dark");
    render(<ThemeToggle />);
    await openMenu();
    for (const theme of themes) {
      const option = screen.getByRole("button", { name: theme.label });
      expect(option).toHaveAttribute("aria-pressed", theme.id === "ocean" ? "true" : "false");
    }
  });

  it("applique le thème choisi sur <html>, le mémorise et met à jour le bouton", async () => {
    setInitialTheme("light", "light");
    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Crépuscule" }));

    expect(root.dataset.theme).toBe("sunset");
    expect(root).toHaveClass("dark");
    expect(root).not.toHaveClass("light");
    expect(localStorage.getItem("theme")).toBe("sunset");
    expect(screen.getByRole("button", { name: /actuel : Crépuscule/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Crépuscule" })).toHaveAttribute("aria-pressed", "true");
  });

  it("passe d'un thème sombre à un thème clair (classe de mode)", async () => {
    setInitialTheme("dark", "dark");
    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Sable" }));
    expect(root.dataset.theme).toBe("sand");
    expect(root).toHaveClass("light");
    expect(root).not.toHaveClass("dark");
  });

  it("ne fait rien en cliquant sur le thème déjà actif", async () => {
    setInitialTheme("mint", "light");
    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Menthe" }));
    expect(localStorage.getItem("theme")).toBeNull();
  });

  it("se ferme avec Échap et rend le focus au bouton", async () => {
    setInitialTheme("light", "light");
    render(<ThemeToggle />);
    await openMenu();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("group", { name: "Thèmes de couleur" })).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Choisir le thème/ })).toHaveFocus();
  });

  it("se ferme au clic en dehors du menu", async () => {
    setInitialTheme("light", "light");
    render(
      <div>
        <p>Ailleurs</p>
        <ThemeToggle />
      </div>,
    );
    await openMenu();
    await userEvent.click(screen.getByText("Ailleurs"));
    await waitFor(() => expect(screen.queryByRole("group", { name: "Thèmes de couleur" })).not.toBeInTheDocument());
  });

  it("reste ouvert quand on clique dans le menu", async () => {
    setInitialTheme("light", "light");
    render(<ThemeToggle />);
    const menu = await openMenu();
    await userEvent.click(menu);
    expect(screen.getByRole("group", { name: "Thèmes de couleur" })).toBeInTheDocument();
  });

  it("utilise la View Transition (cercle) quand le navigateur la propose", async () => {
    setInitialTheme("light", "light");
    const startViewTransition = jest.fn((update: () => void) => {
      update();
      return { ready: Promise.resolve() };
    });
    (document as { startViewTransition?: unknown }).startViewTransition = startViewTransition;
    const animate = jest.fn();
    root.animate = animate;

    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Aurore" }));

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(root.dataset.theme).toBe("aurora");
    await act(async () => {});
    expect(animate).toHaveBeenCalledWith(
      expect.objectContaining({ clipPath: expect.any(Array) }),
      expect.objectContaining({ pseudoElement: "::view-transition-new(root)" }),
    );
  });

  it("n'utilise pas la View Transition si l'utilisateur réduit les animations", async () => {
    setReducedMotion(true);
    setInitialTheme("light", "light");
    const startViewTransition = jest.fn();
    (document as { startViewTransition?: unknown }).startViewTransition = startViewTransition;

    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Océan" }));

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(root.dataset.theme).toBe("ocean");
  });

  it("continue de fonctionner si localStorage est indisponible (navigation privée)", async () => {
    setInitialTheme("light", "light");
    const setItem = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    render(<ThemeToggle />);
    await openMenu();
    await userEvent.click(screen.getByRole("button", { name: "Nuit" }));
    expect(root.dataset.theme).toBe("dark");
    setItem.mockRestore();
  });
});
