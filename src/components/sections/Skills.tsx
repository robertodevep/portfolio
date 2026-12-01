/**
 * Rôle : compétences techniques par catégorie.
 *
 * Pas de jauge ni de pourcentage : pour chaque compétence, on affiche les
 * projets du portfolio qui l'utilisent réellement (preuve plutôt que note).
 */
import { skillGroups } from "@/data/skills";
import { getProjectsUsingSkill } from "@/lib/projects";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { pad } from "@/lib/utils";

export function Skills() {
  return (
    <section id="competences" aria-labelledby="skills-title" className="relative border-y border-line bg-bg-soft/60 py-28 md:py-40">
      <div className="container-page">
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Compétences"
          title={
            <>
              Une boîte à outils <span className="serif-em text-ink-muted">éprouvée en production.</span>
            </>
          }
          intro="Pas de jauges arbitraires : sous chaque technologie, les projets de ce portfolio où je l'ai utilisée."
        />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {skillGroups.map((group, groupIndex) => (
            <Reveal key={group.id} delay={groupIndex * 0.06} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border border-line bg-bg p-6 transition-colors hover:border-line-strong">
                <header className="mb-6">
                  <span className="font-mono text-xs text-accent">{pad(groupIndex + 1)}</span>
                  <h3 className="mt-3 text-xl font-medium tracking-tight text-ink">{group.title}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{group.description}</p>
                </header>
                <ul className="mt-auto divide-y divide-line border-t border-line">
                  {group.skills.map((skill) => {
                    const projects = getProjectsUsingSkill(skill);
                    return (
                      <li key={skill} className="group flex items-baseline justify-between gap-4 py-3">
                        <span className="text-[15px] text-ink transition-colors group-hover:text-accent">{skill}</span>
                        {projects.length > 0 ? (
                          <span
                            className="truncate text-right font-mono text-[10px] text-ink-faint"
                            title={projects.map((p) => p.name).join(", ")}
                          >
                            {projects
                              .slice(0, 2)
                              .map((p) => p.name)
                              .join(" · ")}
                            {projects.length > 2 ? ` +${projects.length - 2}` : ""}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
