/**
 * Rôle : validation partagée du formulaire de contact.
 *
 * Utilisée à la fois côté client (retour immédiat) et côté serveur (la
 * route API ne fait jamais confiance au navigateur).
 */
export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Champ piège invisible : rempli uniquement par les robots. */
  company?: string;
}

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

export const contactLimits = { name: 80, subject: 120, message: 4000, minMessage: 20 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: Partial<ContactPayload>): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim() ?? "";
  const subject = input.subject?.trim() ?? "";
  const message = input.message?.trim() ?? "";

  if (name.length < 2) errors.name = "Indiquez votre nom.";
  else if (name.length > contactLimits.name) errors.name = "Nom trop long.";

  if (!EMAIL.test(email)) errors.email = "Adresse e-mail invalide.";

  if (subject.length > contactLimits.subject) errors.subject = "Sujet trop long.";

  if (message.length < contactLimits.minMessage)
    errors.message = `Votre message doit contenir au moins ${contactLimits.minMessage} caractères.`;
  else if (message.length > contactLimits.message) errors.message = "Message trop long.";

  return errors;
}
