"use client";

/**
 * Rôle : menu de navigation plein écran pour mobile et tablette.
 *
 * Accessibilité : rôle dialog modal, fermeture avec Échap, focus placé
 * sur le premier lien à l'ouverture, piège de focus (Tab / Maj+Tab),
 * défilement de la page bloqué pendant l'ouverture.
 */
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { navigation, site } from "@/data/site";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import { pad } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  hrefFor: (id: string) => string;
}

export function MobileMenu({ open, onClose, hrefFor }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    // Focus sur le premier lien après l'animation d'entrée.
    const timer = window.setTimeout(() => focusables()[1]?.focus(), 50);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const socials = [site.social.github, site.social.linkedin].filter((s) => s.href !== null);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[70] flex flex-col bg-bg/95 backdrop-blur-2xl lg:hidden"
        >
          <div className="container-page flex h-18 items-center justify-end py-4">
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le menu"
              className="grid size-10 place-items-center rounded-full border border-line-strong text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>

          <nav aria-label="Navigation mobile" className="container-page flex-1 overflow-y-auto pb-10">
            <ul className="space-y-1">
              {navigation.map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04, duration: 0.5 }}
                >
                  <a
                    href={hrefFor(item.id)}
                    onClick={onClose}
                    className="group flex items-baseline gap-4 border-b border-line py-4"
                  >
                    <span className="font-mono text-xs text-ink-faint">{pad(i + 1)}</span>
                    <span className="text-3xl font-medium tracking-tight text-ink transition-colors group-hover:text-accent sm:text-4xl">
                      {item.label}
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>

            {socials.length > 0 ? (
              <div className="mt-10 flex gap-3">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink-muted hover:text-ink"
                  >
                    {social.icon === "github" ? <GitHubIcon className="size-4" /> : <LinkedInIcon className="size-4" />}
                    {social.label}
                  </a>
                ))}
              </div>
            ) : null}
          </nav>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
