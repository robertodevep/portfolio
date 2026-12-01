/**
 * Rôle : étiquette technologique (stack, catégorie).
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Tag({ children, className, tone = "default" }: { children: ReactNode; className?: string; tone?: "default" | "accent" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[11px] leading-none tracking-tight",
        tone === "accent" ? "border-accent/40 bg-accent/10 text-accent" : "border-line text-ink-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
