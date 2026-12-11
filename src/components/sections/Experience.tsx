"use client";

/**
 * Rôle : timeline du parcours professionnel + formation.
 *
 * Les missions sont classées en trois natures (développement frontend,
 * conception de bibliothèques, assurance qualité). Le sélecteur met en
 * évidence une nature pour distinguer clairement ces rôles.
 */
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { education, experiences, tracks } from "@/data/experience";
import type { ExperienceMission } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

type Track = ExperienceMission["track"];

const trackColor: Record<Track, string> = {
  frontend: "var(--accent)",
  library: "var(--accent-2)",
  qa: "#f2b84b",
  fullstack: "var(--ink-faint)",
};

const filters: Array<{ id: "all" | Track; label: string }> = [
  { id: "all", label: "Tout" },
  { id: "frontend", label: tracks.frontend.short },
  { id: "library", label: tracks.library.short },
  { id: "qa", label: tracks.qa.short },
];

export function Experience() {
  const [filter, setFilter] = useState<"all" | Track>("all");

  /* La ligne de la timeline se remplit au fil du défilement. */
  const timelineRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ["start 75%", "end 60%"] });
  const lineProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  return (
    <section id="parcours" aria-labelledby="experience-title" className="container-page py-28 md:py-40">
      <SectionHeading
        id="experience-title"
        index="03"
        eyebrow="Parcours"
        title={
          <>
            Développer, mutualiser, <span className="serif-em text-ink-muted">vérifier.</span>
          </>
        }
        intro="Trois façons de contribuer à un produit, que je distingue clairement : le développement frontend, la conception de bibliothèques et l'assurance qualité."
      />

      {/* Sélecteur de nature de mission */}
      <div role="group" aria-label="Filtrer les missions par nature" className="mb-12 flex flex-wrap gap-2">
        {filters.map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setFilter(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors",
                selected ? "border-ink bg-ink text-bg" : "border-line text-ink-muted hover:border-line-strong hover:text-ink",
              )}
            >
              {item.id !== "all" ? (
                <span className="size-2 rounded-full" style={{ background: trackColor[item.id] }} aria-hidden />
              ) : null}
              {item.id === "all" ? item.label : tracks[item.id].label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-16 lg:grid-cols-12 lg:gap-10">
        {/* Expériences */}
        <ol ref={timelineRef} className="relative space-y-16 lg:col-span-8">
          <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-line" />
          <motion.span
            aria-hidden
            style={{ scaleY: lineProgress, originY: 0 }}
            className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-accent via-accent-2 to-accent shadow-[0_0_12px_var(--accent)]"
          />
          {experiences.map((experience) => (
            <Reveal as="li" key={experience.id} className="relative pl-10">
              <motion.span
                aria-hidden
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -25% 0px" }}
                transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.15 }}
                className="absolute left-0 top-1.5 grid size-[15px] place-items-center rounded-full border border-accent bg-bg shadow-[0_0_0_4px_var(--glow)]"
              >
                <span className="size-[5px] rounded-full bg-accent" />
              </motion.span>

              <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-faint">{experience.period}</p>
              <h3 className="mt-3 text-2xl font-medium tracking-tight text-ink md:text-3xl">
                {experience.title}
              </h3>
              <p className="mt-1 text-ink-muted">
                {experience.organization} <span className="text-ink-faint">· {experience.location}</span>
              </p>
              <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-ink-muted">{experience.description}</p>

              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {experience.missions.map((mission) => {
                  const dimmed = filter !== "all" && filter !== mission.track;
                  return (
                    <motion.li
                      key={mission.projectSlug}
                      animate={{ opacity: dimmed ? 0.28 : 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Link
                        href={`/projets/${mission.projectSlug}`}
                        tabIndex={dimmed ? -1 : undefined}
                        data-spotlight
                        className="group flex h-full items-start gap-3 rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-line-strong hover:bg-surface-strong"
                      >
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full"
                          style={{ background: trackColor[mission.track] }}
                          aria-hidden
                        />
                        <span className="flex-1">
                          <span className="block text-sm text-ink">{mission.label}</span>
                          <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                            {tracks[mission.track].short} · {mission.period ?? "période à compléter"}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                          aria-hidden
                        />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </ol>

        {/* Formation */}
        <aside aria-labelledby="education-title" className="lg:col-span-4">
          <Reveal className="rounded-2xl border border-line bg-bg-soft p-6 md:p-8 lg:sticky lg:top-28">
            <h3 id="education-title" className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-ink-faint">
              <GraduationCap className="size-4" aria-hidden />
              Formation
            </h3>
            <ol className="mt-6 space-y-6">
              {education.map((item) => (
                <li key={item.id} className="border-l border-line pl-4">
                  <p className="flex items-center gap-2 font-mono text-[11px] text-ink-faint">
                    {item.current ? (
                      <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent">{item.period}</span>
                    ) : (
                      item.period
                    )}
                  </p>
                  <p className="mt-1 font-medium text-ink">{item.degree}</p>
                  {item.school ? <p className="mt-1 text-sm text-ink-muted">{item.school}</p> : null}
                </li>
              ))}
            </ol>
          </Reveal>
        </aside>
      </div>
    </section>
  );
}
