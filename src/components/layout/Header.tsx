"use client";

/**
 * Rôle : en-tête fixe du site.
 *
 * - devient « verre dépoli » dès que l'on défile ;
 * - surligne la section visible (IntersectionObserver, page d'accueil) ;
 * - sur les fiches projet, les liens pointent vers `/#section` ;
 * - ouvre le menu mobile sous 1024px.
 */
import { motion } from "motion/react";
import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { navigation, site } from "@/data/site";
import { cn } from "@/lib/utils";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  /* Fond du header au défilement. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Section active : la section qui occupe le milieu de l'écran. */
  useEffect(() => {
    if (!isHome) return;
    const sections = navigation
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  const currentActive = isHome ? active : null;
  const hrefFor = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          scrolled ? "border-b border-line bg-bg/70 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="container-page flex h-18 items-center justify-between gap-6 py-4">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-3" aria-label={`${site.name} — accueil`}>
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full border border-line-strong font-serif text-lg italic text-ink transition-colors group-hover:border-accent">
              R
              <span className="absolute inset-0 -z-10 bg-accent opacity-0 transition-opacity group-hover:opacity-15" />
            </span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-sm font-medium tracking-tight text-ink">{site.name}</span>
              <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">{site.title}</span>
            </span>
          </Link>

          {/* Navigation desktop */}
          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-line bg-surface p-1">
              {navigation.map((item) => {
                const isActive = currentActive === item.id;
                return (
                  <li key={item.id} className="relative">
                    {isActive ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-full bg-surface-strong ring-1 ring-line-strong"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <a
                      href={hrefFor(item.id)}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative block rounded-full px-3.5 py-2 text-[13px] transition-colors",
                        isActive ? "text-ink" : "text-ink-muted hover:text-ink",
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href={hrefFor("contact")}
              className="hidden h-10 items-center rounded-full bg-ink px-4 text-[13px] font-medium text-bg transition-colors hover:bg-accent hover:text-accent-ink md:inline-flex"
            >
              Me contacter
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Ouvrir le menu"
              className="grid size-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-line-strong lg:hidden"
            >
              <Menu className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        hrefFor={hrefFor}
      />
    </>
  );
}
