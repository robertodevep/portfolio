/**
 * Tests : src/components/layout/Header.tsx — en-tête fixe du site.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Header } from "@/components/layout/Header";
import { navigation, site } from "@/data/site";
import { triggerIntersection } from "@/test/browser-mocks";

const mockPathname = jest.fn(() => "/");
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname() }));

beforeEach(() => {
  mockPathname.mockReturnValue("/");
  Object.defineProperty(window, "scrollY", { configurable: true, writable: true, value: 0 });
});

function mainNav() {
  return screen.getByRole("navigation", { name: "Navigation principale" });
}

describe("Header", () => {
  it("affiche le logo qui ramène à l'accueil", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: `${site.name} — accueil` })).toHaveAttribute("href", "/");
  });

  it("sur l'accueil, la navigation pointe vers les ancres de la page", () => {
    render(<Header />);
    for (const item of navigation) {
      expect(within(mainNav()).getByRole("link", { name: item.label })).toHaveAttribute("href", `#${item.id}`);
    }
  });

  it("sur une fiche projet, la navigation renvoie vers l'accueil", () => {
    mockPathname.mockReturnValue("/projets/afrikoss");
    render(<Header />);
    for (const item of navigation) {
      expect(within(mainNav()).getByRole("link", { name: item.label })).toHaveAttribute("href", `/#${item.id}`);
    }
    expect(screen.getByRole("link", { name: "Me contacter" })).toHaveAttribute("href", "/#contact");
  });

  it("devient opaque après un léger défilement", () => {
    const { container } = render(<Header />);
    const header = container.querySelector("header") as HTMLElement;
    expect(header).toHaveClass("border-transparent");

    act(() => {
      window.scrollY = 200;
      fireEvent.scroll(window);
    });
    expect(header).toHaveClass("backdrop-blur-xl");
    expect(header).not.toHaveClass("border-transparent");

    act(() => {
      window.scrollY = 0;
      fireEvent.scroll(window);
    });
    expect(header).toHaveClass("border-transparent");
  });

  it("surligne la section visible à l'écran", () => {
    const sections = navigation.map(({ id }) => {
      const section = document.createElement("section");
      section.id = id;
      document.body.appendChild(section);
      return section;
    });

    render(<Header />);
    act(() => triggerIntersection(true, document.getElementById("projets") as HTMLElement));

    expect(within(mainNav()).getByRole("link", { name: "Projets" })).toHaveAttribute("aria-current", "true");
    expect(within(mainNav()).getByRole("link", { name: "Contact" })).not.toHaveAttribute("aria-current");

    sections.forEach((section) => section.remove());
  });

  it("ouvre le menu mobile, puis le referme en rendant le focus au bouton", async () => {
    render(<Header />);
    const openButton = screen.getByRole("button", { name: "Ouvrir le menu" });
    expect(openButton).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(openButton);
    expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument();
    expect(openButton).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(screen.getByRole("button", { name: "Fermer le menu" }));
    expect(openButton).toHaveFocus();
  });

  it("contient le sélecteur de thème", () => {
    render(<Header />);
    expect(screen.getByRole("button", { name: /Choisir le thème de couleur/ })).toBeInTheDocument();
  });
});
