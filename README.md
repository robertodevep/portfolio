# Portfolio — Roberto, Frontend Developer

Site personnel construit avec **Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · Motion · Lucide React**.

Gestionnaire de paquets : **Bun** (fichier `bun.lock`).

```bash
bun install        # installer les dépendances
bun run dev        # développement → http://localhost:3000
bun run build      # build de production (vérifie aussi les types)
bun run start      # lancer le build de production
bun run lint       # vérifier le code
```

---

## 1. Architecture

```
src/
├── app/                        ← ROUTES (App Router)
│   ├── layout.tsx              polices, SEO/Open Graph, JSON-LD, header/footer, thème
│   ├── page.tsx                page d'accueil : assemble les sections
│   ├── template.tsx            transition entre les pages
│   ├── globals.css             design system (tokens sombre/clair, utilitaires)
│   ├── projets/[slug]/page.tsx fiche détaillée de chaque projet (générée au build)
│   ├── api/contact/route.ts    envoi du formulaire de contact (Resend)
│   ├── not-found.tsx           page 404
│   ├── opengraph-image.tsx     image de partage générée
│   ├── sitemap.ts · robots.ts  SEO
│   └── icon.svg                favicon
│
├── data/                       ← CONTENU (le seul dossier à modifier au quotidien)
│   ├── site.ts                 identité, liens sociaux, e-mail, CV, navigation
│   ├── projects.ts             projets professionnels
│   ├── libraries.ts            bibliothèques + schéma d'écosystème
│   ├── personal-projects.ts    projets personnels GitHub
│   ├── experience.ts           parcours et formation
│   └── skills.ts               compétences par catégorie
│
├── lib/                        ← LOGIQUE sans interface
│   ├── projects.ts             accès aux projets (getAll, getBySlug, filtres…)
│   ├── contact.ts              validation du formulaire (client + serveur)
│   ├── cv.ts                   détecte la présence du CV dans /public/cv
│   └── utils.ts                cn(), pad()
│
├── components/                 ← PRÉSENTATION
│   ├── layout/                 Header, MobileMenu, ThemeToggle, Footer
│   ├── sections/               une section de la page d'accueil par fichier
│   ├── projects/               ProjectCard
│   ├── libraries/              EcosystemDiagram, IntegrationFan
│   ├── visuals/                HeroComposition, ProjectVisual (illustrations générées)
│   ├── ui/                     Button, SectionHeading, Reveal, Tag, BrandIcons, VerificationBadge
│   └── providers/              MotionProvider, ThemeScript
│
└── types/index.ts              types partagés (Project, Experience…)
```

**Principes**

- **Données ≠ présentation** : les composants n'écrivent aucun contenu en dur ; tout vient de `src/data`, lu via `src/lib`.
- **Serveur par défaut** : seuls les composants interactifs sont marqués `"use client"` (filtres, menu, thème, formulaire, animations).
- **Chaque fichier commence par un commentaire « Rôle : »** qui explique sa responsabilité.

---

## 2. Configuration (à faire avant la mise en ligne)

| Quoi | Où |
| --- | --- |
| Lien LinkedIn | `src/data/site.ts` → `social.linkedin.href` (masqué tant que `null`) |
| E-mail professionnel | `src/data/site.ts` → `email` (masqué tant que `null`) |
| CV téléchargeable | déposer le PDF dans `public/cv/CV-Roberto-Frontend.pdf` → le bouton apparaît au prochain build |
| URL du site | variable `NEXT_PUBLIC_SITE_URL` |
| Formulaire de contact | variables `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (voir `.env.example`) |

Le formulaire fonctionne sans configuration, mais affiche alors « Envoi bientôt disponible ».
Pour l'activer : créer un compte sur [resend.com](https://resend.com), générer une clé API, copier `.env.example` en `.env.local` et remplir les valeurs.

---

## 3. Ajouter un projet

1. Ouvrir `src/data/projects.ts` (pro), `libraries.ts` (bibliothèque) ou `personal-projects.ts` (perso).
2. Copier un objet existant et changer le `slug` → la fiche est créée automatiquement sur `/projets/<slug>`.
3. Renseigner `verification` honnêtement : `verified` (vu dans le code), `partial`, ou `declared`.
4. (Optionnel) Captures réelles : les placer dans `public/projects/<slug>/` et remplir `images`. Elles remplacent alors le texte de la rubrique « Visuels ».
5. Pour qu'il apparaisse dans le parcours, ajouter une mission dans `src/data/experience.ts`.

TypeScript signale tout champ manquant.

---

## 4. Qualité

- **Accessibilité** : lien d'évitement, focus visible, navigation clavier complète, menu mobile avec piège de focus et Échap, `aria-pressed` sur les filtres, annonces `aria-live`, contrastes AA.
- **Animations** : Motion avec `reducedMotion="user"` + CSS `prefers-reduced-motion`.
- **SEO** : métadonnées par page, Open Graph, sitemap, robots, données structurées `Person`.
- **Performance** : pages statiques (pré-rendues au build), polices `next/font`, illustrations en CSS (aucune image lourde).

## 5. Déploiement

Recommandé : **Vercel** (import du dépôt, définir les variables d'environnement, déployer).
Toute plateforme Node.js compatible Next.js 16 convient (`bun run build && bun run start`).
