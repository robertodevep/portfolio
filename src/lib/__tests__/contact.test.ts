/**
 * Tests : src/lib/contact.ts — validation du formulaire de contact,
 * partagée entre le navigateur et la route API.
 */
import { contactLimits, validateContact, type ContactPayload } from "@/lib/contact";

const valid: ContactPayload = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Collaboration",
  message: "Bonjour, j'aimerais discuter d'un projet mobile avec vous.",
};

describe("validateContact", () => {
  it("n'a aucune erreur pour un message valide", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("accepte un sujet vide (champ optionnel)", () => {
    expect(validateContact({ ...valid, subject: "" })).toEqual({});
    expect(validateContact({ ...valid, subject: undefined })).toEqual({});
  });

  it("signale tous les champs obligatoires manquants", () => {
    const errors = validateContact({});
    expect(errors).toEqual({
      name: "Indiquez votre nom.",
      email: "Adresse e-mail invalide.",
      message: `Votre message doit contenir au moins ${contactLimits.minMessage} caractères.`,
    });
  });

  describe("nom", () => {
    it("refuse un nom d'un seul caractère", () => {
      expect(validateContact({ ...valid, name: "A" }).name).toBe("Indiquez votre nom.");
    });

    it("ignore les espaces autour du nom", () => {
      expect(validateContact({ ...valid, name: "   A   " }).name).toBe("Indiquez votre nom.");
      expect(validateContact({ ...valid, name: "  Al  " }).name).toBeUndefined();
    });

    it("accepte exactement la longueur maximale et refuse au-delà", () => {
      expect(validateContact({ ...valid, name: "a".repeat(contactLimits.name) }).name).toBeUndefined();
      expect(validateContact({ ...valid, name: "a".repeat(contactLimits.name + 1) }).name).toBe("Nom trop long.");
    });
  });

  describe("e-mail", () => {
    it.each(["ada@example.com", "a.b+tag@sub.domain.fr", "  ada@example.com  "])("accepte %p", (email) => {
      expect(validateContact({ ...valid, email }).email).toBeUndefined();
    });

    it.each(["", "ada", "ada@", "@example.com", "ada@example", "ada@example.c", "ada @example.com", "ada@exa mple.com"])(
      "refuse %p",
      (email) => {
        expect(validateContact({ ...valid, email }).email).toBe("Adresse e-mail invalide.");
      },
    );
  });

  describe("sujet", () => {
    it("refuse un sujet trop long", () => {
      expect(validateContact({ ...valid, subject: "s".repeat(contactLimits.subject + 1) }).subject).toBe("Sujet trop long.");
    });

    it("accepte un sujet de longueur maximale", () => {
      expect(validateContact({ ...valid, subject: "s".repeat(contactLimits.subject) }).subject).toBeUndefined();
    });
  });

  describe("message", () => {
    it("refuse un message trop court, espaces exclus", () => {
      const short = " ".repeat(10) + "x".repeat(contactLimits.minMessage - 1) + " ".repeat(10);
      expect(validateContact({ ...valid, message: short }).message).toMatch(/au moins 20 caractères/);
    });

    it("accepte exactement la longueur minimale", () => {
      expect(validateContact({ ...valid, message: "x".repeat(contactLimits.minMessage) }).message).toBeUndefined();
    });

    it("refuse un message trop long", () => {
      expect(validateContact({ ...valid, message: "x".repeat(contactLimits.message + 1) }).message).toBe("Message trop long.");
    });
  });

  it("ne valide pas le champ piège (géré par la route API)", () => {
    expect(validateContact({ ...valid, company: "Robot SA" })).toEqual({});
  });
});

describe("contactLimits", () => {
  it("expose des limites cohérentes", () => {
    expect(contactLimits.minMessage).toBeLessThan(contactLimits.message);
    expect(contactLimits.name).toBeGreaterThan(2);
  });
});
