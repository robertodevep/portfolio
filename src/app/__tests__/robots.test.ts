/**
 * Tests : src/app/robots.ts — règles d'indexation (/robots.txt).
 * @jest-environment node
 */
import robots from "@/app/robots";
import { site } from "@/data/site";

describe("robots", () => {
  it("autorise l'indexation du site, sauf l'API", () => {
    expect(robots().rules).toEqual({ userAgent: "*", allow: "/", disallow: "/api/" });
  });

  it("indique l'adresse du plan du site", () => {
    expect(robots().sitemap).toBe(`${site.url}/sitemap.xml`);
  });
});
