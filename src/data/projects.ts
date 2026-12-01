/**
 * Rôle : source unique des projets PROFESSIONNELS.
 *
 * Pour ajouter une réalisation : copie un objet existant, change le `slug`
 * (il devient l'URL /projets/<slug>) et remplis les champs. Le typage
 * `Project` signale tout champ manquant.
 *
 * Règles de contenu suivies :
 * - chaque fonctionnalité listée a été vérifiée dans le code source ou
 *   l'historique Git (`verification: "verified"`), sinon le niveau de
 *   vérification est indiqué ;
 * - aucune URL interne, clé, identifiant de ticket ou donnée client n'apparaît.
 */
import type { Project } from "@/types";

export const professionalProjects: Project[] = [
  /* ------------------------------------------------------------------ */
  {
    slug: "afrikcash",
    kind: "professional",
    name: "AfrikCash",
    tagline: "Application mobile de collecte et de gestion de caisse",
    summary:
      "Application de caissier : ouverture et clôture de caisse, encaissements espèces et Mobile Money, trésorerie et historique filtrable.",
    categories: ["mobile"],
    role: "Développeur Frontend Mobile — développement principal des écrans",
    organization: "Afrikpay",
    period: "Mai – août 2026",
    context:
      "AfrikCash équipe les agents de collecte : ils ouvrent une session de caisse, encaissent des paiements sur le terrain puis clôturent leur journée avec un reçu.",
    objective:
      "Offrir un outil mobile fiable, lisible en situation réelle (en extérieur, en mouvement) et qui sécurise chaque étape de la manipulation d'argent.",
    problem:
      "Une journée de caisse est un enchaînement strict : ouverture avec solde initial, encaissements multiples, contrôle des écarts, clôture et justificatif. L'interface devait guider l'agent sans lui permettre de sauter une étape.",
    features: [
      "Connexion, création de nouveau mot de passe et gestion de session active",
      "Ouverture de caisse avec confirmation du solde d'ouverture",
      "Encaissement en espèces avec écran récapitulatif",
      "Encaissement Orange Money / MTN MoMo, avec état de paiement en attente et écran de succès",
      "Tableau de bord d'accueil : session active, transactions récentes, actions rapides",
      "Historique des transactions : recherche, filtres par période, statut, moyen de paiement et montant",
      "Détail d'une transaction",
      "Trésorerie : gains, répartition des flux, transactions par moyen de paiement",
      "Clôture de caisse, confirmation du solde de clôture et impression / partage du reçu",
      "Paramètres : profil, pause de session, sécurité, masquage automatique des montants",
    ],
    stack: [
      "React Native",
      "Expo",
      "Expo Router",
      "TypeScript",
      "React Native Paper",
      "Bottom Sheet",
      "Expo Print",
      "Expo Secure Store",
    ],
    contributions: [
      "Implémentation de la quasi-totalité des écrans du parcours caissier (plus de 120 commits)",
      "Architecture de navigation par groupes de routes : splash, authentification, application à onglets",
      "Bibliothèque de composants UI internes : Button, Card, Input, StatCard, AlertDialog, QuickAction…",
      "Système de filtres combinables dans une bottom sheet",
      "Génération et impression du reçu de clôture",
      "Masquage automatique des soldes pour la confidentialité devant le client",
    ],
    challenges: [
      {
        title: "Un parcours sans retour arrière ambigu",
        detail:
          "Chaque étape (ouverture → encaissements → clôture) a son propre écran de confirmation et son récapitulatif, afin que l'agent valide explicitement les montants avant de continuer.",
      },
      {
        title: "Lisibilité des montants",
        detail:
          "Cartes de synthèse, séparateurs et hiérarchie typographique pensés pour lire un montant d'un coup d'œil ; masquage automatique pour ne pas exposer le solde.",
      },
      {
        title: "Filtrer beaucoup de transactions sur mobile",
        detail:
          "Les filtres (période, statut, moyen de paiement, montant) sont regroupés dans une bottom sheet et cumulables avec la recherche.",
      },
    ],
    results: [
      "Parcours caissier complet, de l'ouverture à la clôture avec reçu",
      "Composants UI mutualisés entre tous les écrans de l'application",
    ],
    learnings: [
      "Concevoir une UX autour d'un processus métier strict",
      "Structurer une application Expo Router de taille réelle",
    ],
    visual: { variant: "phone", accent: "#3ee6b0", screens: ["Caisse ouverte", "Encaissement", "Trésorerie"] },
    verification: "verified",
    featured: true,
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "canal-plus-oss-web",
    kind: "professional",
    name: "Canal+ × OSS Web",
    tagline: "Intégration du parcours de reconduction Canal+ dans OSS Web",
    summary:
      "Prise en charge complète d'une fonctionnalité Angular : de l'interface jusqu'à l'intégration des API, avec gestion d'état, des erreurs et tests unitaires.",
    categories: ["web"],
    role: "Développeur Frontend — fonctionnalité prise en charge de bout en bout",
    organization: "Afrikpay",
    period: "Novembre 2026",
    context:
      "OSS Web est l'application web utilisée par les agents pour réaliser des opérations pour le compte de clients. Le besoin : permettre la reconduction et la modification d'abonnements Canal+ directement depuis la plateforme.",
    objective:
      "Livrer un parcours de reconduction Canal+ complet, branché sur les API réelles, robuste face aux erreurs du backend.",
    problem:
      "Le parcours combine plusieurs sources de données (référence décodeur, formules, options, répertoire de numéros) et plusieurs choix utilisateur obligatoires. Il fallait éviter les états incohérents et garder un code testable.",
    features: [
      "Saisie du numéro de décodeur et fiche de référence de l'abonné",
      "Recherche des décodeurs d'un client par numéro de téléphone",
      "Gestion des décodeurs favoris (répertoire de numéros)",
      "Parcours dans une modale : choix de l'action, puis liste des formules à côté de la fiche",
      "Changement de formule, choix obligatoire de la durée et des options",
      "Calcul du total incluant la formule et les options",
      "Paiement de la reconduction et lecture du justificatif",
    ],
    stack: ["Angular", "TypeScript", "RxJS", "API REST", "Jasmine / Karma"],
    contributions: [
      "Module Angular dédié à la reconduction, isolé du reste de l'application",
      "Machine à états pour piloter les étapes du parcours, avec un store dédié",
      "Couche d'accès aux données abstraite : implémentation HTTP et implémentation mock interchangeables",
      "Intégration des API référence, formules, options, répertoire de numéros et paiement",
      "Parseur du justificatif de reconduction",
      "Tests unitaires sur la machine à états, le store, les services et les composants",
    ],
    challenges: [
      {
        title: "Des étapes qui dépendent les unes des autres",
        detail:
          "Une machine à états explicite décrit les transitions autorisées : impossible de payer sans formule, durée et options valides.",
      },
      {
        title: "Développer avant que toutes les API soient prêtes",
        detail:
          "Une interface d'accès aux données avec deux implémentations (mock et HTTP) a permis d'avancer sur l'UI puis de brancher les vraies API sans réécrire les composants.",
      },
      {
        title: "Réponses backend hétérogènes",
        detail:
          "Normalisation des réponses et des erreurs pour afficher des messages compréhensibles au lieu de codes techniques.",
      },
    ],
    results: [
      "Fonctionnalité livrée de la conception à l'intégration API",
      "Code couvert par des tests unitaires sur chaque couche",
    ],
    learnings: [
      "Modéliser un parcours métier sous forme de machine à états",
      "Séparer présentation, état et accès aux données dans Angular",
    ],
    visual: { variant: "browser", accent: "#7c8cff", screens: ["Référence décodeur", "Formules", "Paiement"] },
    verification: "verified",
    featured: true,
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "afrikeuro",
    kind: "professional",
    name: "AfrikEuro",
    tagline: "Application mobile de paiement pour la diaspora africaine",
    summary:
      "Paiement de factures, recharges, portefeuille et bénéficiaires depuis l'Europe. Contribution frontend ciblée sur le catalogue de services.",
    categories: ["mobile"],
    role: "Développeur Frontend Mobile (contributeur)",
    organization: "Afrikpay",
    period: "Octobre 2026",
    context:
      "AfrikEuro permet à la diaspora africaine de payer des services et des factures pour ses proches restés au pays. Le projet est mené par une équipe de plusieurs développeurs.",
    objective:
      "Faire évoluer le catalogue de services pour qu'un utilisateur trouve rapidement les services disponibles dans le pays de destination.",
    problem:
      "Les services varient d'un pays à l'autre : afficher un catalogue unique noyait l'utilisateur sous des services inutilisables pour son bénéficiaire.",
    features: [
      "Authentification, inscription, OTP et code PIN",
      "Services et paiement de factures",
      "Recharges téléphoniques",
      "Historique des opérations et détail d'une transaction",
      "Bénéficiaires et portefeuille",
      "Profil, paramètres, notifications",
      "Assistance : FAQ et contact",
    ],
    stack: [
      "React Native",
      "Expo",
      "Expo Router",
      "TypeScript",
      "NativeWind",
      "Zustand",
      "TanStack Query",
      "AsyncStorage",
      "Jest",
      "rnStepForm",
    ],
    contributions: [
      "Filtrage des services par pays : sélecteur de pays, contexte de services et hook dédié",
      "Tests unitaires du filtrage (hook, contexte, constantes de la zone CEMAC, écran Services)",
      "Documentation technique de la fonctionnalité",
      "Harmonisation de l'en-tête du tableau de bord avec l'identité visuelle Afrikpay",
    ],
    challenges: [
      {
        title: "Filtrer sans casser l'existant",
        detail:
          "Le filtrage est isolé dans un hook réutilisable et couvert par des tests avant d'être branché sur l'écran Services.",
      },
    ],
    results: ["Catalogue de services adapté au pays de l'utilisateur", "Fonctionnalité documentée et testée"],
    learnings: ["Contribuer proprement dans une base de code partagée et outillée (tests, documentation, revue)"],
    visual: { variant: "phone", accent: "#f2b84b", screens: ["Services", "Factures", "Portefeuille"] },
    verification: "verified",
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "afrikoss",
    kind: "professional",
    name: "AfrikOss",
    tagline: "Plateforme de services pour agents — web et mobile",
    summary:
      "Évolution des interfaces de la plateforme OSS et intégration de la bibliothèque Canal Auto dans l'application mobile.",
    categories: ["web", "mobile"],
    role: "Développeur Frontend (contributeur)",
    organization: "Afrikpay",
    context:
      "AfrikOss (OSS) regroupe les outils des agents : opérations pour le compte des clients, paiements, historique. La plateforme existe en version web (Angular) et mobile (React Native).",
    objective:
      "Faire évoluer les fonctionnalités métier de la plateforme et y intégrer des modules réutilisables plutôt que de les redévelopper.",
    problem:
      "Les mêmes parcours (abonnements Canal+, formulaires à étapes) étaient nécessaires dans plusieurs applications : il fallait les mutualiser.",
    features: [
      "Parcours Canal Auto intégré via la bibliothèque partagée",
      "Formulaires à étapes via rnStepForm",
      "Évolutions des interfaces web (voir la fiche Canal+ × OSS Web)",
    ],
    stack: ["Angular", "React Native", "TypeScript", "API REST", "Canal Auto", "rnStepForm"],
    contributions: [
      "Développement et évolution d'interfaces de la plateforme web",
      "Intégration des fonctionnalités métier et consommation des API",
      "Corrections : dépôt Mobile Money (pavé numérique du code PIN), gestion d'une erreur bloquante à la connexion",
      "Intégration de la bibliothèque Canal Auto",
    ],
    challenges: [
      {
        title: "Réutiliser plutôt que dupliquer",
        detail:
          "L'application consomme Canal Auto et rnStepForm comme dépendances : une évolution de ces bibliothèques profite à toutes les applications.",
      },
    ],
    results: ["Fonctionnalités Canal+ disponibles sur la plateforme sans code dupliqué"],
    learnings: ["Travailler sur une plateforme multi-supports avec une équipe nombreuse"],
    visual: { variant: "browser", accent: "#5fd0ff", screens: ["Opérations", "Canal Auto", "Historique"] },
    verification: "partial",
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "glpi-support-mobile",
    kind: "professional",
    name: "GLPI Support Mobile",
    tagline: "Application mobile de création et de suivi de tickets d'assistance",
    summary:
      "Une application qui permet à un client de créer un ticket de support, de décrire son problème et de suivre ses demandes, connectée à GLPI.",
    categories: ["mobile", "web"],
    role: "Développeur — conception et développement (mobile et serveur intermédiaire)",
    organization: "Afrikpay",
    period: "2025",
    context:
      "Le support informatique s'appuie sur GLPI (gestion libre de parc informatique). Les clients n'avaient pas d'interface mobile simple pour signaler un problème.",
    objective:
      "Permettre à un client de créer une demande d'assistance depuis son téléphone et d'en suivre l'avancement, sans accéder à l'interface GLPI.",
    problem:
      "L'API REST de GLPI demande une gestion de session et de jetons qui ne doit pas être exposée dans une application mobile. Un serveur intermédiaire était nécessaire.",
    features: [
      "Inscription, connexion, mot de passe oublié et réinitialisation",
      "Tableau de bord : tickets récents et vue d'ensemble",
      "Création d'un ticket : titre et description du problème",
      "Modification d'un ticket existant",
      "Liste des tickets pour suivre ses demandes",
    ],
    stack: [
      "React Native",
      "Expo",
      "Expo Router",
      "TypeScript",
      "Axios",
      "Node.js",
      "Express",
      "MySQL",
      "API REST GLPI",
    ],
    contributions: [
      "Conception et développement de l'application mobile",
      "Serveur Express intermédiaire : routes d'authentification et de tickets, service GLPI, envoi d'e-mails",
      "Installation, configuration et personnalisation d'une instance GLPI 10",
      "Connecteur PHP vers l'API REST GLPI (ouverture de session, création de ticket)",
      "Rédaction des guides d'installation et de configuration GLPI",
    ],
    challenges: [
      {
        title: "Ne pas exposer les jetons GLPI",
        detail:
          "L'application mobile parle uniquement au serveur Express, qui détient la configuration GLPI et ouvre les sessions API.",
      },
    ],
    results: [
      "Un client peut créer et suivre un ticket depuis son mobile",
      "Chaîne complète : application mobile → serveur → GLPI",
    ],
    learnings: ["Concevoir une architecture client / serveur / outil tiers", "Comprendre les processus ITIL de support"],
    visual: { variant: "phone", accent: "#ff8a5c", screens: ["Nouveau ticket", "Mes tickets", "Suivi"] },
    links: [
      { label: "Application mobile", href: "https://github.com/robertodevep/AfrikpayMobile", kind: "github" },
      { label: "Instance GLPI", href: "https://github.com/robertodevep/glpi-project", kind: "github" },
      { label: "Connecteur PHP", href: "https://github.com/robertodevep/glpi_integrationphp", kind: "github" },
    ],
    verification: "verified",
    featured: true,
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "nofia",
    kind: "professional",
    name: "Nofia",
    tagline: "Application de collecte",
    summary:
      "Application destinée aux opérations de collecte, construite avec des composants réutilisables et la bibliothèque rnStepForm.",
    categories: ["mobile"],
    role: "Développeur Frontend Mobile",
    organization: "Afrikpay",
    context:
      "Nofia est une application destinée aux opérations de collecte. Les détails fonctionnels seront complétés à partir de la documentation du projet.",
    objective: "Proposer des parcours de saisie et de suivi des opérations de collecte.",
    problem:
      "Les formulaires de saisie comportent plusieurs étapes : ils s'appuient sur rnStepForm pour éviter de recoder la navigation et la validation.",
    features: ["Parcours de saisie multi-étapes via rnStepForm", "Interfaces de saisie et de suivi"],
    stack: ["React Native", "TypeScript", "rnStepForm", "API REST"],
    contributions: [
      "Développement et intégration de solutions frontend",
      "Utilisation de composants réutilisables et de rnStepForm",
      "Intégration des services backend",
    ],
    challenges: [],
    results: [],
    learnings: [],
    visual: { variant: "phone", accent: "#c08bff", screens: ["Saisie", "Étapes", "Suivi"] },
    verification: "declared",
  },

  /* ------------------------------------------------------------------ */
  {
    slug: "tradex-qa",
    kind: "professional",
    name: "Tradex",
    tagline: "Assurance qualité et tests fonctionnels",
    summary:
      "Contribution à la qualité logicielle : vérification des parcours, détection et remontée des anomalies, validation des corrections.",
    categories: ["qa"],
    role: "Testeur — assurance qualité (pas de développement de fonctionnalités)",
    organization: "Afrikpay",
    period: "Automne 2025",
    context:
      "Tradex est un produit sur lequel l'équipe avait besoin d'un regard extérieur au développement pour fiabiliser les livraisons.",
    objective: "Détecter les anomalies avant les utilisateurs et sécuriser chaque correction.",
    problem:
      "Sans campagne de test structurée, les régressions passent inaperçues entre deux livraisons.",
    features: [
      "Tests fonctionnels des parcours utilisateur",
      "Vérification des fonctionnalités livrées",
      "Rédaction de comptes rendus d'anomalies",
      "Validation des corrections (re-test)",
    ],
    stack: ["Tests fonctionnels", "Tests mobiles", "Jira", "Rapports d'anomalies"],
    contributions: [
      "Campagnes de tests fonctionnels sur les parcours utilisateur",
      "Rédaction de rapports de remarques réguliers à destination des développeurs",
      "Validation des corrections et suivi jusqu'à résolution",
      "Collaboration directe avec l'équipe de développement",
    ],
    challenges: [
      {
        title: "Rendre une anomalie actionnable",
        detail:
          "Chaque remarque décrit le contexte, les étapes de reproduction et le résultat attendu, pour que le développeur puisse corriger sans aller-retour.",
      },
    ],
    results: ["Anomalies remontées et suivies jusqu'à leur correction"],
    learnings: ["Penser comme l'utilisateur final", "Une meilleure exigence sur mon propre code frontend"],
    visual: { variant: "checklist", accent: "#9be15d", screens: ["Parcours testés", "Anomalies", "Validations"] },
    verification: "partial",
  },
];
