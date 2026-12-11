"use client";

/**
 * Rôle : arbre des compétences qui pousse tout seul.
 *
 * Desktop (lg+) : à CHAQUE arrivée sur la section, l'arbre repousse en
 * quelques secondes, sans action du visiteur (il est remis à zéro quand
 * la section quitte complètement l'écran) : racines, tronc (révélé
 * depuis le sol), branches qui s'affinent, puis feuillage et fruits.
 * Chaque branche porte une carte de compétences ; ses « feuilles » sont
 * les projets du portfolio qui utilisent ces technologies (données
 * réelles, calculées côté serveur). Une fois adulte, le feuillage se
 * balance doucement et quelques feuilles tombent.
 *
 * Mobile : version verticale (tronc à gauche, branches courtes).
 *
 * Accessibilité : le dessin SVG est décoratif (aria-hidden) ; tout le
 * contenu est du texte HTML. Si l'utilisateur réduit les animations,
 * l'arbre est affiché directement adulte, sans balancement.
 */
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight, Sprout } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn, pad } from "@/lib/utils";

export interface TreeSkill {
  name: string;
  projects: string[];
}

export interface TreeGroup {
  id: string;
  title: string;
  description: string;
  skills: TreeSkill[];
  projects: Array<{ name: string; slug: string }>;
}

/** Durée de la pousse complète, en secondes. */
const GROW_DURATION = 6.5;

/* ------------------------------------------------------------------ */
/* Géométrie (repère SVG 1200 × 1000)                                   */
/* ------------------------------------------------------------------ */

/* Tronc plein, évasé à la base (contreforts) et fin au sommet. */
const TRUNK =
  "M548 968 C 572 955, 580 930, 583 880 C 587 760, 588 600, 592 470 C 594 380, 596 300, 597 230 L 603 230 C 604 300, 606 380, 608 470 C 612 600, 613 760, 617 880 C 620 930, 628 955, 652 968 Z";

/* Lignes d'écorce dessinées sur le tronc. */
const BARK_LINES = [
  "M592 930 C 590 820, 594 700, 593 560",
  "M607 900 C 609 800, 605 690, 606 600",
  "M598 760 C 597 680, 600 600, 599 520",
  "M603 520 C 602 450, 601 380, 600 300",
];

const ROOTS = [
  "M560 962 C 520 970, 470 975, 420 992",
  "M640 962 C 680 970, 730 975, 780 992",
  "M585 966 C 570 982, 548 992, 520 1000",
  "M615 966 C 630 982, 652 992, 680 1000",
];

/* Grosses branches du houppier (sans carte). */
const LIMBS: Array<{ d: string; width: number; grow: [number, number] }> = [
  { d: "M596 470 C 560 400, 520 330, 470 270", width: 16, grow: [0.32, 0.46] },
  { d: "M604 440 C 640 380, 690 320, 735 255", width: 16, grow: [0.34, 0.48] },
  { d: "M600 300 C 598 240, 602 190, 600 130", width: 12, grow: [0.36, 0.5] },
  { d: "M530 350 C 500 330, 470 340, 440 330", width: 7, grow: [0.42, 0.52] },
  { d: "M680 330 C 710 320, 735 330, 765 318", width: 7, grow: [0.44, 0.54] },
];

/** Une branche par groupe, dans l'ordre de skillGroups (web, mobile, pratiques, outils). */
const BRANCHES: Array<{
  d: string;
  twig: string;
  width: number;
  grow: [number, number];
  card: { side: "left" | "right"; top: string };
}> = [
  {
    // Frontend Web — en haut à gauche
    d: "M594 420 C 520 400, 450 290, 380 230",
    twig: "M470 320 C 452 292, 436 285, 414 288",
    width: 12,
    grow: [0.3, 0.44],
    card: { side: "left", top: "8%" },
  },
  {
    // Frontend Mobile — en haut à droite
    d: "M606 380 C 690 350, 750 240, 820 180",
    twig: "M725 270 C 745 245, 765 240, 790 244",
    width: 12,
    grow: [0.34, 0.48],
    card: { side: "right", top: "3%" },
  },
  {
    // Pratiques — en bas à droite
    d: "M609 650 C 690 640, 750 590, 820 560",
    twig: "M725 615 C 740 640, 760 646, 784 642",
    width: 11,
    grow: [0.2, 0.33],
    card: { side: "right", top: "47%" },
  },
  {
    // Outils — en bas à gauche
    d: "M589 740 C 520 735, 455 675, 380 655",
    twig: "M478 705 C 462 730, 442 736, 418 733",
    width: 11,
    grow: [0.15, 0.28],
    card: { side: "left", top: "54%" },
  },
];

