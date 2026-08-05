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

function tryOrigin(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return null;
  }
}

function buildContentSecurityPolicy(): string {
  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    "https://images.unsplash.com",
    "https://*.googleusercontent.com",
    "https://*.r2.dev",
    "http://127.0.0.1:9000",
    "http://localhost:9000",
  ];

  const r2Origin = tryOrigin(process.env.R2_PUBLIC_DOMAIN);
  if (r2Origin) imgSrc.push(r2Origin);

  const connectSrc = [
    "'self'",
    "https://vitals.vercel-insights.com",
    "http://127.0.0.1:9000",
    "http://localhost:9000",
  ];

  for (const candidate of [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.BETTER_AUTH_URL,
  ]) {
    const origin = tryOrigin(candidate);
    if (origin && !connectSrc.includes(origin)) connectSrc.push(origin);
  }

  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  if (accountId) {
    const r2ApiHost = `${accountId}.r2.cloudflarestorage.com`;
    connectSrc.push(`https://${r2ApiHost}`);
    // Presigned PUT uses virtual-hosted style: {bucket}.{accountId}.r2.cloudflarestorage.com
    connectSrc.push(`https://*.${r2ApiHost}`);

    const bucketName = process.env.R2_BUCKET_NAME?.trim();
    if (bucketName) {
      connectSrc.push(`https://${bucketName}.${r2ApiHost}`);
    }
  }

  const isDevelopment = process.env.NODE_ENV === "development";
  const scriptSrc = isDevelopment
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com"
    : "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc.join(" ")}`,
    "font-src 'self'",
    `connect-src ${connectSrc.join(" ")}`,
    "frame-src https://www.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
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
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "Content-Security-Policy",
    value: buildContentSecurityPolicy(),
  },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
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
      {
        protocol: "https",
        hostname: "*.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
        pathname: "/**",
      },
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
