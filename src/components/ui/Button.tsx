/**
 * Rôle : bouton / lien d'action unique pour tout le site.
 *
 * - `href` interne → <Link> Next (navigation client) ;
 * - `href` externe ou téléchargement → <a> ;
 * - sans `href` → <button>.
 * Trois variantes : primary (accent), secondary (bordure), ghost (texte).
 * États hover / focus / disabled gérés ici une fois pour toutes.
 */
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 rounded-full text-sm font-medium tracking-tight transition-[background-color,border-color,color,transform,box-shadow] duration-300 ease-out-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "h-12 px-6 bg-ink text-bg hover:bg-accent hover:text-accent-ink hover:shadow-[0_0_0_6px_var(--glow)]",
  secondary:
    "h-12 px-6 border border-line-strong text-ink hover:border-ink hover:bg-surface-strong",
  ghost: "h-10 px-3 text-ink-muted hover:text-ink",
};

interface CommonProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

type LinkProps = CommonProps & {
  href: string;
  external?: boolean;
  download?: boolean;
} & Omit<ComponentPropsWithoutRef<"a">, "href" | "className" | "children">;

type NativeButtonProps = CommonProps & { href?: undefined } & Omit<
    ComponentPropsWithoutRef<"button">,
    "className" | "children"
  >;

export function Button(props: LinkProps | NativeButtonProps) {
  if (props.href !== undefined) {
    const { href, external, download, variant = "primary", className, children, ...rest } = props;
    const classes = cn(base, variants[variant], className);
    const isExternal = external ?? /^https?:\/\//.test(href);
    if (isExternal || download) {
      return (
        <a
          href={href}
          className={classes}
          {...(download ? { download: "" } : {})}
          {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...rest}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  const { variant = "primary", className, children, type = "button", ...rest } = props;
  return (
    <button type={type} className={cn(base, variants[variant], className)} {...rest}>
      {children}
    </button>
  );
}