/* Grappes de feuillage : centre, rayon, nombre de feuilles, moment d'éclosion. */
const CLUSTERS: Array<{ x: number; y: number; r: number; n: number; at: number }> = [
  // Houppier
  { x: 600, y: 170, r: 105, n: 46, at: 0.5 },
  { x: 480, y: 255, r: 92, n: 34, at: 0.48 },
  { x: 725, y: 235, r: 92, n: 34, at: 0.5 },
  { x: 545, y: 330, r: 78, n: 24, at: 0.54 },
  { x: 665, y: 320, r: 78, n: 24, at: 0.56 },
  { x: 430, y: 325, r: 58, n: 16, at: 0.55 },
  { x: 775, y: 310, r: 58, n: 16, at: 0.57 },
  { x: 600, y: 95, r: 62, n: 18, at: 0.58 },
  // Branches du bas
  { x: 470, y: 700, r: 48, n: 14, at: 0.3 },
  { x: 410, y: 660, r: 36, n: 9, at: 0.31 },
  { x: 730, y: 610, r: 48, n: 14, at: 0.35 },
  { x: 795, y: 565, r: 36, n: 9, at: 0.36 },
];

/* Fruits / fleurs aux couleurs du thème, posés dans le houppier. */
const FRUITS: Array<[number, number]> = [
  [520, 230], [610, 140], [690, 210], [565, 300], [745, 285], [455, 300], [650, 95], [700, 330], [480, 690], [745, 600],
];

/* Feuilles qui tombent du houppier (une fois l'arbre adulte). */
const FALLING: Array<{ x: number; y: number; delay: number }> = [
  { x: 520, y: 330, delay: 0 },
  { x: 700, y: 300, delay: 3.2 },
  { x: 610, y: 260, delay: 6.1 },
];

const LEAF_COLORS = ["var(--leaf-1)", "var(--leaf-2)", "var(--leaf-3)", "var(--leaf-4)"];

/** Générateur pseudo-aléatoire déterministe (même arbre à chaque rendu, serveur comme client). */
function seeded(seed: number) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

interface LeafSpec {
  x: number;
  y: number;
  rotate: number;
  size: number;
  color: string;
  delay: number;
}

/** Feuilles d'une grappe, réparties dans un disque (plus denses au centre). */
function leavesFor(cluster: (typeof CLUSTERS)[number], seed: number): LeafSpec[] {
  const random = seeded(seed);
  // 1,4 × la densité de base : un feuillage bien fourni.
  return Array.from({ length: Math.round(cluster.n * 1.4) }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * cluster.r;
    return {
      x: cluster.x + Math.cos(angle) * distance,
      y: cluster.y + Math.sin(angle) * distance * 0.8,
      // Les feuilles pointent vers l'extérieur, avec un peu de désordre.
      rotate: (angle * 180) / Math.PI + (random() - 0.5) * 70,
      size: 0.75 + random() * 0.6,
      color: LEAF_COLORS[Math.floor(random() * LEAF_COLORS.length)],
      delay: random() * 0.1,
    };
  });
}

const LEAVES = CLUSTERS.map((cluster, i) => leavesFor(cluster, i + 1));

/** Coordonnées du dernier point d'un tracé SVG. */
function endOf(d: string): [number, number] {
  const numbers = d.trim().split(/[\s,]+/).slice(-2).map(Number);
  return [numbers[0], numbers[1]];
}

