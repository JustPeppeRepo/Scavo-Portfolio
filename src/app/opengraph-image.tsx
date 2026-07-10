import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const runtime = "edge";
export const alt = siteConfig.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0d0d0d",
          color: "#f4f1ec",
          padding: 80,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, opacity: 0.7 }}>
          PORTFOLIO FOTOGRAFICO
        </div>
        <div style={{ fontSize: 96, fontStyle: "italic", marginTop: 24 }}>
          {siteConfig.name}
        </div>
        <div style={{ fontSize: 32, marginTop: 24, opacity: 0.8 }}>
          Moda · Ritratti · Editoriale
        </div>
      </div>
    ),
    { ...size }
  );
}
