/**
 * Rôle : point d'entrée POST /api/contact — envoi du message par e-mail.
 *
 * Deux services possibles (le premier configuré est utilisé) :
 *
 * 1. Gmail (SMTP, via nodemailer) — recommandé ici :
 *      GMAIL_USER          adresse Gmail qui envoie (ex. moi@gmail.com)
 *      GMAIL_APP_PASSWORD  « mot de passe d'application » Google (16 caractères)
 * 2. Resend (API HTTP) :
 *      RESEND_API_KEY      clé API Resend
 *      CONTACT_FROM_EMAIL  expéditeur vérifié chez Resend (optionnel)
 *
 *    CONTACT_TO_EMAIL      adresse qui reçoit les messages
 *                          (par défaut : GMAIL_USER si Gmail est utilisé)
 *
 * Tant qu'aucun service n'est configuré, la route répond 503
 * « not_configured » et le formulaire affiche un message clair au visiteur.
 */
import nodemailer from "nodemailer";
import { validateContact, type ContactPayload } from "@/lib/contact";

/* nodemailer a besoin de Node.js (sockets SMTP) : c'est le runtime par
   défaut avec Cache Components, qui interdit l'export `runtime`. */

/* Limitation simple du débit : 5 messages / 10 min par adresse IP
   (mémoire du processus — suffisant pour un portfolio). */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

interface Mail {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** Envoi via le SMTP de Gmail. Lève une erreur en cas d'échec. */
async function sendWithGmail(mail: Mail, user: string, password: string, to: string) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    // Google affiche le mot de passe d'application avec des espaces : on les retire.
    auth: { user, pass: password.replace(/\s+/g, "") },
  });
  await transporter.sendMail({
    // Gmail impose son propre compte comme expéditeur ; le nom affiché aide à trier.
    from: `"Portfolio — ${mail.name.replace(/"/g, "")}" <${user}>`,
    to,
    replyTo: `"${mail.name.replace(/"/g, "")}" <${mail.email}>`,
    subject: `[Portfolio] ${mail.subject}`,
    text: `De : ${mail.name} <${mail.email}>\n\n${mail.message}`,
  });
}

/** Envoi via l'API Resend. Lève une erreur en cas d'échec. */
async function sendWithResend(mail: Mail, apiKey: string, to: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      // `||` et non `??` : une variable présente mais vide doit aussi prendre la valeur par défaut.
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: mail.email,
      subject: `[Portfolio] ${mail.subject}`,
      text: `De : ${mail.name} <${mail.email}>\n\n${mail.message}`,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend ${response.status} : ${await response.text().catch(() => "")}`);
  }
}

export async function POST(request: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = (await request.json()) as Partial<ContactPayload>;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  // Robot détecté : on répond « succès » sans rien envoyer.
  if (body.company) return Response.json({ ok: true });

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) {
    return Response.json({ error: "validation", fields: errors }, { status: 422 });
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailPassword = process.env.GMAIL_APP_PASSWORD;
  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || gmailUser;

  const useGmail = Boolean(gmailUser && gmailPassword);
  if ((!useGmail && !resendKey) || !to) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(ip, Date.now())) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const mail: Mail = {
    name: body.name!.trim(),
    email: body.email!.trim(),
    subject: body.subject?.trim() || "Nouveau message depuis le portfolio",
    message: body.message!.trim(),
  };

  try {
    if (useGmail) await sendWithGmail(mail, gmailUser!, gmailPassword!, to);
    else await sendWithResend(mail, resendKey!, to);
  } catch (error) {
    // Visible dans le terminal / les journaux du serveur, jamais côté visiteur.
    console.error("[contact] Échec de l'envoi :", error);
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
