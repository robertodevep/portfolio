"use client";

/**
 * Rôle : composition graphique du Hero.
 *
 * Un téléphone déroule en boucle un formulaire à étapes (clin d'œil à
 * rnStepForm et aux parcours de paiement), à côté du code déclaratif qui
 * le décrit. C'est la signature visuelle du portfolio : « du besoin
 * métier, décrit en données, à l'interface ».
 *
 * Accessibilité : purement décoratif (aria-hidden) ; l'animation en
 * boucle est coupée si l'utilisateur préfère réduire les animations.
 */
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

const steps = [
  { title: "Identité", fields: ["Nom complet", "Téléphone"] },
  { title: "Paiement", fields: ["Moyen de paiement", "Montant"] },
  { title: "Confirmation", fields: [] },
] as const;

const chips = [
  { label: "React Native", className: "left-[-2%] top-[52%]" },
  { label: "Angular", className: "right-[-2%] top-[8%]" },
  { label: "TypeScript", className: "right-[-6%] bottom-[30%]" },
  { label: "API REST", className: "left-[8%] bottom-[16%]" },
];

export function HeroComposition() {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % steps.length), 2800);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  /* Inclinaison 3D + parallaxe : la composition suit doucement la souris. */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 80, damping: 18 });
  const springY = useSpring(pointerY, { stiffness: 80, damping: 18 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-9, 9]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);

  useEffect(() => {
    if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerX.set(event.clientX / window.innerWidth - 0.5);
      pointerY.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduceMotion, pointerX, pointerY]);

  const current = steps[step];

  return (
    <div aria-hidden className="relative mx-auto aspect-[4/5] w-full max-w-[30rem] select-none [perspective:1200px]">
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="absolute inset-0">
      {/* Lumière diffuse */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />

      {/* Carte de code */}
      <ParallaxLayer x={springX} y={springY} depth={-28} className="absolute left-0 top-[6%] w-[64%]">
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="glass rounded-2xl p-4 font-mono text-[11px] leading-relaxed shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] sm:text-xs"
      >
        <div className="mb-3 flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="size-2 rounded-full bg-ink/20" />
          <span className="ml-2 text-[10px] text-ink-faint">Payment.tsx</span>
        </div>
        <p>
          <span className="text-accent">{"<StepFormBuilder"}</span>
        </p>
        <p className="pl-4">
          <span className="text-ink-muted">steps</span>
          <span className="text-ink-faint">=</span>
          <span className="text-ink">{"{["}</span>
        </p>
        {steps.map((s, i) => (
          <p key={s.title} className="pl-8 transition-colors duration-500">
            <span className={i === step ? "text-accent-2" : "text-ink-faint"}>&quot;{s.title.toLowerCase()}&quot;</span>
            <span className="text-ink-faint">,</span>
            {i === step ? <span className="ml-2 text-accent-2">←</span> : null}
          </p>
        ))}
        <p className="pl-4 text-ink">{"]}"}</p>
        <p className="pl-4">
          <span className="text-ink-muted">onSubmit</span>
          <span className="text-ink-faint">=</span>
          <span className="text-ink">{"{pay}"}</span>
        </p>
        <p className="text-accent">{"/>"}</p>
      </motion.div>
      </ParallaxLayer>

      {/* Téléphone */}
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 4 }}
        animate={{ opacity: 1, y: 0, rotate: 3 }}
        transition={{ duration: 1.1, delay: 0.25 }}
        className="absolute bottom-0 right-[4%] aspect-[9/18.5] w-[54%] rounded-[2.2rem] border border-line-strong bg-bg p-1.5 shadow-[0_50px_100px_-30px_rgb(0_0_0/0.75)]"
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-[1.8rem] border border-line bg-bg-soft px-4 pb-4 pt-7">
          <span className="absolute left-1/2 top-2.5 h-1.5 w-14 -translate-x-1/2 rounded-full bg-ink/15" />

          {/* Progression */}
          <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-ink-faint">
            <span>Étape {step + 1} / {steps.length}</span>
            <span>{current.title}</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-ink/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2"
              animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.45 }}
              className="mt-5 flex flex-1 flex-col"
            >
              <p className="text-lg font-medium tracking-tight text-ink">{current.title}</p>

              {current.fields.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {current.fields.map((field, i) => (
                    <div key={field} className="rounded-xl border border-line bg-surface-strong px-3 py-2.5">
                      <p className="text-[10px] text-ink-faint">{field}</p>
                      {step === 1 && i === 0 ? (
                        <div className="mt-1.5 flex gap-1.5">
                          <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-medium text-accent-ink">Mobile Money</span>
                          <span className="rounded-full border border-line-strong px-2 py-0.5 text-[9px] text-ink-muted">Espèces</span>
                        </div>
                      ) : (
                        <span className="mt-2 block h-1.5 w-2/3 rounded-full bg-ink/20" />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-3 text-center">
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 }}
                    className="grid size-12 place-items-center rounded-full bg-accent-2/15 text-accent-2"
                  >
                    <Check className="size-6" strokeWidth={2.5} />
                  </motion.span>
                  <p className="text-xs text-ink-muted">Paiement validé</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <span className="mt-4 grid h-10 place-items-center rounded-full bg-ink text-xs font-medium text-bg">
            {step === steps.length - 1 ? "Terminer" : "Suivant"}
          </span>
        </div>
      </motion.div>

      {/* Technologies flottantes */}
      <ParallaxLayer x={springX} y={springY} depth={40} className="pointer-events-none absolute inset-0 z-20">
      {chips.map((chip, i) => (
        <motion.span
          key={chip.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -6, 0] }}
          transition={{
            opacity: { delay: 0.8 + i * 0.12, duration: 0.6 },
            scale: { delay: 0.8 + i * 0.12, duration: 0.6 },
            y: { duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 },
          }}
          className={`glass absolute rounded-full px-3 py-1.5 font-mono text-[11px] text-ink-muted ${chip.className}`}
        >
          {chip.label}
        </motion.span>
      ))}
      </ParallaxLayer>
      </motion.div>
    </div>
  );
}

/** Calque qui se décale plus ou moins selon sa « profondeur ». */
function ParallaxLayer({
  x,
  y,
  depth,
  className,
  children,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  depth: number;
  className?: string;
  children: ReactNode;
}) {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform(y, (v) => v * depth);
  return (
    <motion.div style={{ x: tx, y: ty }} className={className}>
      {children}
    </motion.div>
  );
}
