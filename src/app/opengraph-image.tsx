import { ImageResponse } from "next/og";
import { profile } from "@/content/portfolio";

export const alt = `${profile.name} · ${profile.role} · portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card: a frosted glass panel with name, role and pitch over a faint grid. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000000",
          backgroundImage:
            "radial-gradient(circle at 80% 10%, rgba(251,191,36,0.22), transparent 45%), radial-gradient(circle at 10% 90%, rgba(148,163,184,0.16), transparent 45%), linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 64px 64px, 64px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 1000,
            padding: "64px 72px",
            borderRadius: 40,
            border: "1px solid rgba(255,255,255,0.16)",
            background: "linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, color: "rgba(255,255,255,0.75)" }}>
            <div style={{ display: "flex", width: 12, height: 12, borderRadius: 6, background: "#34d399", marginRight: 14 }} />
            {profile.availability}
          </div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, marginTop: 26, color: "#ffffff", letterSpacing: -3 }}>{profile.name}</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 8, color: "#8af0ff" }}>{profile.role}</div>
          <div style={{ display: "flex", fontSize: 26, marginTop: 30, color: "rgba(255,255,255,0.6)", lineHeight: 1.45 }}>{profile.headline}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
