/**
 * Tests : src/components/layout/MobileMenu.tsx — menu plein écran mobile.
 */
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { navigation, site } from "@/data/site";

const hrefFor = (id: string) => `#${id}`;

function renderMenu(open = true, onClose = jest.fn()) {
  const utils = render(<MobileMenu open={open} onClose={onClose} hrefFor={hrefFor} />);
  return { ...utils, onClose };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  document.body.style.overflow = "";
});

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

describe("MobileMenu", () => {
  it("n'affiche rien quand il est fermé", () => {
    renderMenu(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("est une boîte de dialogue modale avec tous les liens de navigation", () => {
    renderMenu();
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    for (const item of navigation) {
      expect(screen.getByRole("link", { name: new RegExp(item.label) })).toHaveAttribute("href", `#${item.id}`);
    }
  });

  it("affiche les liens sociaux configurés, ouverts dans un nouvel onglet", () => {
    renderMenu();
    for (const social of [site.social.github, site.social.linkedin]) {
      if (!social.href) continue;
      const link = screen.getByRole("link", { name: social.label });
      expect(link).toHaveAttribute("href", social.href);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });

  it("bloque le défilement de la page tant qu'il est ouvert", () => {
    document.body.style.overflow = "auto";
    const { rerender } = renderMenu();
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<MobileMenu open={false} onClose={jest.fn()} hrefFor={hrefFor} />);
    expect(document.body.style.overflow).toBe("auto");
  });

  it("place le focus sur le premier lien après l'ouverture", () => {
    renderMenu();
    act(() => jest.advanceTimersByTime(60));
    expect(screen.getByRole("link", { name: new RegExp(navigation[0].label) })).toHaveFocus();
  });

  it("se ferme avec Échap", async () => {
    const { onClose } = renderMenu();
    await user().keyboard("{Escape}");
    expect(onClose).toHaveBeenCalled();
  });

  it("se ferme avec le bouton et au clic sur un lien", async () => {
    const { onClose } = renderMenu();
    await user().click(screen.getByRole("button", { name: "Fermer le menu" }));
    await user().click(screen.getByRole("link", { name: new RegExp(navigation[1].label) }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("garde le focus dans le menu (Tab en boucle)", async () => {
    renderMenu();
    const closeButton = screen.getByRole("button", { name: "Fermer le menu" });
    const links = screen.getAllByRole("link");
    const last = links[links.length - 1];

    last.focus();
    await user().tab();
    expect(closeButton).toHaveFocus();

    await user().tab({ shift: true });
    expect(last).toHaveFocus();
  });
});
