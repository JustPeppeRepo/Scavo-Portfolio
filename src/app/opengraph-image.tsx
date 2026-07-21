import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = siteConfig.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(join(process.cwd(), "public/og-mark.png"));
  const logoSrc = `data:image/png;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          background: "#0d0d0d",
          color: "#f4f1ec",
          padding: 80,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires img */}
        <img
          src={logoSrc}
          width={220}
          height={220}
          alt=""
          style={{ objectFit: "contain" }}
        />
        <div
          style={{
            fontSize: 28,
            letterSpacing: 8,
            opacity: 0.7,
            marginTop: 40,
          }}
        >
          PORTFOLIO FOTOGRAFICO
        </div>
        <div style={{ fontSize: 72, fontStyle: "italic", marginTop: 16 }}>
          {siteConfig.name}
        </div>
        <div style={{ fontSize: 28, marginTop: 20, opacity: 0.8 }}>
          {siteConfig.tagline}
        </div>
      </div>
    ),
    { ...size },
  );
}
