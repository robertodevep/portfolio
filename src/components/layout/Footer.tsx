/**
 * Rôle : pied de page — signature, liens sociaux configurés, retour en haut.
 * Les liens non configurés (href null) ne sont pas affichés.
 */
import { ArrowUp } from "lucide-react";
import { site } from "@/data/site";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";

export function Footer() {
  const socials = [site.social.github, site.social.linkedin].filter((s) => s.href !== null);
  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-serif text-4xl italic tracking-tight text-ink md:text-5xl">{site.name}</p>
          <p className="mt-3 max-w-sm text-sm text-ink-muted">
            {site.title} — React Native, React, Angular. Basé à {site.location}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              {social.icon === "github" ? <GitHubIcon className="size-4" /> : <LinkedInIcon className="size-4" />}
              {social.label}
            </a>
          ))}
          <a
            href="#contenu"
            className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <ArrowUp className="size-4" aria-hidden />
            Haut de page
          </a>
        </div>
      </div>
      {/* Signature géante, coupée par le bas de la page. */}
      <p
        aria-hidden
        className="serif-em text-gradient pointer-events-none -mb-[0.22em] select-none text-center text-[clamp(6rem,24vw,22rem)] leading-none opacity-90"
      >
        {site.name}
      </p>
      <div className="container-page relative flex flex-col gap-2 border-t border-line bg-bg py-6 font-mono text-[11px] text-ink-faint sm:flex-row sm:justify-between">
        <span>Conçu et développé par {site.name} — Next.js · TypeScript · Tailwind CSS · Motion</span>
        <span>Les illustrations de projets sont générées : aucune donnée client n&apos;est exposée.</span>
      </div>
    </footer>
  );
}
