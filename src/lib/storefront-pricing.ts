import type { Product, ProductVariant } from "@/data/products";

export function availablePrice(product: Product) {
  if (!product.variants?.length) return product.stock > 0 ? product : undefined;
  return product.variants.reduce<ProductVariant | undefined>((lowest, variant) =>
    variant.stock > 0 && (!lowest || variant.price < lowest.price) ? variant : lowest, undefined);
}

export function comparePrices(a: Product, b: Product, descending: boolean) {
  const left = availablePrice(a);
  const right = availablePrice(b);
  if (!left || !right) return Number(!left) - Number(!right);
  return descending ? right.price - left.price : left.price - right.price;
}
