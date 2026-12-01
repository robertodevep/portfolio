/**
 * Rôle : image de partage Open Graph générée (1200 × 630), aux couleurs
 * du site. Utilisée par LinkedIn, Slack, X, etc.
 */
import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name} — ${site.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "radial-gradient(60% 80% at 85% 10%, rgba(91,124,255,0.35), transparent 70%), #07080c",
          color: "#eeebe3",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 26, color: "#a8a59d", letterSpacing: 4 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              border: "2px solid #5b7cff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#eeebe3",
              fontSize: 30,
              fontStyle: "italic",
            }}
          >
            R
          </div>
          {`${site.name.toUpperCase()} — ${site.title.toUpperCase()}`}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 76, lineHeight: 1.02, letterSpacing: -3, maxWidth: 980 }}>
            Des expériences web & mobiles performantes, des bibliothèques réutilisables.
          </div>
          <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#a8a59d" }}>
            {["React Native", "React", "Angular", "TypeScript"].map((tech) => (
              <div key={tech} style={{ border: "1px solid rgba(255,255,255,0.16)", borderRadius: 999, padding: "8px 20px" }}>
                {tech}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
