"use client";

/**
 * Rôle : schéma de l'écosystème des bibliothèques.
 *
 * Trois couches : socle (rnStepForm) → modules métier (Canal Auto,
 * Assurance) → applications. Survoler ou focaliser un nœud met en
 * évidence ses liens. Les nœuds qui ont une fiche sont des liens.
 *
 * Les coordonnées sont exprimées dans un repère 900 × 420 ; les nœuds HTML
 * sont positionnés en pourcentage de ce repère, les liaisons sont tracées
 * en SVG dans le même repère → le schéma reste aligné à toute largeur.
 */
import Link from "next/link";
import { useState } from "react";
import { ecosystem, type EcosystemNode } from "@/data/libraries";
import { cn } from "@/lib/utils";

const W = 900;
const H = 420;
/** Demi-largeur d'un nœud dans le repère (17 % de 900 / 2). */
const HALF = 76;

/** Positions de mise en page (concernent la présentation, pas les données). */
const positions: Record<string, { x: number; y: number }> = {
  "rn-step-form": { x: 135, y: 210 },
  "canal-auto": { x: 450, y: 76 },
  assurance: { x: 450, y: 344 },
  afrikpay: { x: 765, y: 59 },
  afrikoss: { x: 765, y: 160 },
  afrikeuro: { x: 765, y: 261 },
  nofia: { x: 765, y: 361 },
};

const layerX = [135, 450, 765];


export function EcosystemDiagram() {
  const [hovered, setHovered] = useState<string | null>(null);

  const nodes: Array<EcosystemNode & { layer: number }> = ecosystem.layers.flatMap((layer, layerIndex) =>
    layer.nodes.map((node) => ({ ...node, layer: layerIndex })),
  );

  const isLinkActive = (from: string, to: string) => hovered === null || hovered === from || hovered === to;
  const isNodeActive = (id: string) =>
    hovered === null ||
    hovered === id ||
    ecosystem.links.some((l) => (l.from === hovered && l.to === id) || (l.to === hovered && l.from === id));

  return (
    <figure className="relative">
      <div className="relative aspect-[900/420] w-full">
        {/* Liaisons */}
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="eco-link" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor="var(--accent-2)" />
              <stop offset="100%" stopColor="var(--accent)" />
            </linearGradient>
          </defs>
          {layerX.map((x) => (
            <line key={x} x1={x} x2={x} y1={14} y2={H - 30} stroke="var(--line)" strokeDasharray="2 6" />
          ))}
          {ecosystem.links.map((link) => {
            const a = positions[link.from];
            const b = positions[link.to];
            if (!a || !b) return null;
            const x1 = a.x + HALF;
            const x2 = b.x - HALF;
            const mid = (x1 + x2) / 2;
            const d = `M ${x1} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${x2} ${b.y}`;
            const active = isLinkActive(link.from, link.to);
            return (
              <g key={`${link.from}-${link.to}`} className="transition-opacity duration-300" opacity={active ? 1 : 0.12}>
                <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth={1} />
                <path
                  d={d}
                  fill="none"
                  stroke="url(#eco-link)"
                  strokeWidth={1.5}
                  strokeDasharray="4 8"
                  className="animate-dash"
                />
                <circle cx={x2} cy={b.y} r={3} fill="var(--accent)" />
              </g>
            );
          })}
        </svg>

        {/* Nœuds */}
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          const active = isNodeActive(node.id);
          const isFoundation = node.layer === 0;
          const className = cn(
            "absolute flex w-[17%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-[opacity,border-color,background-color,transform] duration-300",
            isFoundation ? "border-accent-2/60 bg-bg" : "border-line-strong bg-bg",
            active ? "opacity-100" : "opacity-30",
            hovered === node.id && "scale-[1.04] border-accent",
          );
          const style = { left: `${(pos.x / W) * 100}%`, top: `${(pos.y / H) * 100}%` };
          const content = (
            <>
              <span className="text-[13px] font-medium tracking-tight text-ink lg:text-sm">{node.label}</span>
              <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-ink-faint">
                {ecosystem.layers[node.layer]?.label}
              </span>
            </>
          );
          const handlers = {
            onMouseEnter: () => setHovered(node.id),
            onMouseLeave: () => setHovered(null),
            onFocus: () => setHovered(node.id),
            onBlur: () => setHovered(null),
          };
          return node.slug ? (
            <Link key={node.id} href={`/projets/${node.slug}`} style={style} className={cn(className, "hover:bg-bg-soft")} {...handlers}>
              {content}
            </Link>
          ) : (
            <div key={node.id} style={style} className={className} tabIndex={0} {...handlers}>
              {content}
            </div>
          );
        })}
      </div>

      <figcaption className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-ink-faint">
        <span>Une flèche = « dépend de ». Survolez un nœud pour isoler ses intégrations.</span>
        <span className="flex gap-6">
          {ecosystem.layers.map((layer) => (
            <span key={layer.id}>{layer.label}</span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
