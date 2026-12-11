/**
 * Rôle : section de contact — invitation à collaborer, canaux, formulaire.
 *
 * Les canaux affichés sont uniquement ceux configurés dans src/data/site.ts
 * (aucune adresse inventée, aucun lien mort).
 */
import { ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/data/site";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { GrowLine, Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { ContactForm } from "./ContactForm";

export function Contact() {
  const channels = [
    site.email ? { label: "E-mail", value: site.email, href: `mailto:${site.email}`, icon: Mail } : null,
    site.social.github.href
      ? { label: "GitHub", value: site.social.github.href.replace("https://", ""), href: site.social.github.href, icon: GitHubIcon }
      : null,
    site.social.linkedin.href
      ? { label: "LinkedIn", value: "Profil LinkedIn", href: site.social.linkedin.href, icon: LinkedInIcon }
      : null,
  ].filter((channel) => channel !== null);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line py-28 md:py-40">
      <div aria-hidden className="pointer-events-none absolute bottom-[-20rem] left-[-10rem] -z-10 size-[45rem] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
      <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-ink-faint">
              <span className="text-accent">07</span>
              <GrowLine className="block h-px w-10 bg-gradient-to-r from-accent to-line-strong" />
              Contact
            </p>
          </Reveal>
          <h2 id="contact-title" className="mt-8 text-balance text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-ink md:text-6xl xl:text-7xl">
            <SplitText delay={0.05} stagger={0.07}>
              Construisons <span className="serif-em text-gradient-animated">quelque chose</span> d&apos;utile.
            </SplitText>
          </h2>
          <Reveal delay={0.1}>
            <p className="mt-8 max-w-md text-pretty text-lg leading-relaxed text-ink-muted">
              Un poste frontend, une application mobile à lancer, une bibliothèque à concevoir ? Je suis ouvert aux
              opportunités et aux collaborations.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <ul className="mt-12 divide-y divide-line border-y border-line">
              {channels.map((channel) => (
                <li key={channel.label}>
                  <a
                    href={channel.href}
                    {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-4 py-5 transition-[padding] duration-500 ease-out-expo hover:pl-2"
                  >
                    <channel.icon className="size-5 text-ink-muted transition-colors group-hover:text-accent" aria-hidden />
                    <span className="flex-1">
                      <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">{channel.label}</span>
                      <span className="mt-1 block text-ink">{channel.value}</span>
                    </span>
                    <ArrowUpRight className="size-4 text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="relative lg:col-span-6 lg:col-start-7">
          <div data-spotlight className="rounded-3xl border border-line bg-bg-soft p-6 md:p-10">
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
