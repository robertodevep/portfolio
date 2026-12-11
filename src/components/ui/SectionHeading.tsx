/**
 * Rôle : en-tête éditorial des sections.
 *
 * Numéro de section en mono + libellé, titre large avec un mot en serif
 * italique (`emphasis`) et une introduction courte.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { GrowLine, Reveal } from "./Reveal";
import { SplitText } from "./SplitText";

interface SectionHeadingProps {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
  id?: string;
}

export function SectionHeading({ index, eyebrow, title, intro, className, id }: SectionHeadingProps) {
  return (
    <header className={cn("mb-14 grid gap-6 md:mb-20 md:grid-cols-12 md:gap-10", className)}>
      <Reveal className="md:col-span-3">
        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
          <span className="text-accent">{index}</span>
          <GrowLine className="block h-px w-10 bg-gradient-to-r from-accent to-line-strong" />
          {eyebrow}
        </p>
      </Reveal>
      <div className="md:col-span-9">
        <h2
          id={id}
          className="text-balance text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-ink sm:text-5xl md:text-6xl"
        >
          <SplitText delay={0.05}>{title}</SplitText>
        </h2>
        {intro ? (
          <Reveal delay={0.35}>
            <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-ink-muted md:text-lg">{intro}</p>
          </Reveal>
        ) : null}
      </div>
    </header>
  );
}
