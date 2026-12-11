/**
 * Tests : src/components/providers/ThemeScript.tsx — application du
 * thème avant le premier rendu (aucun flash de couleur).
 *
 * Le script injecté est extrait puis exécuté dans jsdom, comme le ferait
 * le navigateur dans le <head>.
 */
import { render } from "@testing-library/react";
import { ThemeScript } from "@/components/providers/ThemeScript";
import { defaultTheme, themes } from "@/lib/themes";

const root = document.documentElement;

function runScript() {
  const { container } = render(<ThemeScript />);
  const code = container.querySelector("script")?.innerHTML ?? "";
  new Function(code)();
  return code;
}

describe("ThemeScript", () => {
  it("rend une balise <script> synchrone", () => {
    const { container } = render(<ThemeScript />);
    const script = container.querySelector("script");
    expect(script).toBeInTheDocument();
    expect(script).not.toHaveAttribute("src");
    expect(script).not.toHaveAttribute("async");
  });

  it("applique le thème par défaut (Clair) sans préférence enregistrée", () => {
    runScript();
    expect(root.dataset.theme).toBe(defaultTheme);
    expect(root).toHaveClass("light");
  });

  it.each(themes.map((t) => [t.id, t.mode] as const))("restaure le thème enregistré %s avec la classe %s", (id, mode) => {
    localStorage.setItem("theme", id);
    root.classList.add(mode === "dark" ? "light" : "dark"); // mauvaise classe initiale
    runScript();
    expect(root.dataset.theme).toBe(id);
    expect(root).toHaveClass(mode);
    expect(root).not.toHaveClass(mode === "dark" ? "light" : "dark");
  });

  it("ignore une valeur enregistrée inconnue", () => {
    localStorage.setItem("theme", "rose-fluo");
    runScript();
    expect(root.dataset.theme).toBe(defaultTheme);
  });

  it("ne plante pas si localStorage est inaccessible", () => {
    const getItem = jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(() => runScript()).not.toThrow();
    getItem.mockRestore();
  });

  it("contient la correspondance de tous les thèmes", () => {
    const code = runScript();
    for (const theme of themes) expect(code).toContain(`"${theme.id}":"${theme.mode}"`);
  });
});
