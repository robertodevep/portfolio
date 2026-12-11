/**
 * Rôle : section d'accueil — la première impression.
 *
 * Contenu : nom, titre, accroche, domaines d'expertise, actions (projets,
 * CV, contact) et liens sociaux. Le bouton CV n'apparaît que si le fichier
 * existe dans /public/cv (voir src/lib/cv.ts).
 */
import { ArrowDownRight, ArrowRight, Download, MapPin } from "lucide-react";
import { site } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { Magnetic } from "@/components/ui/Magnetic";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { HeroComposition } from "@/components/visuals/HeroComposition";
import { pad } from "@/lib/utils";

export function Hero({ cvHref }: { cvHref: string | null }) {
  const socials = [site.social.github, site.social.linkedin].filter((s) => s.href !== null);

  return (
    <section id="accueil" aria-labelledby="hero-title" className="relative overflow-hidden pt-32 md:pt-40">
      {/* Décor : trame et halos « aurora » qui dérivent lentement */}
      <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(60%_55%_at_70%_30%,black,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="animate-aurora-1 absolute -top-40 right-[-10%] size-[42rem] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />
        <div className="animate-aurora-2 absolute top-[20%] right-[25%] size-[30rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent-2)_22%,transparent),transparent)] blur-3xl" />
        <div className="animate-aurora-1 absolute -left-40 top-[45%] size-[28rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent-3)_16%,transparent),transparent)] blur-3xl [animation-delay:-9s]" />
      </div>

      <div className="container-page grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
              <span className="glass inline-flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-3.5 text-ink-muted">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-accent-2 opacity-60" />
                  <span className="relative size-2 rounded-full bg-accent-2" />
                </span>
                {site.name} — {site.title}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden />
                {site.location}
              </span>
            </p>
          </Reveal>

          <h1
            id="hero-title"
            className="mt-8 text-balance text-[2.75rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[5.25rem]"
          >
            <SplitText immediate delay={0.15} stagger={0.06}>
              {site.headline.before} <span className="serif-em text-gradient-animated">{site.headline.emphasis}</span>{" "}
              {site.headline.after}
            </SplitText>
          </h1>

          <Reveal delay={0.7}>
            <p className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-ink-muted">
              Développeur Frontend spécialisé en <span className="text-ink">React Native</span>,{" "}
              <span className="text-ink">React</span> et <span className="text-ink">Angular</span>. Je conçois des
              parcours métier, des composants réutilisables et des bibliothèques partagées entre applications.
            </p>
          </Reveal>

          <Reveal delay={0.85}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button href="#projets" className="btn-shine">
                  Voir mes projets
                  <ArrowDownRight className="size-4 transition-transform duration-300 group-hover/btn:rotate-45" aria-hidden />
                </Button>
              </Magnetic>
              {cvHref ? (
                <Button href={cvHref} download variant="secondary">
                  <Download className="size-4" aria-hidden />
                  Télécharger mon CV
                </Button>
              ) : null}
              <Magnetic>
                <Button href="#contact" variant="secondary">
                  Me contacter
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5" aria-hidden />
                </Button>
              </Magnetic>
              {socials.map((social) => (
                <Magnetic key={social.label} strength={0.45}>
                <a
                  href={social.href ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="grid size-12 place-items-center rounded-full border border-line text-ink-muted transition-[color,border-color,background-color] hover:border-accent hover:bg-accent hover:text-accent-ink"
                >
                  {social.icon === "github" ? <GitHubIcon className="size-5" /> : <LinkedInIcon className="size-5" />}
                </a>
                </Magnetic>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <HeroComposition />
        </div>
      </div>

      {/* Domaines d'expertise */}
      <div className="container-page mt-20 md:mt-28">
        <ul data-spotlight-group className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {site.domains.map((domain, i) => (
            <Reveal as="li" key={domain} delay={0.05 * i} className="bg-bg">
              <div data-spotlight className="group flex h-full flex-col gap-6 p-5 transition-colors hover:bg-bg-soft md:p-7">
                <span className="font-mono text-xs text-ink-faint transition-colors group-hover:text-accent">{pad(i + 1)}</span>
                <span className="text-base font-medium tracking-tight text-ink transition-transform duration-500 ease-out-expo group-hover:translate-x-1 md:text-lg">
                  {domain}
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
