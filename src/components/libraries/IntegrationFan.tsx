/**
 * Rôle : schéma compact « bibliothèque → applications intégratrices ».
 *
 * Une colonne vertébrale relie la bibliothèque à chaque application.
 * Lisible sur mobile (contrairement au grand schéma d'écosystème).
 * Chaque intégration indique son niveau de vérification.
 */
import { Package } from "lucide-react";
import type { Integration } from "@/types";
import { cn } from "@/lib/utils";

const dot: Record<Integration["verification"], string> = {
  verified: "bg-accent-2",
  partial: "bg-accent",
  declared: "bg-ink-faint",
};

const hint: Record<Integration["verification"], string> = {
  verified: "constaté dans le code",
  partial: "partiellement constaté",
  declared: "déclaré",
};

export function IntegrationFan({ library, integrations }: { library: string; integrations: Integration[] }) {
  return (
    <div>
      <div className="inline-flex items-center gap-2 rounded-xl border border-accent/50 bg-accent/10 px-3 py-2">
        <Package className="size-4 text-accent" aria-hidden />
        <span className="font-mono text-xs text-ink">{library}</span>
      </div>
      <ul className="relative ml-5 pt-3">
        {integrations.map((integration) => (
          <li
            key={integration.app}
            className="relative flex items-center gap-3 py-2 pl-6 before:absolute before:left-0 before:top-0 before:h-full before:w-px before:bg-line-strong last:before:h-1/2 first:before:-top-3 first:before:h-[calc(100%+0.75rem)] last:first:before:h-[calc(50%+0.75rem)]"
          >
            <span aria-hidden className="absolute left-0 top-1/2 h-px w-5 bg-line-strong" />
            <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-lg border border-line bg-bg px-3 py-2">
              <span className="text-sm font-medium text-ink">{integration.app}</span>
              <span className="flex items-center gap-2 text-xs text-ink-muted">
                {integration.note}
                <span className={cn("size-1.5 shrink-0 rounded-full", dot[integration.verification])} title={hint[integration.verification]} aria-hidden />
                <span className="sr-only">({hint[integration.verification]})</span>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
