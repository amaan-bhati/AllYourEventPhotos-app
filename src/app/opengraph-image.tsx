import { ImageResponse } from "next/og";
import { brand } from "@/app-ext/brand";

export const alt = `${brand.name}: ${brand.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Share card: dark canvas, logo, the tagline and a strip of abstract photos. */
export default function Image() {
  const hues = [30, 200, 80, 320, 150, 10, 260];
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#0a0a0a", color: "#fafafa", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 600 }}>
          <div style={{ display: "flex", width: 40, height: 40, border: "3px solid #fafafa", borderRadius: 10, alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, background: "#fafafa" }} />
          </div>
          {brand.name}
        </div>
        <div style={{ display: "flex", marginTop: 64, fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1.05, maxWidth: 960 }}>
          {brand.tagline}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 28, color: "#a1a1a1" }}>One link, a PIN and a selfie. No app for guests.</div>
        <div style={{ display: "flex", gap: 14, marginTop: "auto" }}>
          {hues.map((h, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 140,
                height: 100,
                borderRadius: 14,
                background: `linear-gradient(150deg, hsl(${h} 45% 70%), hsl(${h + 35} 45% 42%))`,
                border: i % 3 === 0 ? "4px solid #3b82f6" : "4px solid transparent",
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
