/**
 * Rôle : section « À propos » — parcours, manière de travailler, ambition.
 *
 * Texte volontairement concret (entreprise, technologies, réalisations)
 * et sans statistique inventée : les seuls repères chiffrés sont des
 * dates vérifiées.
 */
import { Boxes, ShieldCheck, Workflow } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { pad } from "@/lib/utils";

const principles = [
  {
    icon: Boxes,
    title: "Réutiliser avant de réécrire",
    text: "Quand une fonctionnalité sert deux applications, elle mérite une bibliothèque. C'est l'idée derrière Canal Auto et rnStepForm.",
  },
  {
    icon: Workflow,
    title: "Du besoin jusqu'à l'API",
    text: "Comprendre le métier, maquetter, intégrer l'interface, brancher les API, gérer les erreurs : je prends une fonctionnalité en entier.",
  },
  {
    icon: ShieldCheck,
    title: "La qualité se vérifie",
    text: "Tests unitaires, parcours vérifiés, anomalies documentées. Mon passage par la QA a changé ma façon d'écrire du code.",
  },
];

const facts = [
  { label: "Afrikpay", value: "Depuis février 2025" },
  { label: "Formation", value: "Master 2 en cours" },
  { label: "Cap", value: "Responsabilités techniques → CTO" },
];

export function About() {
  return (
    <section id="a-propos" aria-labelledby="about-title" className="container-page py-28 md:py-40">
      <SectionHeading
        id="about-title"
        index="01"
        eyebrow="À propos"
        title={
          <>
            Du besoin métier à l&apos;écran, <span className="serif-em text-ink-muted">sans raccourci.</span>
          </>
        }
      />

      <div className="grid gap-14 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-3">
          <Reveal>
            <dl className="space-y-6 border-l border-line pl-5">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">{fact.label}</dt>
                  <dd className="mt-1 text-sm text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <div className="space-y-6 text-lg leading-relaxed text-ink-muted md:col-span-9 md:text-xl md:leading-relaxed">
          <Reveal>
            <p className="text-pretty text-ink">
              Je suis développeur Frontend chez Afrikpay, où je construis des applications de paiement et de collecte
              utilisées sur le terrain par des agents et par des clients — sur mobile comme sur le web.
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="text-pretty">
              Mon quotidien : React Native et Expo pour le mobile, React et Angular pour le web, TypeScript partout. Je
              passe d&apos;une application de caisse à un parcours d&apos;abonnement Canal+ en Angular, en gardant la même
              exigence : des interfaces lisibles, branchées proprement sur les API et robustes face aux erreurs.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-pretty">
              Ce que j&apos;aime le plus, c&apos;est mutualiser : j&apos;ai conçu la bibliothèque{" "}
              <span className="text-ink">Canal Auto</span>, intégrée dans plusieurs applications, et porté la v2 de{" "}
              <span className="text-ink">rnStepForm</span>, le socle des formulaires à étapes. Je suis aujourd&apos;hui en
              Master 2 et je vise des responsabilités techniques croissantes, jusqu&apos;à un rôle de CTO.
            </p>
          </Reveal>
        </div>
      </div>

      <ul data-spotlight-group className="mt-20 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
        {principles.map((principle, i) => (
          <Reveal as="li" key={principle.title} delay={i * 0.08} className="bg-bg">
            <div data-spotlight className="group h-full p-7 transition-colors hover:bg-bg-soft md:p-9">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl border border-line bg-surface-strong transition-[transform,border-color,background-color] duration-500 ease-out-expo group-hover:-rotate-6 group-hover:scale-110 group-hover:border-accent/50 group-hover:bg-accent/10">
                  <principle.icon className="size-5 text-ink-muted transition-colors group-hover:text-accent" aria-hidden />
                </span>
                <span className="font-mono text-xs text-ink-faint">{pad(i + 1)}</span>
              </div>
              <h3 className="mt-10 text-xl font-medium tracking-tight text-ink">{principle.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{principle.text}</p>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
