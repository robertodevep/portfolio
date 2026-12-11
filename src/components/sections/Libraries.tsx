/**
 * Rôle : section dédiée aux bibliothèques réutilisables.
 *
 * 1. Schéma d'écosystème (md+) : comment rnStepForm et Canal Auto
 *    irriguent les applications.
 * 2. Une fiche par bibliothèque, avec son schéma d'intégrations.
 */
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ecosystem, libraries } from "@/data/libraries";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { EcosystemDiagram } from "@/components/libraries/EcosystemDiagram";
import { IntegrationFan } from "@/components/libraries/IntegrationFan";

/** Libellé lisible d'un nœud, pour la description accessible du schéma. */
const labelOf = (id: string) =>
  ecosystem.layers.flatMap((layer) => layer.nodes).find((node) => node.id === id)?.label ?? id;

export function Libraries() {
  return (
    <section id="bibliotheques" aria-labelledby="libraries-title" className="relative overflow-hidden border-y border-line bg-bg-soft/60 py-28 md:py-40">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] opacity-60" />
      <div className="container-page">
        <SectionHeading
          id="libraries-title"
          index="05"
          eyebrow="Bibliothèques"
          title={
            <>
              Écrire une fois, <span className="serif-em text-gradient">intégrer partout.</span>
            </>
          }
          intro="Mes réalisations les plus structurantes ne sont pas des écrans : ce sont des modules partagés. Une correction dans une bibliothèque profite immédiatement à chaque application qui l'intègre."
        />

        {/* Écosystème */}
        <Reveal className="mb-20 hidden rounded-3xl border border-line bg-bg p-6 md:block lg:p-10">
          <EcosystemDiagram />
          <ul className="sr-only">
            {ecosystem.links.map((link) => (
              <li key={`${link.from}-${link.to}`}>
                {labelOf(link.to)} intègre {labelOf(link.from)}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Fiches bibliothèques */}
        <div data-spotlight-group className="grid gap-6 lg:grid-cols-2">
          {libraries.map((library, i) => (
            <Reveal key={library.slug} delay={i * 0.08} className="h-full">
              <article data-spotlight className="group flex h-full flex-col rounded-3xl border border-line bg-bg p-7 transition-colors hover:border-line-strong md:p-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Bibliothèque {i + 1}</span>
                  <VerificationBadge value={library.verification} />
                </div>
                <h3 className="mt-6 text-3xl font-medium tracking-tight text-ink md:text-4xl">{library.name}</h3>
                <p className="mt-2 text-ink-muted">{library.tagline}</p>
                <p className="mt-5 text-pretty leading-relaxed text-ink-muted">{library.summary}</p>
                <p className="mt-5 border-l-2 border-accent/60 pl-3 text-sm text-ink">{library.role}</p>

                <ul className="mt-8 grid gap-2 sm:grid-cols-2">
                  {library.features.slice(0, 4).map((feature) => (
                    <li key={feature} className="flex gap-2 text-sm text-ink-muted">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-accent-2" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-10 rounded-2xl border border-line bg-bg-soft p-5">
                  <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">Intégrée dans</p>
                  <IntegrationFan library={library.name} integrations={library.integrations ?? []} />
                </div>

                <div className="mt-8 flex flex-wrap gap-1.5">
                  {library.stack.slice(0, 6).map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                  ))}
                </div>

                <Link
                  href={`/projets/${library.slug}`}
                  className="mt-auto inline-flex items-center gap-2 pt-10 text-sm font-medium text-ink"
                >
                  Architecture et intégration détaillées
                  <span className="grid size-7 place-items-center rounded-full border border-line-strong transition-[background-color,border-color,color,transform] duration-300 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </span>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
