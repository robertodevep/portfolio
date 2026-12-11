/**
 * Tests : src/lib/cv.ts — le bouton CV n'apparaît que si le fichier existe.
 * @jest-environment node
 */
import path from "node:path";

jest.mock("node:fs", () => ({ existsSync: jest.fn() }));

import { existsSync } from "node:fs";
import { site } from "@/data/site";
import { getCvHref } from "@/lib/cv";

const mockedExists = existsSync as jest.MockedFunction<typeof existsSync>;

describe("getCvHref", () => {
  it("retourne le lien public du CV quand le fichier existe", () => {
    mockedExists.mockReturnValue(true);
    expect(getCvHref()).toBe(`/cv/${site.cv.file}`);
  });

  it("retourne null quand le fichier est absent (aucun lien mort)", () => {
    mockedExists.mockReturnValue(false);
    expect(getCvHref()).toBeNull();
  });

  it("cherche le fichier dans public/cv", () => {
    mockedExists.mockReturnValue(false);
    getCvHref();
    expect(mockedExists).toHaveBeenCalledWith(path.join(process.cwd(), "public", "cv", site.cv.file));
  });
});
