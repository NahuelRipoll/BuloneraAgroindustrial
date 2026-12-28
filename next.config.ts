import type { NextConfig } from "next";
import { productImageSources } from "./src/lib/product-image-sources";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    remotePatterns: productImageSources.map(({ hostname, prefix, allowQuery }) => ({
      protocol: "https" as const,
      hostname,
      port: "",
      pathname: `${prefix}**`,
      search: allowQuery ? undefined : "",
    })),
  },
  ...((process.env.VERCEL_ENV === "production" || process.env.VERCEL_GIT_COMMIT_REF === "master") ? {
    env: { NEXT_PUBLIC_MERCADOPAGO_ENABLED: "false", NEXT_PUBLIC_MP_PRODUCTION: process.env.VERCEL_ENV === "production" ? "true" : "false" },
  } : {}),
};

export default nextConfig;
