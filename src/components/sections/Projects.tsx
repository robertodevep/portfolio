"use client";

/**
 * Rôle : galerie des projets professionnels avec filtres.
 *
 * Filtres : Tous · Web · Mobile · Bibliothèques · Tests / QA.
 * Le filtrage est instantané côté client ; les cartes se réorganisent
 * avec une animation de layout (désactivée si reduced-motion).
 * Le nombre de résultats est annoncé aux lecteurs d'écran (aria-live).
 */
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Project, ProjectCategory } from "@/types";
import { projectFilters } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/projects/ProjectCard";

type FilterId = "all" | ProjectCategory;

export function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<FilterId>("all");

  const visible = useMemo(
    () => (filter === "all" ? projects : projects.filter((project) => project.categories.includes(filter))),
    [filter, projects],
  );

  const countFor = (id: FilterId) =>
    id === "all" ? projects.length : projects.filter((project) => project.categories.includes(id)).length;

  return (
    <section id="projets" aria-labelledby="projects-title" className="container-page py-28 md:py-40">
      <SectionHeading
        id="projects-title"
        index="04"
        eyebrow="Projets professionnels"
        title={
          <>
            Des produits réels, <span className="serif-em text-ink-muted">des parcours métier complets.</span>
          </>
        }
        intro="Paiement, collecte, abonnements, support : chaque fiche détaille le contexte, mon rôle exact, les problèmes techniques et ce que j'ai livré."
      />

      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filtrer les projets" className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
          {projectFilters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm transition-colors",
                  selected ? "text-bg" : "text-ink-muted hover:text-ink",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId="project-filter"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                ) : null}
                <span className="relative">
                  {item.label}
                  <span className={cn("ml-1.5 font-mono text-[10px]", selected ? "text-bg/60" : "text-ink-faint")}>
                    {countFor(item.id)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="font-mono text-xs text-ink-faint">
          {visible.length} projet{visible.length > 1 ? "s" : ""}
        </p>
      </div>

      <motion.ul layout data-spotlight-group className="grid grid-flow-row-dense gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => {
            // Cartes larges : projets pro mis en avant, uniquement sans filtre (grille 3 × 4 parfaite).
            const wide = Boolean(project.featured) && project.kind === "professional" && filter === "all";
            return (
              <motion.li
                layout
                key={project.slug}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={cn(wide && "md:col-span-2")}
              >
                <ProjectCard project={project} wide={wide} />
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </section>
  );
}
