/**
 * Rôle : projets personnels et académiques issus de GitHub.
 *
 * Présentation volontairement différente des projets professionnels :
 * un index éditorial en lignes (numéro, vignette, description, stack,
 * liens). Seuls des dépôts réellement analysés sont listés, avec leur
 * lien GitHub ; aucune démo non fonctionnelle n'est affichée.
 */
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { personalProjects } from "@/data/personal-projects";
import { site } from "@/data/site";
import { categoryLabels } from "@/lib/projects";
import { pad } from "@/lib/utils";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";

export function PersonalProjects() {
  return (
    <section id="personnels" aria-labelledby="personal-title" className="container-page py-28 md:py-40">
      <SectionHeading
        id="personal-title"
        index="06"
        eyebrow="Projets personnels"
        title={
          <>
            Le laboratoire : <span className="serif-em text-ink-muted">mobile, web, desktop.</span>
          </>
        }
        intro="Projets personnels et académiques publiés sur GitHub. Ils montrent le chemin parcouru : du PHP et du C# vers React, React Native et des architectures full-stack."
      />

      <ol className="border-t border-line">
        {personalProjects.map((project, i) => {
          const repo = project.links?.find((link) => link.kind === "github");
          return (
            <Reveal as="li" key={project.slug} delay={Math.min(i * 0.03, 0.2)}>
              <article className="group relative grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 border-b border-line py-7 transition-colors hover:bg-surface md:grid-cols-[3rem_9rem_1fr_auto] md:items-center md:gap-x-8 md:px-4">
                <span className="font-mono text-xs text-ink-faint transition-colors group-hover:text-accent md:text-sm">{pad(i + 1)}</span>

                <div className="relative col-start-2 hidden aspect-[16/10] overflow-hidden rounded-xl border border-line md:col-start-auto md:block">
                  {/* Rendu à 400 % puis réduit à 25 % : l'illustration garde ses proportions. */}
                  <div className="absolute left-0 top-0 h-[400%] w-[400%] origin-top-left scale-25">
                    <ProjectVisual visual={project.visual} name={project.name} />
                  </div>
                </div>

                <div className="col-start-2 md:col-start-auto">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                    {project.categories.map((c) => categoryLabels[c]).join(" · ")}
                    {project.organization ? ` · ${project.organization}` : ""}
                  </p>
                  <h3 className="mt-2 text-xl font-medium tracking-tight text-ink md:text-2xl">
                    <Link href={`/projets/${project.slug}`} className="transition-colors hover:text-accent">
                      {project.name}
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-ink-muted">{project.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 5).map((tech) => (
                      <Tag key={tech}>{tech}</Tag>
                    ))}
                  </div>
                </div>

                <div className="col-start-2 flex items-center gap-2 md:col-start-auto">
                  <Link
                    href={`/projets/${project.slug}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    Fiche
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                  {repo ? (
                    <a
                      href={repo.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Code source de ${project.name} sur GitHub`}
                      className="grid size-10 place-items-center rounded-full border border-line text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                    >
                      <GitHubIcon className="size-4" />
                    </a>
                  ) : null}
                </div>
              </article>
            </Reveal>
          );
        })}
      </ol>

      {site.social.github.href ? (
        <Reveal className="mt-10">
          <a
            href={site.social.github.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
          >
            <GitHubIcon className="size-4" />
            Tous mes dépôts sur GitHub
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </Reveal>
      ) : null}
    </section>
  );
}
