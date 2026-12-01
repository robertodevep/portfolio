"use client";

/**
 * Rôle : formulaire de contact fonctionnel.
 *
 * - validation immédiate (mêmes règles que le serveur, src/lib/contact.ts) ;
 * - erreurs reliées aux champs (aria-invalid / aria-describedby) ;
 * - état d'envoi, succès, erreur, et cas « service non configuré » ;
 * - champ piège invisible contre les robots.
 */
import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { contactLimits, validateContact, type ContactErrors, type ContactPayload } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

type Status = "idle" | "sending" | "success" | "error" | "not_configured" | "rate_limited";

const emptyForm: ContactPayload = { name: "", email: "", subject: "", message: "", company: "" };

const statusMessages: Record<Exclude<Status, "idle" | "sending">, { title: string; text: string }> = {
  success: { title: "Message envoyé", text: "Merci ! Je vous réponds dans les meilleurs délais." },
  error: { title: "Envoi impossible", text: "Une erreur est survenue. Réessayez dans un instant ou contactez-moi via GitHub." },
  not_configured: {
    title: "Envoi bientôt disponible",
    text: "Le service d'envoi n'est pas encore configuré. En attendant, contactez-moi via les liens ci-contre.",
  },
  rate_limited: { title: "Trop de messages", text: "Merci de patienter quelques minutes avant un nouvel envoi." },
};

export function ContactForm() {
  const formId = useId();
  const [form, setForm] = useState<ContactPayload>(emptyForm);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const update = (field: keyof ContactPayload, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched) setErrors(validateContact(next));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    const found = validateContact(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      // Place le focus sur le premier champ en erreur.
      const first = Object.keys(found)[0];
      document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setStatus("success");
        setForm(emptyForm);
        setTouched(false);
        return;
      }
      const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };
      if (data.error === "validation" && data.fields) {
        setErrors(data.fields);
        setStatus("idle");
      } else if (data.error === "not_configured") setStatus("not_configured");
      else if (data.error === "rate_limited") setStatus("rate_limited");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const field = (name: keyof ContactPayload) => ({
    id: `${formId}-${name}`,
    name,
    value: form[name] ?? "",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });

  const inputClass = (name: keyof ContactPayload) =>
    cn(
      "w-full rounded-xl border bg-bg px-4 py-3.5 text-[15px] text-ink placeholder:text-ink-faint transition-colors focus:border-accent focus:outline-none focus-visible:outline-none",
      errors[name] ? "border-red-400/70" : "border-line hover:border-line-strong",
    );

  const feedback = status !== "idle" && status !== "sending" ? statusMessages[status] : null;

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5" aria-describedby={feedback ? `${formId}-status` : undefined}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nom" htmlFor={`${formId}-name`} error={errors.name} errorId={`${formId}-name-error`}>
          <input
            {...field("name")}
            type="text"
            autoComplete="name"
            maxLength={contactLimits.name}
            placeholder="Votre nom"
            onChange={(e) => update("name", e.target.value)}
            className={inputClass("name")}
          />
        </Field>
        <Field label="E-mail" htmlFor={`${formId}-email`} error={errors.email} errorId={`${formId}-email-error`}>
          <input
            {...field("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="vous@entreprise.com"
            onChange={(e) => update("email", e.target.value)}
            className={inputClass("email")}
          />
        </Field>
      </div>

      <Field label="Sujet" optional htmlFor={`${formId}-subject`} error={errors.subject} errorId={`${formId}-subject-error`}>
        <input
          {...field("subject")}
          type="text"
          maxLength={contactLimits.subject}
          placeholder="Opportunité, projet, collaboration…"
          onChange={(e) => update("subject", e.target.value)}
          className={inputClass("subject")}
        />
      </Field>

      <Field label="Message" htmlFor={`${formId}-message`} error={errors.message} errorId={`${formId}-message-error`}>
        <textarea
          {...field("message")}
          rows={6}
          maxLength={contactLimits.message}
          placeholder="Parlez-moi de votre besoin, de votre équipe ou de votre projet."
          onChange={(e) => update("message", e.target.value)}
          className={cn(inputClass("message"), "resize-y")}
        />
      </Field>

      {/* Piège à robots : invisible et ignoré par les technologies d'assistance. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${formId}-company`}>Société</label>
        <input id={`${formId}-company`} name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => update("company", e.target.value)} />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
              Envoi en cours…
            </>
          ) : (
            <>
              Envoyer le message
              <Send className="size-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden />
            </>
          )}
        </Button>
        <p className="text-xs text-ink-faint">Vos informations servent uniquement à vous répondre.</p>
      </div>

      <div id={`${formId}-status`} role="status" aria-live="polite">
        <AnimatePresence>
          {feedback ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "flex gap-3 rounded-xl border p-4",
                status === "success" ? "border-accent-2/40 bg-accent-2/10" : "border-line-strong bg-surface-strong",
              )}
            >
              {status === "success" ? (
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-accent-2" aria-hidden />
              ) : (
                <CircleAlert className="mt-0.5 size-5 shrink-0 text-ink-muted" aria-hidden />
              )}
              <div>
                <p className="text-sm font-medium text-ink">{feedback.title}</p>
                <p className="mt-1 text-sm text-ink-muted">{feedback.text}</p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  optional = false,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between text-sm text-ink">
        {label}
        {optional ? <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">Optionnel</span> : null}
      </label>
      {children}
      {error ? (
        <p id={errorId} className="mt-2 text-xs text-red-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}
