/**
 * Rôle : fiche détaillée d'un projet — /projets/<slug>.
 *
 * Toutes les fiches sont générées statiquement au build à partir des
 * fichiers de données (generateStaticParams). Structure :
 *  01 Présentation & contexte · 02 Objectif · 03 Mon rôle
 *  04 Problématiques techniques · 05 Fonctionnalités
 *  06 Architecture & technologies (+ intégrations pour les bibliothèques)
 *  07 Visuels · 08 Résultats & apprentissages
 * Une rubrique sans contenu n'est pas affichée (aucune section vide).
 */
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getAdjacentProjects, getAllProjects, getProjectBySlug, categoryLabels } from "@/lib/projects";
import { pad } from "@/lib/utils";
import { GitHubIcon } from "@/components/ui/BrandIcons";
import { Reveal } from "@/components/ui/Reveal";
import { Tag } from "@/components/ui/Tag";
import { VerificationBadge } from "@/components/ui/VerificationBadge";
import { IntegrationFan } from "@/components/libraries/IntegrationFan";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";
import type { Project } from "@/types";

export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projets/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: `${project.name} — ${project.tagline}`,
    description: project.summary,
    alternates: { canonical: `/projets/${project.slug}` },
    openGraph: { title: project.name, description: project.summary, url: `/projets/${project.slug}`, type: "article" },
  };
}

const kindLabel: Record<Project["kind"], string> = {
  professional: "Projet professionnel",
  library: "Bibliothèque",
  personal: "Projet personnel",
};

const backLink: Record<Project["kind"], { href: string; label: string }> = {
  professional: { href: "/#projets", label: "Projets professionnels" },
  library: { href: "/#bibliotheques", label: "Bibliothèques" },
  personal: { href: "/#personnels", label: "Projets personnels" },
};

