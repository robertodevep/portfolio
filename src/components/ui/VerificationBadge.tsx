/**
 * Rôle : indiquer honnêtement l'origine des informations d'un projet
 * (vérifié dans le code / partiel / en cours de documentation).
 */
import { verificationLabels } from "@/lib/projects";
import type { Verification } from "@/types";
import { cn } from "@/lib/utils";

const dot: Record<Verification, string> = {
  verified: "bg-accent-2",
  partial: "bg-accent",
  declared: "bg-ink-faint",
};

export function VerificationBadge({ value, withDescription = false }: { value: Verification; withDescription?: boolean }) {
  const { label, description } = verificationLabels[value];
  return (
    <span className="inline-flex flex-col gap-1">
      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
        <span className={cn("size-1.5 rounded-full", dot[value])} aria-hidden />
        {label}
      </span>
      {withDescription ? <span className="text-xs text-ink-faint">{description}</span> : null}
    </span>
  );
}
