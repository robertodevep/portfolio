/**
 * Rôle : page 404 personnalisée (lien mort ou fiche inexistante).
 */
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80dvh] flex-col items-start justify-center pt-28">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Erreur 404</p>
      <h1 className="mt-6 max-w-3xl text-balance text-5xl font-medium leading-[1] tracking-[-0.04em] text-ink md:text-7xl">
        Cette page <span className="serif-em text-ink-muted">n&apos;existe pas</span> — ou plus.
      </h1>
      <p className="mt-6 max-w-lg text-lg text-ink-muted">Le projet recherché a peut-être été renommé. Les réalisations sont toutes accessibles depuis l&apos;accueil.</p>
      <Button href="/#projets" className="mt-10">
        <ArrowLeft className="size-4" aria-hidden />
        Retour aux projets
      </Button>
    </section>
  );
}
