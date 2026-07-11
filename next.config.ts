import type { NextConfig } from "next";

function parsePublicDomainPattern(
  raw: string | undefined
): { protocol: "http" | "https"; hostname: string; port?: string } | null {
  if (!raw?.trim()) return null;
  try {
    const url = new URL(raw.trim());
    const protocol = url.protocol.replace(":", "") as "http" | "https";
    if (protocol !== "http" && protocol !== "https") return null;
    return {
      protocol,
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
    };
  } catch {
    return null;
  }
}

const r2PublicPattern = parsePublicDomainPattern(process.env.R2_PUBLIC_DOMAIN);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      // MinIO locale (development)
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "9000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
        pathname: "/**",
      },
      // Cloudflare R2 public bucket (*.r2.dev)
      {
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      },
      // Dominio custom / pub R2 da R2_PUBLIC_DOMAIN
      ...(r2PublicPattern
        ? [
            {
              protocol: r2PublicPattern.protocol,
              hostname: r2PublicPattern.hostname,
              ...(r2PublicPattern.port ? { port: r2PublicPattern.port } : {}),
              pathname: "/**",
            },
          ]
        : []),
    ],
  },
  serverExternalPackages: ["pg", "sharp", "@aws-sdk/client-s3"],
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/contact",
        destination: "/contatti",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
