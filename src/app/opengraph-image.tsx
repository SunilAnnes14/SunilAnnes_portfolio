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
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#f3f1ec",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 4, color: "#141414", textTransform: "uppercase" }}>
          <div style={{ display: "flex", width: 12, height: 12, borderRadius: 6, background: "#ff4f1f", marginRight: 14 }} />
          {profile.availability}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 200, fontWeight: 900, lineHeight: 0.85, color: "#ff4f1f", letterSpacing: -12 }}>
            {profile.name.split(" ")[0].toUpperCase()}
          </div>
          <div style={{ display: "flex", fontSize: 200, fontWeight: 900, lineHeight: 0.85, color: "#141414", letterSpacing: -12, alignSelf: "flex-end" }}>
            {profile.name.split(" ")[1].toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#141414" }}>{profile.motto}</div>
      </div>
    ),
    { ...size },
  );
}
