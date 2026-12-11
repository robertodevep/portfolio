/**
 * Rôle : carte d'un projet dans la galerie.
 *
 * Toute la carte est cliquable (lien étiré sur le titre), mais un seul
 * lien est exposé aux lecteurs d'écran et au clavier.
 * Les projets `featured` adoptent une mise en page large.
 */
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { Project } from "@/types";
import { categoryLabels } from "@/lib/projects";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";

export function ProjectCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  const extraStack = project.stack.length - 4;

  return (
    <article
      data-spotlight
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-bg-soft transition-[border-color,transform] duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong",
        wide && "lg:flex-row",
      )}
    >
      <div className={cn("relative aspect-[16/10] overflow-hidden border-b border-line", wide && "lg:aspect-auto lg:w-[55%] lg:border-b-0 lg:border-r")}>
        <div className="absolute inset-0 transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.04]">
          <ProjectVisual visual={project.visual} name={project.name} compact={!wide} />
        </div>
        <span className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          {project.categories.map((category) => (
            <span key={category} className="glass rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              {categoryLabels[category]}
            </span>
          ))}
        </span>
      </div>

      <div className={cn("flex flex-1 flex-col p-6 md:p-7", wide && "lg:justify-center lg:p-10")}>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">
          {project.organization ?? "Projet personnel"}
          {project.period ? ` · ${project.period}` : ""}
        </p>
        <h3 className={cn("mt-3 font-medium tracking-tight text-ink", wide ? "text-3xl md:text-4xl" : "text-2xl")}>
          <Link
            href={`/projets/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {project.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink-muted">{project.tagline}</p>
        <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink-muted">{project.summary}</p>

        <p className="mt-5 border-l-2 border-accent/60 pl-3 text-sm text-ink">
          <span className="sr-only">Mon rôle : </span>
          {project.role}
        </p>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
          {extraStack > 0 ? <Tag>+{extraStack}</Tag> : null}
        </div>

        <span aria-hidden className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink">
          Détails
          <span className="grid size-7 place-items-center rounded-full border border-line-strong transition-[background-color,border-color,color,transform] duration-300 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
            <ArrowUpRight className="size-3.5" />
          </span>
        </span>
      </div>
    </article>
  );
}
