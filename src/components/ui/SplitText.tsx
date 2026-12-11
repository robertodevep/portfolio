"use client";

/**
 * Rôle : fait apparaître un titre mot par mot, chaque mot glissant
 * depuis le bas d'un masque (effet « rideau »).
 *
 * Accepte du texte brut et des <span className="…">texte</span> : la
 * classe du span est reportée sur chacun de ses mots (serif italique,
 * dégradé…). Le texte complet reste lisible par les lecteurs d'écran
 * (copie sr-only, mots découpés en aria-hidden).
 */
import { motion } from "motion/react";
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Word {
  text: string;
  className?: string;
}

/** Aplatit les enfants en une liste de mots, en gardant la classe du span parent. */
function toWords(node: ReactNode, className?: string): Word[] {
  const words: Word[] = [];
  Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      String(child)
        .split(/\s+/)
        .filter(Boolean)
        .forEach((text) => words.push({ text, className }));
    } else if (isValidElement(child)) {
      const props = (child as ReactElement<{ children?: ReactNode; className?: string }>).props;
      words.push(...toWords(props.children, cn(className, props.className)));
    }
  });
  return words;
}

function plainText(words: Word[]) {
  return words.map((w) => w.text).join(" ");
}

interface SplitTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  /** true : joue l'animation dès le montage (Hero) ; false : à l'entrée dans l'écran. */
  immediate?: boolean;
}

export function SplitText({ children, className, delay = 0, stagger = 0.045, immediate = false }: SplitTextProps) {
  const words = toWords(children);

  const trigger = immediate
    ? { animate: "visible" as const }
    : { whileInView: "visible" as const, viewport: { once: true, margin: "0px 0px -12% 0px" } };

  return (
    <motion.span initial="hidden" {...trigger} className={className}>
      <span className="sr-only">{plainText(words)}</span>
      {words.map((word, i) => (
        <Fragment key={`${word.text}-${i}`}>
          {/* Le masque est un peu agrandi pour ne pas couper les italiques ni les jambages. */}
          <span aria-hidden className="-mb-[0.12em] -mr-[0.1em] inline-block overflow-hidden pb-[0.12em] pr-[0.1em] align-bottom">
            <motion.span
              className={cn("inline-block will-change-transform", word.className)}
              variants={{
                hidden: { y: "110%", rotate: 4 },
                visible: { y: "0%", rotate: 0 },
              }}
              transition={{ duration: 0.9, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
            >
              {word.text}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </motion.span>
  );
}
