# =============================================================================
# Rôle : fabriquer l'image Docker de PRODUCTION du portfolio.
#
# Construction « multi-étapes » : chaque étape (FROM … AS …) part d'une image
# propre. Les étapes 1 et 2 contiennent les outils de build (Bun, dépendances
# de dev, sources TypeScript) ; seule l'étape 3 est livrée, avec le strict
# nécessaire pour exécuter le site. Résultat : une image légère et sans code
# source ni outils inutiles.
#
#   1. deps     → installe les dépendances avec Bun (selon bun.lock)
#   2. builder  → compile le site (`bun run build` → .next/standalone)
#   3. runner   → image finale : Node.js + le serveur autonome Next.js
#
# Utilisation (le plus simple, voir compose.yaml) :
#   docker compose up --build        → http://localhost:3000
# Ou sans Compose :
#   docker build -t portfolio .
#   docker run --rm -p 3000:3000 --env-file .env.local portfolio
# =============================================================================

# Versions centralisées : une seule ligne à changer pour monter de version.
ARG NODE_VERSION=22
ARG BUN_VERSION=1.3.10

# Image officielle de Bun, utilisée seulement pour en copier l'exécutable.
FROM oven/bun:${BUN_VERSION}-alpine AS bun

# -----------------------------------------------------------------------------
# Étape commune : Node.js (Alpine = image Linux très légère) + Bun.
# Next.js s'exécute sur Node ; Bun sert de gestionnaire de paquets.
# Les trois étapes partagent la même base (Alpine/musl) : les éventuels
# binaires natifs installés au build fonctionnent donc aussi à l'exécution.
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS base
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
# Désactive l'envoi de statistiques anonymes à Vercel.
ENV NEXT_TELEMETRY_DISABLED=1

# -----------------------------------------------------------------------------
# 1. deps — installation des dépendances
# On copie d'abord UNIQUEMENT package.json et bun.lock : tant qu'ils ne
# changent pas, Docker réutilise cette couche en cache et ne réinstalle rien,
# même si le code source a changé.
# -----------------------------------------------------------------------------
FROM base AS deps
COPY package.json bun.lock ./
#
# Robustesse face à une connexion lente :
#   --mount=type=cache   cache de Bun CONSERVÉ entre deux builds : un paquet
#                        téléchargé une fois ne l'est plus jamais, même si le
#                        build échoue ensuite.
#   --network-concurrency  8 téléchargements simultanés au lieu de 48 : moins
#                        de fichiers tronqués (« Integrity check failed »).
#   boucle de 3 essais   relance automatiquement ; grâce au cache, seuls les
#                        paquets manquants sont retéléchargés.
#   --frozen-lockfile    échoue si bun.lock n'est pas à jour → build reproductible.
#   --backend=copyfile   copie les fichiers depuis le cache (situé sur un autre
#                        volume, les liens physiques n'y sont pas possibles).
ENV BUN_INSTALL_CACHE_DIR=/bun-cache
RUN --mount=type=cache,target=/bun-cache \
    for attempt in 1 2 3; do \
      bun install --frozen-lockfile --network-concurrency=8 --backend=copyfile && exit 0; \
      echo "bun install : essai $attempt échoué, nouvel essai…"; \
    done; \
    exit 1

# -----------------------------------------------------------------------------
# 2. builder — compilation du site
# -----------------------------------------------------------------------------
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Les variables NEXT_PUBLIC_* sont inscrites dans le code AU MOMENT DU BUILD
# (pages pré-rendues, Open Graph, sitemap). Elles se passent donc en argument
# de build, pas au lancement du conteneur.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

# `public/` peut être absent d'un clone Git (dossier vide non versionné) :
# on le crée pour que la copie de l'étape 3 n'échoue pas.
# Le build télécharge aussi les polices Google (next/font) : réseau requis.
RUN mkdir -p public && bun run build

# -----------------------------------------------------------------------------
# 3. runner — image finale, la seule déployée
# Pas de Bun, pas de node_modules complet, pas de sources : uniquement
# le serveur autonome produit par `output: "standalone"`.
# -----------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    # Écoute sur toutes les interfaces, sinon le site est injoignable
    # depuis l'extérieur du conteneur.
    HOSTNAME=0.0.0.0

# Sécurité : le serveur ne tourne pas en root.
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

# server.js + node_modules minimal (fichiers tracés par Next.js).
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Fichiers statiques : non inclus dans standalone, à copier à part.
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# Docker vérifie toutes les 30 s que le site répond (statut « healthy »).
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Les secrets (RESEND_API_KEY, CONTACT_*) ne sont PAS dans l'image :
# ils sont fournis au lancement (--env-file ou compose.yaml).
CMD ["node", "server.js"]
