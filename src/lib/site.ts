export const siteOrigin = process.env.SITE_URL
  ? new URL(process.env.SITE_URL).origin
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined;

export const storefrontImage = "/imagenes/portada-local.jpeg";
