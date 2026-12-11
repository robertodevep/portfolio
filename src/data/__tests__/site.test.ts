/**
 * Tests : src/data/site.ts — configuration centrale du site.
 */
import { navigation, site } from "@/data/site";

describe("site", () => {
  it("renseigne l'identité du développeur", () => {
    for (const field of ["name", "fullName", "title", "location", "description"] as const) {
      expect(site[field].trim()).not.toBe("");
    }
  });

  it("a une accroche de Hero complète", () => {
    expect(site.headline.before).toBeTruthy();
    expect(site.headline.emphasis).toBeTruthy();
    expect(site.headline.after).toBeTruthy();
  });

  it("a une URL de site valide", () => {
    expect(() => new URL(site.url)).not.toThrow();
  });

  it("attend un CV au format PDF", () => {
    expect(site.cv.file).toMatch(/\.pdf$/);
  });

  it("n'expose que des liens sociaux en https (ou masqués avec null)", () => {
    for (const social of Object.values(site.social)) {
      if (social.href !== null) expect(social.href).toMatch(/^https:\/\//);
    }
  });

  it("a une adresse e-mail valide si elle est affichée", () => {
    if (site.email !== null) expect(site.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/);
  });

  it("liste quatre domaines d'expertise distincts", () => {
    expect(site.domains).toHaveLength(4);
    expect(new Set(site.domains).size).toBe(4);
  });
});

describe("navigation", () => {
  it("a des ancres et des libellés uniques", () => {
    expect(new Set(navigation.map((n) => n.id)).size).toBe(navigation.length);
    expect(new Set(navigation.map((n) => n.label)).size).toBe(navigation.length);
  });

  it("se termine par la section Contact", () => {
    expect(navigation[navigation.length - 1].id).toBe("contact");
  });

  it("utilise des ancres au format URL", () => {
    for (const item of navigation) expect(item.id).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
  });
});
