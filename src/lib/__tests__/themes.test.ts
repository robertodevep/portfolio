/**
 * Tests : src/lib/themes.ts — liste des thèmes de couleur.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { defaultTheme, themes } from "@/lib/themes";

const css = readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
const HEX = /^#[0-9a-f]{6}$/i;

describe("themes", () => {
  it("le thème par défaut est « Clair »", () => {
    expect(defaultTheme).toBe("light");
    expect(themes.find((theme) => theme.id === defaultTheme)?.label).toBe("Clair");
  });

  it("les identifiants et les libellés sont uniques", () => {
    expect(new Set(themes.map((t) => t.id)).size).toBe(themes.length);
    expect(new Set(themes.map((t) => t.label)).size).toBe(themes.length);
  });

  it("propose des thèmes clairs et des thèmes sombres", () => {
    expect(themes.some((t) => t.mode === "light")).toBe(true);
    expect(themes.some((t) => t.mode === "dark")).toBe(true);
  });

  it.each(themes.map((t) => [t.id, t] as const))("le thème %s a des couleurs d'aperçu valides", (_id, theme) => {
    expect(theme.preview.bg).toMatch(HEX);
    expect(theme.preview.accent).toMatch(HEX);
    expect(theme.preview.accent2).toMatch(HEX);
  });

  it.each(themes.map((t) => t.id))("le thème %s a ses couleurs définies dans globals.css", (id) => {
    expect(css).toContain(`[data-theme="${id}"]`);
  });

  it("l'aperçu reprend la couleur de fond réellement définie dans le CSS", () => {
    for (const theme of themes) {
      const start = css.indexOf(`[data-theme="${theme.id}"] {`);
      const block = css.slice(start, css.indexOf("}", start));
      expect(block.toLowerCase()).toContain(`--bg: ${theme.preview.bg.toLowerCase()};`);
    }
  });
});
