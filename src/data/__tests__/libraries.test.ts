/**
 * Tests : src/data/libraries.ts — bibliothèques et schéma d'écosystème.
 */
import { ecosystem, libraries } from "@/data/libraries";
import { getProjectBySlug } from "@/lib/projects";
import { describeProjectList } from "@/test/project-checks";

describeProjectList("libraries", libraries, "library");

describe("libraries — intégrations", () => {
  it("chaque bibliothèque déclare où elle est intégrée", () => {
    for (const library of libraries) expect(library.integrations?.length ?? 0).toBeGreaterThan(0);
  });

  it("chaque intégration a une application, une note et un niveau de vérification", () => {
    for (const library of libraries) {
      for (const integration of library.integrations ?? []) {
        expect(integration.app.trim()).not.toBe("");
        expect(integration.note.trim()).not.toBe("");
        expect(["verified", "partial", "declared"]).toContain(integration.verification);
      }
    }
  });
});

describe("ecosystem", () => {
  const nodes = ecosystem.layers.flatMap((layer) => layer.nodes);
  const ids = nodes.map((node) => node.id);

  it("est organisé en trois couches : socle, modules, applications", () => {
    expect(ecosystem.layers.map((l) => l.id)).toEqual(["foundation", "modules", "apps"]);
  });

  it("a des nœuds aux identifiants uniques", () => {
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("relie toujours deux nœuds existants, sans doublon", () => {
    for (const link of ecosystem.links) {
      expect(ids).toContain(link.from);
      expect(ids).toContain(link.to);
      expect(link.from).not.toBe(link.to);
    }
    const keys = ecosystem.links.map((l) => `${l.from}->${l.to}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("chaque nœud avec fiche pointe vers un projet existant", () => {
    for (const node of nodes) if (node.slug) expect(getProjectBySlug(node.slug)).toBeDefined();
  });

  it("chaque nœud est relié à au moins un autre", () => {
    for (const id of ids) {
      expect(ecosystem.links.some((l) => l.from === id || l.to === id)).toBe(true);
    }
  });
});