export default async function ProjectPage({ params }: PageProps<"/projets/[slug]">) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const { previous, next } = getAdjacentProjects(project.slug);
  const back = backLink[project.kind];

  /* Rubriques : chacune n'est rendue que si elle a du contenu. */
  const sections: Array<{ id: string; title: string; content: ReactNode } | null> = [
    {
      id: "presentation",
      title: "Présentation & contexte",
      content: (
        <>
          <p className="text-xl leading-relaxed text-ink">{project.summary}</p>
          <p>{project.context}</p>
        </>
      ),
    },
    { id: "objectif", title: "Objectif", content: <p>{project.objective}</p> },
    {
      id: "role",
      title: "Mon rôle",
      content: (
        <>
          <p className="border-l-2 border-accent pl-4 text-ink">{project.role}</p>
          {project.contributions.length > 0 ? <BulletList items={project.contributions} /> : null}
        </>
      ),
    },
    {
      id: "problematiques",
      title: "Problématiques techniques",
      content: (
        <>
          <p>{project.problem}</p>
          {project.challenges.length > 0 ? (
            <div className="grid gap-4 pt-2">
              {project.challenges.map((challenge, i) => (
                <div key={challenge.title} className="rounded-2xl border border-line bg-bg-soft p-5 md:p-6">
                  <p className="font-mono text-[11px] text-accent">{pad(i + 1)}</p>
                  <h3 className="mt-2 text-lg font-medium tracking-tight text-ink">{challenge.title}</h3>
                  <p className="mt-2 text-[15px]">{challenge.detail}</p>
                </div>
              ))}
            </div>
          ) : null}
        </>
      ),
    },
    project.features.length > 0
      ? {
          id: "fonctionnalites",
          title: "Fonctionnalités",
          content: (
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {project.features.map((feature, i) => (
                <li key={feature} className="flex gap-3 bg-bg p-4 text-[15px]">
                  <span className="font-mono text-[11px] text-ink-faint">{pad(i + 1)}</span>
                  <span className="text-ink-muted">{feature}</span>
                </li>
              ))}
            </ul>
          ),
        }
      : null,
    {
      id: "architecture",
      title: "Architecture & technologies",
      content: (
        <>
          <div className="flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <Tag key={tech} className="px-3 py-1.5 text-xs">
                {tech}
              </Tag>
            ))}
          </div>
          {project.integrations && project.integrations.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-line bg-bg-soft p-5 md:p-6">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">
                Intégrations dans les applications
              </p>
              <IntegrationFan library={project.name} integrations={project.integrations} />
            </div>
          ) : null}
        </>
      ),
    },
    {
      id: "visuels",
      title: project.images?.length ? "Captures d'écran" : "Visuels",
      content: project.images?.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {project.images.map((image) => (
            <figure key={image.src} className="overflow-hidden rounded-2xl border border-line bg-bg-soft">
              <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 1024px) 40vw, 100vw" className="h-auto w-full" />
              {image.caption ? <figcaption className="p-3 text-xs text-ink-faint">{image.caption}</figcaption> : null}
            </figure>
          ))}
        </div>
      ) : (
        <p className="text-sm">
          {project.kind === "personal"
            ? "Les visuels de cette fiche sont des illustrations générées à partir des écrans du projet. Le code source est consultable sur GitHub."
            : "Projet d'entreprise : les captures ne sont pas publiées pour préserver la confidentialité des données et des clients. L'illustration ci-dessus reprend la structure des écrans principaux."}
        </p>
      ),
    },
    project.results.length + project.learnings.length > 0
      ? {
          id: "resultats",
          title: "Résultats & apprentissages",
          content: (
            <div className="grid gap-6 sm:grid-cols-2">
              {project.results.length > 0 ? (
                <div>
                  <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">Résultats</h3>
                  <BulletList items={project.results} />
                </div>
              ) : null}
              {project.learnings.length > 0 ? (
                <div>
                  <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-faint">Apprentissages</h3>
                  <BulletList items={project.learnings} />
                </div>
              ) : null}
            </div>
          ),
        }
      : null,
  ];
  const visibleSections = sections.filter((section) => section !== null);

  return (
    <article className="pb-24 pt-28 md:pt-36">
      {/* En-tête */}
      <header className="container-page">
        <Link
          href={back.href}
          className="group inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden />
          {back.label}
        </Link>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
              <span className="text-accent">{kindLabel[project.kind]}</span>
              {" · "}
              {project.categories
                .filter((c) => !(project.kind === "library" && c === "library"))
                .map((c) => categoryLabels[c])
                .join(" · ")}
            </p>
            <h1 className="mt-5 text-balance text-5xl font-medium leading-[0.98] tracking-[-0.045em] text-ink md:text-7xl">
              {project.name}
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-xl text-ink-muted md:text-2xl">
              <span className="serif-em">{project.tagline}</span>
            </p>
          </div>

          <dl className="grid content-end gap-5 border-l border-line pl-6 text-sm lg:col-span-4">
            <MetaItem label="Rôle">{project.role}</MetaItem>
            {project.organization ? <MetaItem label="Contexte">{project.organization}</MetaItem> : null}
            <MetaItem label="Période">{project.period ?? <span className="text-ink-faint">À compléter</span>}</MetaItem>
            <MetaItem label="Sources">
              <VerificationBadge value={project.verification} withDescription />
            </MetaItem>
          </dl>
        </div>

        {project.links && project.links.length > 0 ? (
          <div className="mt-10 flex flex-wrap gap-3">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm text-ink transition-colors hover:border-ink hover:bg-surface-strong"
              >
                {link.kind === "github" ? <GitHubIcon className="size-4" /> : null}
                {link.label}
                <ArrowUpRight className="size-3.5 text-ink-faint" aria-hidden />
              </a>
            ))}
          </div>
        ) : null}
      </header>

      {/* Visuel principal */}
      <Reveal className="container-page mt-14">
        <div className="group aspect-[16/10] overflow-hidden rounded-3xl border border-line md:aspect-[21/9]">
          <ProjectVisual visual={project.visual} name={project.name} />
        </div>
      </Reveal>

      {/* Contenu + sommaire */}
      <div className="container-page mt-20 grid gap-12 lg:grid-cols-12">
        <nav aria-label="Sommaire de la fiche" className="hidden lg:col-span-3 lg:block">
          <ol className="sticky top-28 space-y-1 border-l border-line">
            {visibleSections.map((section, i) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm text-ink-muted transition-colors hover:border-accent hover:text-ink"
                >
                  <span className="font-mono text-[11px] text-ink-faint">{pad(i + 1)}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-20 lg:col-span-8 lg:col-start-5">
          {visibleSections.map((section, i) => (
            <Reveal key={section.id}>
              <section id={section.id} aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`} className="flex items-baseline gap-4 text-2xl font-medium tracking-tight text-ink md:text-3xl">
                  <span className="font-mono text-xs text-accent">{pad(i + 1)}</span>
                  {section.title}
                </h2>
                <div className="mt-6 space-y-5 text-pretty text-base leading-relaxed text-ink-muted md:text-[17px]">
                  {section.content}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Navigation entre fiches */}
      <nav aria-label="Autres projets" className="container-page mt-28 grid gap-4 border-t border-line pt-10 sm:grid-cols-2">
        {previous ? <AdjacentLink project={previous} direction="previous" /> : <span />}
        {next ? <AdjacentLink project={next} direction="next" /> : null}
      </nav>
    </article>
  );
}

/* ------------------------------------------------------------------ */

function MetaItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">{label}</dt>
      <dd className="mt-1.5 text-ink">{children}</dd>
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-2.5 h-px w-3 shrink-0 bg-accent" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function AdjacentLink({ project, direction }: { project: Project; direction: "previous" | "next" }) {
  const isNext = direction === "next";
  return (
    <Link
      href={`/projets/${project.slug}`}
      className={`group flex flex-col gap-2 rounded-2xl border border-line p-6 transition-colors hover:border-line-strong hover:bg-surface ${isNext ? "sm:items-end sm:text-right" : ""}`}
    >
      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">
        {!isNext ? <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden /> : null}
        {isNext ? "Projet suivant" : "Projet précédent"}
        {isNext ? <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /> : null}
      </span>
      <span className="text-2xl font-medium tracking-tight text-ink">{project.name}</span>
      <span className="text-sm text-ink-muted">{project.tagline}</span>
    </Link>
  );
}
