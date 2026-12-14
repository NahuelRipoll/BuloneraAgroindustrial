// Compartido entre la configuración de Next y las miniaturas del catálogo.
const storage = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const productImageSources = [
  ...(storage?.startsWith("https://") ? [
    { hostname: new URL(storage).hostname, prefix: "/storage/v1/object/public/product-images/" },
  ] : []),
  { hostname: "pimdatacdn.bahco.com", prefix: "/media/" },
  { hostname: "www.cer.com.ar", prefix: "/web/image/product.template/", allowQuery: true },
  { hostname: "www.gammaherramientas.com.ar", prefix: "/web/wp-content/uploads/" },
  { hostname: "www.chemicalsud.com", prefix: "/wp-content/uploads/" },
  { hostname: "elsoldador.com.ar", prefix: "/contenido/uploads/" },
  { hostname: "crossmaster.com.ar", prefix: "/wp-content/uploads/" },
  { hostname: "umi-herramientas.com.ar", prefix: "/wp/wp-content/uploads/" },
];

export function canOptimizeThumbnail(src: string) {
  if (!src.startsWith("https://")) return false;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return false;
  }
  if (url.port || url.username || url.password || url.hash || /\.svg$/i.test(url.pathname)) return false;
  return productImageSources.some(source =>
    url.hostname === source.hostname && url.pathname.startsWith(source.prefix) &&
    (!url.search || source.allowQuery));
}
