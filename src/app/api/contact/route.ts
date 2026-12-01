/**
 * Rôle : point d'entrée POST /api/contact — envoi du message par e-mail.
 *
 * Service d'envoi : Resend (API HTTP, aucune dépendance à installer).
 * Configuration (fichier .env.local ou variables de l'hébergeur) :
 *   RESEND_API_KEY      clé API Resend
 *   CONTACT_TO_EMAIL    adresse qui reçoit les messages
 *   CONTACT_FROM_EMAIL  expéditeur vérifié chez Resend (optionnel)
 *
 * Tant que ces variables manquent, la route répond 503 « not_configured »
 * et le formulaire affiche un message clair au visiteur.
 */
import { validateContact, type ContactPayload } from "@/lib/contact";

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

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(ip, Date.now())) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  const name = body.name!.trim();
  const email = body.email!.trim();
  const subject = body.subject?.trim() || "Nouveau message depuis le portfolio";
  const message = body.message!.trim();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `[Portfolio] ${subject}`,
      text: `De : ${name} <${email}>\n\n${message}`,
    }),
  });

  if (!response.ok) {
    return Response.json({ error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
