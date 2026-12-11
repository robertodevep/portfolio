/**
 * Rôle : bandeau défilant infini (technologies, domaines).
 *
 * Le contenu est dupliqué pour une boucle sans couture ; la seconde
 * copie est masquée aux lecteurs d'écran. Pause au survol.
 */
import { Fragment } from "react";

export function Marquee({ items, label }: { items: readonly string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((item) => (
        <Fragment key={item}>
          <li className="px-6 text-3xl font-medium tracking-[-0.03em] text-ink/80 transition-colors hover:text-ink md:px-10 md:text-5xl">
            {item}
          </li>
          <li aria-hidden className="serif-em text-gradient text-3xl md:text-5xl">
            ✦
          </li>
        </Fragment>
      ))}
    </ul>
  );

  return (
    <div
      aria-label={label}
      role="region"
      className="group relative flex overflow-hidden border-y border-line py-8 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] md:py-10"
    >
      <div className="animate-marquee flex w-max group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