/* ------------------------------------------------------------------ */
/* Briques animées                                                      */
/* ------------------------------------------------------------------ */

/**
 * Branche effilée : trois traits superposés de plus en plus fins, qui
 * poussent à la même vitesse mais s'arrêtent de plus en plus tôt.
 */
function TaperedBranch({ d, width, progress, range }: { d: string; width: number; progress: MotionValue<number>; range: [number, number] }) {
  const [a, b] = range;
  const span = b - a;
  const layers = [
    { w: width, end: 0.45 },
    { w: width * 0.68, end: 0.8 },
    { w: width * 0.4, end: 1 },
  ];
  return (
    <g>
      {layers.map((layer) => (
        <BranchLayer key={layer.w} d={d} width={layer.w} progress={progress} from={a} to={a + span * layer.end} end={layer.end} />
      ))}
    </g>
  );
}

function BranchLayer({ d, width, progress, from, to, end }: { d: string; width: number; progress: MotionValue<number>; from: number; to: number; end: number }) {
  const pathLength = useTransform(progress, [from, to], [0, end]);
  const opacity = useTransform(progress, [from, from + 0.005], [0, 1]);
  return <motion.path d={d} fill="none" stroke="url(#tree-bark-stroke)" strokeWidth={width} strokeLinecap="round" style={{ pathLength, opacity }} />;
}

function Root({ d, progress, range }: { d: string; progress: MotionValue<number>; range: [number, number] }) {
  const pathLength = useTransform(progress, range, [0, 1]);
  const opacity = useTransform(progress, [range[0], range[0] + 0.005], [0, 1]);
  return <motion.path d={d} fill="none" stroke="var(--bark-dark)" strokeWidth={5} strokeLinecap="round" style={{ pathLength, opacity }} />;
}

/** Une feuille avec sa nervure, qui éclot à partir de son pétiole. */
function Leaf({ leaf, progress, at }: { leaf: LeafSpec; progress: MotionValue<number>; at: number }) {
  const start = at + leaf.delay;
  const scale = useTransform(progress, [start, start + 0.06], [0, leaf.size]);
  return (
    <g transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.rotate.toFixed(1)})`}>
      <motion.g style={{ scale, originX: 0, originY: 0.5 }}>
        <path d="M0 0 C 6 -9, 18 -10, 26 0 C 18 10, 6 9, 0 0 Z" fill={leaf.color} />
        <path d="M2 0 C 10 -1, 17 -1, 23 0" fill="none" stroke="var(--leaf-shadow)" strokeOpacity="0.45" strokeWidth="0.9" />
      </motion.g>
    </g>
  );
}

/** Grappe de feuillage : un volume d'ombre puis des dizaines de feuilles. */
function Cluster({ index, progress, sway }: { index: number; progress: MotionValue<number>; sway: boolean }) {
  const cluster = CLUSTERS[index];
  const volume = useTransform(progress, [cluster.at, cluster.at + 0.1], [0, 1]);
  const volumeOpacity = useTransform(volume, [0, 1], [0, 0.42]);
  return (
    <g
      className={sway ? "tree-sway" : undefined}
      style={{ transformOrigin: `${cluster.x}px ${cluster.y + cluster.r}px`, animationDelay: `${-index * 0.7}s` }}
    >
      <motion.ellipse
        cx={cluster.x}
        cy={cluster.y}
        rx={cluster.r * 0.95}
        ry={cluster.r * 0.78}
        fill="var(--leaf-1)"
        style={{ opacity: volumeOpacity, scale: volume }}
      />
      {LEAVES[index].map((leaf, j) => (
        <Leaf key={j} leaf={leaf} progress={progress} at={cluster.at} />
      ))}
    </g>
  );
}

function Fruit({ x, y, progress, at }: { x: number; y: number; progress: MotionValue<number>; at: number }) {
  const scale = useTransform(progress, [at, at + 0.05], [0, 1]);
  return (
    <motion.g style={{ scale }}>
      <circle cx={x} cy={y} r="7" fill="var(--accent)" />
      <circle cx={x - 2} cy={y - 2} r="2.2" fill="white" fillOpacity="0.6" />
    </motion.g>
  );
}

function SkillCard({ group, index, className }: { group: TreeGroup; index: number; className?: string }) {
  return (
    <article
      data-spotlight
      className={cn(
        "rounded-2xl border border-line bg-bg/85 p-4 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.45)] backdrop-blur-md xl:p-5",
        className,
      )}
    >
      <header className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-medium tracking-tight text-ink">{group.title}</h3>
        <span className="font-mono text-[11px] text-accent">{pad(index + 1)}</span>
      </header>
      <p className="mt-1 text-xs text-ink-muted">{group.description}</p>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        {group.skills.map((skill) => (
          <li
            key={skill.name}
            title={skill.projects.length > 0 ? `Utilisé dans : ${skill.projects.join(", ")}` : undefined}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-ink transition-colors hover:border-accent/60 hover:text-accent"
          >
            {skill.name}
            {skill.projects.length > 0 ? (
              <span className="font-mono text-[9px] text-ink-faint">{skill.projects.length}</span>
            ) : null}
          </li>
        ))}
      </ul>

      {group.projects.length > 0 ? (
        <div className="mt-3 border-t border-line pt-3">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
            <Sprout className="size-3 text-accent-2" aria-hidden />
            Mis en œuvre dans
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {group.projects.slice(0, 5).map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projets/${project.slug}`}
                  className="text-[12px] text-ink-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  {project.name}
                </Link>
              </li>
            ))}
            {group.projects.length > 5 ? (
              <li className="text-[12px] text-ink-faint">+{group.projects.length - 5}</li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </article>
  );
}


