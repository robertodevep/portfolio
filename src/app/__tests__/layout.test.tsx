/**
 * Tests : src/app/layout.tsx — layout racine, métadonnées SEO, thème.
 *
 * Le layout rend <html> et <body> : il est rendu en HTML statique
 * (renderToStaticMarkup) plutôt que monté dans le DOM de test.
 */
import { renderToStaticMarkup } from "react-dom/server";
import RootLayout, { metadata, viewport } from "@/app/layout";
import { site } from "@/data/site";

jest.mock("next/navigation", () => ({ usePathname: () => "/" }));

function renderLayout() {
  return renderToStaticMarkup(
    <RootLayout>
      <p>Contenu de la page</p>
    </RootLayout>,
  );
}

describe("RootLayout", () => {
  it("déclare la langue française", () => {
    expect(renderLayout()).toMatch(/<html[^>]*lang="fr"/);
  });

  it("démarre avec le thème Clair par défaut (avant le script)", () => {
    const html = renderLayout();
    expect(html).toMatch(/<html[^>]*data-theme="light"/);
    expect(html).toMatch(/<html[^>]*class="light /);
  });

  it("injecte le script de thème dans le <head>", () => {
    const html = renderLayout();
    const head = html.slice(html.indexOf("<head>"), html.indexOf("</head>"));
    expect(head).toContain('localStorage.getItem("theme")');
  });

  it("publie les données structurées schema.org de la personne", () => {
    const html = renderLayout();
    const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
    expect(match).not.toBeNull();
    const data = JSON.parse(match![1]);
    expect(data).toMatchObject({ "@type": "Person", name: site.fullName, jobTitle: site.title });
    expect(data.sameAs.every((url: string) => url.startsWith("https://"))).toBe(true);
  });

  it("propose un lien d'évitement vers le contenu", () => {
    expect(renderLayout()).toContain('href="#contenu"');
  });

  it("place la page dans <main id=contenu>, entre l'en-tête et le pied de page", () => {
    const html = renderLayout();
    const header = html.indexOf("<header");
    const main = html.indexOf('<main id="contenu"');
    const content = html.indexOf("Contenu de la page");
    const footer = html.indexOf("<footer");
    expect(header).toBeGreaterThan(-1);
    expect(main).toBeGreaterThan(header);
    expect(content).toBeGreaterThan(main);
    expect(footer).toBeGreaterThan(content);
  });
});

describe("metadata", () => {
  it("a un titre par défaut et un modèle de titre", () => {
    const title = metadata.title as { default: string; template: string };
    expect(title.default).toContain(site.name);
    expect(title.template).toContain("%s");
  });

  it("reprend la description du site et une URL canonique", () => {
    expect(metadata.description).toBe(site.description);
    expect(metadata.alternates?.canonical).toBe("/");
  });

  it("autorise l'indexation", () => {
    expect(metadata.robots).toEqual({ index: true, follow: true });
  });

  it("prépare le partage sur les réseaux (Open Graph, Twitter)", () => {
    expect(metadata.openGraph).toMatchObject({ type: "website", locale: site.locale });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });
});

describe("viewport", () => {
  it("définit une couleur de barre pour les modes clair et sombre", () => {
    const colors = viewport.themeColor as Array<{ media: string; color: string }>;
    expect(colors.map((c) => c.media)).toEqual(["(prefers-color-scheme: dark)", "(prefers-color-scheme: light)"]);
  });
});
