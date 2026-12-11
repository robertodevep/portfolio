/**
 * Tests : src/lib/utils.ts — concaténation de classes et numérotation.
 */
import { cn, pad } from "@/lib/utils";

describe("cn", () => {
  it("concatène les classes avec un espace", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("ignore les valeurs falsy (false, null, undefined, chaîne vide)", () => {
    expect(cn("a", false, null, undefined, "", "b")).toBe("a b");
  });

  it("gère les classes conditionnelles", () => {
    const active = true;
    const disabled = false;
    expect(cn("btn", active && "btn-active", disabled && "btn-disabled")).toBe("btn btn-active");
  });

  it("retourne une chaîne vide sans classe", () => {
    expect(cn()).toBe("");
    expect(cn(false, null)).toBe("");
  });
});

describe("pad", () => {
  it.each([
    [1, "01"],
    [9, "09"],
    [10, "10"],
    [42, "42"],
    [123, "123"],
    [0, "00"],
  ])("pad(%i) → %s", (input, expected) => {
    expect(pad(input)).toBe(expected);
  });
});
