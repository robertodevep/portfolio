/**
 * Rôle : illustration générée d'un projet (sans capture d'écran réelle).
 *
 * Pourquoi : les applications professionnelles contiennent des données
 * confidentielles ; plutôt que d'exposer des captures ou d'en inventer,
 * chaque projet est représenté par une interface abstraite à sa couleur,
 * avec les vrais noms de ses écrans / modules.
 *
 * Variantes : phone · browser · package · checklist · desktop.
 * L'accent du projet est passé via la variable CSS `--pa`.
 * Les animations au survol s'activent avec la classe `group` du parent.
 */
import { Check, Package } from "lucide-react";
import type { CSSProperties } from "react";
import type { ProjectVisual as Visual } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectVisualProps {
  visual: Visual;
  name: string;
  className?: string;
  /** Version compacte pour les petites cartes. */
  compact?: boolean;
}

export function ProjectVisual({ visual, name, className, compact = false }: ProjectVisualProps) {
  const style = { "--pa": visual.accent } as CSSProperties;
  return (
    <div
      role="img"
      aria-label={`Illustration de ${name} : ${visual.screens.join(", ")}`}
      style={style}
      className={cn("relative isolate h-full w-full overflow-hidden bg-bg-soft", className)}
    >
      {/* Halo coloré + trame */}
      <div
        aria-hidden
        className="absolute -inset-1/4 -z-10 opacity-60 transition-opacity duration-700 group-hover:opacity-90"
        style={{ background: "radial-gradient(45% 45% at 50% 60%, color-mix(in oklab, var(--pa) 32%, transparent), transparent 70%)" }}
      />
      <div aria-hidden className="bg-grid absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]" />

      {visual.variant === "phone" && <Phones screens={visual.screens} compact={compact} />}
      {visual.variant === "browser" && <BrowserWindow screens={visual.screens} />}
      {visual.variant === "package" && <PackageStack screens={visual.screens} name={name} />}
      {visual.variant === "checklist" && <Checklist screens={visual.screens} />}
      {visual.variant === "desktop" && <DesktopWindow screens={visual.screens} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Éléments de base                                                     */
/* ------------------------------------------------------------------ */

function Line({ w, strong = false }: { w: string; strong?: boolean }) {
  return <span className={cn("block h-1.5 rounded-full", strong ? "bg-ink/25" : "bg-ink/10")} style={{ width: w }} />;
}

function AccentBlock({ className }: { className?: string }) {
  return (
    <span
      className={cn("block rounded-lg", className)}
      style={{ background: "linear-gradient(135deg, var(--pa), color-mix(in oklab, var(--pa) 45%, transparent))" }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Mobile : deux téléphones superposés                                  */
/* ------------------------------------------------------------------ */

function PhoneScreen({ label }: { label: string }) {
  return (
    <div className="flex h-full flex-col gap-2.5 p-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8px] uppercase tracking-wider text-ink-muted">{label}</span>
        <span className="size-3 rounded-full bg-ink/15" />
      </div>
      <AccentBlock className="h-14 w-full opacity-90" />
      <div className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex aspect-square items-center justify-center rounded-md border border-line bg-surface-strong">
            <span className="size-2 rounded-full" style={{ background: "var(--pa)", opacity: 0.4 + i * 0.2 }} />
          </span>
        ))}
      </div>
      <div className="mt-1 space-y-2">
        {["78%", "56%", "66%"].map((w) => (
          <div key={w} className="flex items-center gap-2">
            <span className="size-4 shrink-0 rounded-md bg-ink/10" />
            <div className="flex-1 space-y-1">
              <Line w={w} strong />
              <Line w="40%" />
            </div>
          </div>
        ))}
      </div>
      <span className="mt-auto block h-6 rounded-full" style={{ background: "var(--pa)" }} />
    </div>
  );
}

function PhoneFrame({ label, className }: { label: string; className?: string }) {
  return (
    <div
      className={cn(
        "absolute aspect-[9/19] rounded-[1.6rem] border border-line-strong bg-bg p-1 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] transition-transform duration-700 ease-out-expo",
        className,
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[1.3rem] border border-line bg-bg-soft">
        <span className="absolute left-1/2 top-1.5 h-1 w-8 -translate-x-1/2 rounded-full bg-ink/15" />
        <div className="h-full pt-3">
          <PhoneScreen label={label} />
        </div>
      </div>
    </div>
  );
}

function Phones({ screens, compact }: { screens: string[]; compact: boolean }) {
  return (
    <div className="absolute inset-0">
      {!compact && screens[1] ? (
        <PhoneFrame
          label={screens[1]}
          className="left-[56%] top-[16%] w-[34%] rotate-[8deg] opacity-80 group-hover:translate-x-2 group-hover:rotate-[10deg]"
        />
      ) : null}
      <PhoneFrame
        label={screens[0] ?? ""}
        className={cn(
          "top-[10%] w-[36%] -rotate-[4deg] group-hover:-translate-y-2 group-hover:-rotate-[2deg]",
          compact ? "left-[32%]" : "left-[22%]",
        )}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Web : fenêtre de navigateur                                          */
/* ------------------------------------------------------------------ */

function BrowserWindow({ screens }: { screens: string[] }) {
  return (
    <div className="absolute inset-x-[8%] top-[20%] bottom-[-8%] rounded-xl border border-line-strong bg-bg shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 rounded-full bg-ink/15" />
        ))}
        <span className="ml-3 h-3.5 flex-1 rounded-full bg-surface-strong" />
      </div>
      <div className="grid h-full grid-cols-[28%_1fr]">
        <div className="space-y-2 border-r border-line p-3">
          {screens.map((screen, i) => (
            <span
              key={screen}
              className={cn(
                "block truncate rounded-md px-2 py-1 font-mono text-[9px]",
                i === 0 ? "text-bg" : "text-ink-muted",
              )}
              style={i === 0 ? { background: "var(--pa)" } : undefined}
            >
              {screen}
            </span>
          ))}
        </div>
        <div className="space-y-3 p-3">
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-1.5 rounded-lg border border-line p-2">
                <Line w="50%" />
                <span className="block h-2.5 w-3/4 rounded-full" style={{ background: "var(--pa)", opacity: 0.35 + i * 0.25 }} />
              </div>
            ))}
          </div>
          <div className="flex h-16 items-end gap-1.5 rounded-lg border border-line p-2">
            {[40, 64, 52, 80, 58, 92, 70, 86].map((h, i) => (
              <span
                key={i}
                className="flex-1 origin-bottom rounded-sm transition-transform duration-700 group-hover:scale-y-110"
                style={{ height: `${h}%`, background: "var(--pa)", opacity: 0.25 + (i % 3) * 0.25 }}
              />
            ))}
          </div>
          <div className="space-y-2">
            <Line w="90%" strong />
            <Line w="72%" />
            <Line w="80%" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bibliothèque : module empilé + étapes                                */
/* ------------------------------------------------------------------ */

function PackageStack({ screens, name }: { screens: string[]; name: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center pt-12">
      <div className="relative w-[64%] max-w-md">
        {/* couches empilées */}
        {[2, 1].map((layer) => (
          <div
            key={layer}
            aria-hidden
            className="absolute inset-x-0 h-full rounded-2xl border border-line bg-bg-soft transition-transform duration-700 ease-out-expo"
            style={{ transform: `translateY(${layer * 12}px) scale(${1 - layer * 0.05})`, opacity: 1 - layer * 0.3 }}
          />
        ))}
        <div className="relative rounded-2xl border border-line-strong bg-bg p-4 shadow-[0_30px_60px_-25px_rgb(0_0_0/0.7)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
          <div className="mb-4 flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg" style={{ background: "var(--pa)" }}>
              <Package className="size-3.5 text-bg" aria-hidden />
            </span>
            <span className="font-mono text-[11px] text-ink">{name}</span>
          </div>
          <ol className="flex items-center gap-2">
            {screens.map((screen, i) => (
              <li key={screen} className="flex flex-1 items-center gap-2">
                <span
                  className="grid size-5 shrink-0 place-items-center rounded-full border font-mono text-[9px]"
                  style={
                    i === 0
                      ? { background: "var(--pa)", borderColor: "var(--pa)", color: "var(--bg)" }
                      : { borderColor: "var(--line-strong)", color: "var(--ink-muted)" }
                  }
                >
                  {i + 1}
                </span>
                {i < screens.length - 1 ? <span className="h-px flex-1 bg-line-strong" /> : null}
              </li>
            ))}
          </ol>
          <div className="mt-2 flex justify-between gap-2">
            {screens.map((screen) => (
              <span key={screen} className="truncate font-mono text-[9px] text-ink-muted">
                {screen}
              </span>
            ))}
          </div>
          <div className="mt-4 space-y-2">
            <span className="block h-7 rounded-lg border border-line bg-surface-strong" />
            <span className="block h-7 rounded-lg border border-line bg-surface-strong" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* QA : liste de vérifications                                          */
/* ------------------------------------------------------------------ */

function Checklist({ screens }: { screens: string[] }) {
  const rows = [...screens, "Re-test", "Rapport"];
  return (
    <div className="absolute inset-x-[14%] top-[22%] mx-auto max-w-lg rounded-2xl border border-line-strong bg-bg p-4 shadow-[0_30px_60px_-25px_rgb(0_0_0/0.7)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
      <ul className="space-y-2.5">
        {rows.map((row, i) => (
          <li key={row} className="flex items-center gap-3">
            <span
              className="grid size-5 place-items-center rounded-md border"
              style={i < 3 ? { background: "var(--pa)", borderColor: "var(--pa)" } : { borderColor: "var(--line-strong)" }}
            >
              {i < 3 ? <Check className="size-3 text-bg" strokeWidth={3} aria-hidden /> : null}
            </span>
            <span className="font-mono text-[10px] text-ink-muted">{row}</span>
            <span className="ml-auto h-1.5 w-12 rounded-full bg-ink/10" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop : fenêtre d'application                                      */
/* ------------------------------------------------------------------ */

function DesktopWindow({ screens }: { screens: string[] }) {
  return (
    <div className="absolute inset-x-[10%] top-[22%] bottom-[6%] overflow-hidden rounded-md border border-line-strong bg-bg shadow-[0_30px_60px_-25px_rgb(0_0_0/0.7)] transition-transform duration-700 ease-out-expo group-hover:-translate-y-2">
      <div className="flex items-center justify-between px-3 py-1.5" style={{ background: "var(--pa)" }}>
        <span className="font-mono text-[9px] text-bg">{screens[0]}</span>
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 bg-bg/40" />
          ))}
        </span>
      </div>
      <div className="flex gap-3 border-b border-line px-3 py-1.5">
        {screens.map((screen) => (
          <span key={screen} className="font-mono text-[9px] text-ink-muted">
            {screen}
          </span>
        ))}
      </div>
      <div className="divide-y divide-line">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="grid grid-cols-4 gap-3 px-3 py-2">
            <Line w="80%" strong={row === 0} />
            <Line w="60%" />
            <Line w="70%" />
            <Line w="40%" />
          </div>
        ))}
      </div>
    </div>
  );
}
