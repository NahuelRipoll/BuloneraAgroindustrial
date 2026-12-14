import type { NextConfig } from "next";
import { productImageSources } from "./src/lib/product-image-sources";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: productImageSources.map(({ hostname, prefix, allowQuery }) => ({
      protocol: "https" as const,
      hostname,
      port: "",
      pathname: `${prefix}**`,
      search: allowQuery ? undefined : "",
    })),
  },
  // Los cobros siguen en pruebas: master y Vercel Production siempre los ocultan.
  ...((process.env.VERCEL_ENV === "production" || process.env.VERCEL_GIT_COMMIT_REF === "master") ? {
    env: { NEXT_PUBLIC_MERCADOPAGO_ENABLED: "false" },
  } : {}),
};

export default nextConfig;
