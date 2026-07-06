import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Foto demo; aggiungere qui l'host reale delle immagini (es. CDN/storage)
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  serverExternalPackages: [
    "@forestadmin/agent",
    "@forestadmin/datasource-sql",
    "sequelize",
    "pg",
  ],
};

export default nextConfig;
