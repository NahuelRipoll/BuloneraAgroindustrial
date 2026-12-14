"use client";

import Image from "next/image";
import { useState } from "react";
import { canOptimizeThumbnail } from "@/lib/product-image-sources";

export function ProductThumbnail({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState<string>();
  if (!canOptimizeThumbnail(src) || failed === src) {
    return <img src={src} alt={alt} loading="lazy" decoding="async" />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={360}
      height={360}
      sizes="(max-width: 600px) 46vw, (max-width: 900px) 48vw, (max-width: 1200px) 26vw, 300px"
      onError={() => setFailed(src)}
    />
  );
}
