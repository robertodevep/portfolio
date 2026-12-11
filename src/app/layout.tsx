/**
 * Rôle : layout racine — polices, métadonnées SEO / Open Graph, thème,
 * en-tête, pied de page et lien d'évitement pour la navigation clavier.
 */
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { site } from "@/data/site";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SpotlightTracker } from "@/components/providers/SpotlightTracker";
import { ThemeScript } from "@/components/providers/ThemeScript";
import "./globals.css";

/* Typographie : Geist (texte), Geist Mono (détails techniques),
   Instrument Serif italique (mots mis en valeur). */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.title} · React Native, React, Angular`,
    template: `%s — ${site.name}, ${site.title}`,
  },
  description: site.description,
  applicationName: `${site.name} — Portfolio`,
  authors: [{ name: site.fullName, url: site.social.github.href ?? undefined }],
  keywords: [
    "Développeur Frontend",
    "React Native",
    "React",
    "Angular",
    "TypeScript",
    "Expo",
    "Bibliothèques réutilisables",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: "/",
    siteName: `${site.name} — Portfolio`,
    title: `${site.name} — ${site.title}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.title}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080c" },
    { media: "(prefers-color-scheme: light)", color: "#f3f1ec" },
  ],
};

/* Données structurées schema.org (profil de la personne). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  jobTitle: site.title,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Douala", addressCountry: "CM" },
  knowsAbout: ["React Native", "React", "Angular", "TypeScript", "Expo"],
  sameAs: [site.social.github.href, site.social.linkedin.href].filter(Boolean),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="fr"
      data-theme="light"
      className={`light ${geist.variable} ${geistMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-dvh">
        <a
          href="#contenu"
          className="fixed left-4 top-4 z-[80] -translate-y-24 rounded-full bg-ink px-4 py-2 text-sm text-bg transition-transform focus:translate-y-0"
        >
          Aller au contenu
        </a>
        <MotionProvider>
          <ScrollProgress />
          <SpotlightTracker />
          <Header />
          <main id="contenu" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
