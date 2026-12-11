/**
 * Tests : src/app/opengraph-image.tsx — image de partage (1200 × 630).
 *
 * ImageResponse (génération PNG) est simulée : on vérifie le contenu
 * et les dimensions transmis.
 */
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { site } from "@/data/site";

const calls: Array<{ element: ReactElement; options: unknown }> = [];
jest.mock("next/og", () => ({
  ImageResponse: class {
    constructor(element: ReactElement, options: unknown) {
      calls.push({ element, options });
    }
  },
}));

import OpengraphImage, { alt, contentType, size } from "@/app/opengraph-image";

describe("opengraph-image", () => {
  beforeEach(() => {
    calls.length = 0;
  });

  it("exporte les métadonnées de l'image", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
    expect(alt).toBe(`${site.name} — ${site.title}`);
  });

  it("génère l'image aux bonnes dimensions", () => {
    OpengraphImage();
    expect(calls).toHaveLength(1);
    expect(calls[0].options).toMatchObject(size);
  });

  it("affiche le nom du développeur dans l'image", () => {
    OpengraphImage();
    expect(renderToStaticMarkup(calls[0].element).toUpperCase()).toContain(site.name.toUpperCase());
  });
});