/** Carte qui « éclot » quand sa branche a fini de pousser. */
function BloomingCard({ group, index, progress, at, side, top }: { group: TreeGroup; index: number; progress: MotionValue<number>; at: number; side: "left" | "right"; top: string }) {
  const opacity = useTransform(progress, [at, at + 0.07], [0, 1]);
  const scale = useTransform(progress, [at, at + 0.07], [0.85, 1]);
  const x = useTransform(progress, [at, at + 0.07], [side === "left" ? 30 : -30, 0]);
  return (
    <motion.div
      style={{ opacity, scale, x, top, originX: side === "left" ? 1 : 0 }}
      className={cn("absolute w-[31%]", side === "left" ? "left-0" : "right-0")}
    >
      <SkillCard group={group} index={index} />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Composant principal                                                  */
/* ------------------------------------------------------------------ */

export function SkillTree({ groups, foundations }: { groups: TreeGroup[]; foundations: string[] }) {
  const reduceMotion = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  // « visible » : assez de scène à l'écran pour lancer la pousse ;
  // « present » : au moins un pixel à l'écran (sinon, on remet à zéro).
  const visible = useInView(sceneRef, { amount: 0.4 });
  const present = useInView(sceneRef, { amount: 0 });
  const progress = useMotionValue(0);
  const [grown, setGrown] = useState(false);
  useMotionValueEvent(progress, "change", (value) => setGrown(value >= 1));

  /* Section quittée entièrement : l'arbre redevient une graine. */
  useEffect(() => {
    if (!present && !reduceMotion) progress.set(0);
  }, [present, reduceMotion, progress]);

  /* Arrivée sur la section : l'arbre pousse tout seul. */
  useEffect(() => {
    if (!visible) return;
    // Animations réduites : l'arbre est affiché directement adulte.
    if (reduceMotion) {
      progress.set(1);
      return;
    }
    if (progress.get() >= 1) return; // déjà adulte (on n'a pas quitté la section)
    const controls = animate(progress, 1, { duration: GROW_DURATION * (1 - progress.get()), ease: [0.3, 0.1, 0.3, 1] });
    return () => controls.stop();
  }, [visible, reduceMotion, progress]);

  const trunkHeight = useTransform(progress, [0.04, 0.36], [0, 780]);
  const trunkY = useTransform(trunkHeight, (h) => 975 - h);
  const rootsOpacity = useTransform(progress, [0, 0.05], [0, 1]);
  const crownOpacity = useTransform(progress, [0.82, 0.92], [0, 1]);
  const crownY = useTransform(progress, [0.82, 0.92], [16, 0]);
  const glowOpacity = useTransform(progress, [0.5, 0.8], [0, 1]);

  return (
    <>
      {/* ---------- Desktop ---------- */}
      <div ref={sceneRef} className="relative hidden pb-16 lg:block">
        <div className="relative mx-auto aspect-[6/5] h-[min(56rem,calc(100dvh-9rem))] max-w-full">
          <svg aria-hidden viewBox="0 0 1200 1000" className="absolute inset-0 size-full overflow-visible">
            <defs>
              {/* Écorce : sombre sur les bords, plus claire au centre (effet cylindre). */}
              <linearGradient id="tree-bark-fill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" style={{ stopColor: "var(--bark-dark)" }} />
                <stop offset="45%" style={{ stopColor: "var(--bark)" }} />
                <stop offset="62%" style={{ stopColor: "var(--bark-light)" }} />
                <stop offset="100%" style={{ stopColor: "var(--bark-dark)" }} />
              </linearGradient>
              <linearGradient id="tree-bark-stroke" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" style={{ stopColor: "var(--bark-dark)" }} />
                <stop offset="100%" style={{ stopColor: "var(--bark)" }} />
              </linearGradient>
              <radialGradient id="tree-glow">
                <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.22 }} />
                <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
              </radialGradient>
              <radialGradient id="tree-ground">
                <stop offset="0%" style={{ stopColor: "var(--leaf-shadow)", stopOpacity: 0.28 }} />
                <stop offset="100%" style={{ stopColor: "var(--leaf-shadow)", stopOpacity: 0 }} />
              </radialGradient>
              {/* Le tronc se révèle depuis le sol. */}
              <clipPath id="tree-trunk-clip">
                <motion.rect x="0" width="1200" y={trunkY} height={trunkHeight} />
              </clipPath>
            </defs>

            {/* Lumière derrière le houppier */}
            <motion.circle cx="600" cy="260" r="360" fill="url(#tree-glow)" style={{ opacity: glowOpacity }} />

            {/* Sol et ombre portée */}
            <motion.g style={{ opacity: rootsOpacity }}>
              <ellipse cx="600" cy="975" rx="260" ry="26" fill="url(#tree-ground)" />
              <path d="M360 972 C 480 962, 720 962, 840 972" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeDasharray="3 9" strokeLinecap="round" />
            </motion.g>

            {ROOTS.map((d, i) => (
              <Root key={d} d={d} progress={progress} range={[0.01 * i, 0.08 + 0.01 * i]} />
            ))}

            {/* Branches à cartes, grosses branches et rameaux */}
            {BRANCHES.map((branch, i) => (
              <g key={groups[i]?.id ?? i}>
                <TaperedBranch d={branch.d} width={branch.width} progress={progress} range={branch.grow} />
                <TaperedBranch d={branch.twig} width={4} progress={progress} range={[branch.grow[0] + 0.06, branch.grow[1] + 0.03]} />
              </g>
            ))}
            {LIMBS.map((limb) => (
              <TaperedBranch key={limb.d} d={limb.d} width={limb.width} progress={progress} range={limb.grow} />
            ))}

            {/* Tronc (par-dessus la base des branches) */}
            <g clipPath="url(#tree-trunk-clip)">
              <path d={TRUNK} fill="url(#tree-bark-fill)" />
              {BARK_LINES.map((d) => (
                <path key={d} d={d} fill="none" stroke="var(--bark-dark)" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              ))}
              {/* Nœud dans le bois */}
              <ellipse cx="596" cy="640" rx="4" ry="8" fill="var(--bark-dark)" fillOpacity="0.6" />
            </g>

            {/* Feuillage */}
            {CLUSTERS.map((cluster, i) => (
              <Cluster key={`${cluster.x}-${cluster.y}`} index={i} progress={progress} sway={grown && !reduceMotion} />
            ))}

            {/* Bourgeons lumineux au bout des branches à cartes */}
            {BRANCHES.map((branch, i) => {
              const [x, y] = endOf(branch.d);
              return <Fruit key={`tip-${i}`} x={x} y={y} progress={progress} at={branch.grow[1]} />;
            })}

            {FRUITS.map(([x, y], i) => (
              <Fruit key={`${x}-${y}`} x={x} y={y} progress={progress} at={0.72 + i * 0.012} />
            ))}

            {/* Feuilles qui tombent, une fois l'arbre adulte */}
            {grown && !reduceMotion
              ? FALLING.map((leaf) => (
                  <g key={leaf.x} transform={`translate(${leaf.x} ${leaf.y})`}>
                    <path
                      className="leaf-fall"
                      style={{ animationDelay: `${leaf.delay}s` }}
                      d="M0 0 C 6 -9, 18 -10, 26 0 C 18 10, 6 9, 0 0 Z"
                      fill="var(--leaf-3)"
                    />
                  </g>
                ))
              : null}
          </svg>

          {/* Cartes de compétences */}
          {groups.slice(0, BRANCHES.length).map((group, i) => (
            <BloomingCard
              key={group.id}
              group={group}
              index={i}
              progress={progress}
              at={BRANCHES[i].grow[1] - 0.02}
              side={BRANCHES[i].card.side}
              top={BRANCHES[i].card.top}
            />
          ))}

          {/* Cime : la prochaine branche */}
          <motion.div style={{ opacity: crownOpacity, y: crownY }} className="absolute left-1/2 top-[-3%] -translate-x-1/2 text-center">
            <Link
              href="#contact"
              className="group glass inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] text-ink transition-colors hover:border-accent"
            >
              <span className="serif-em text-gradient text-base">Prochaine branche :</span>
              votre projet
              <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </motion.div>

          {/* Racines : les fondations */}
          <motion.div style={{ opacity: rootsOpacity }} className="absolute inset-x-0 top-full mt-2 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Fondations</p>
            <p className="mt-0.5 text-sm text-ink-muted">{foundations.join(" · ")}</p>
          </motion.div>
        </div>

      </div>

      {/* ---------- Mobile / tablette : arbre vertical ---------- */}
      <MobileTree groups={groups} foundations={foundations} />
    </>
  );
}

function MobileTree({ groups, foundations }: { groups: TreeGroup[]; foundations: string[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 70%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  return (
    <div className="lg:hidden">
      <ol ref={ref} className="relative space-y-8 pl-10">
        <span aria-hidden className="absolute bottom-0 left-[11px] top-0 w-[3px] rounded-full bg-line" />
        <motion.span
          aria-hidden
          style={{ scaleY, originY: 0 }}
          className="absolute bottom-0 left-[11px] top-0 w-[3px] rounded-full bg-gradient-to-b from-accent-2 via-accent to-ink-muted"
        />
        {groups.map((group, i) => (
          <motion.li
            key={group.id}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            {/* Branche + feuille */}
            <span aria-hidden className="absolute -left-[26px] top-7 h-[3px] w-6 rounded-full bg-accent/70" />
            <svg aria-hidden viewBox="0 0 28 20" className="absolute -left-[22px] top-1 h-4 w-6 -rotate-[30deg]">
              <path d="M0 10 C 7 0, 20 0, 28 10 C 20 20, 7 20, 0 10 Z" fill="var(--accent-2)" fillOpacity="0.85" />
            </svg>
            <SkillCard group={group} index={i} />
          </motion.li>
        ))}
      </ol>
      <div className="mt-8 pl-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">Fondations</p>
        <p className="mt-1 text-sm text-ink-muted">{foundations.join(" · ")}</p>
      </div>
    </div>
  );
}
