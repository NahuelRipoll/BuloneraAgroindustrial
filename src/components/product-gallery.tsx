"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
  const [selected, setSelected] = useState(0);
  const prev = () => setSelected((s) => (s - 1 + images.length) % images.length);
  const next = () => setSelected((s) => (s + 1) % images.length);
  return (
    <div>
      <div className="product-main-image">
        <img src={images[selected]} alt={name} />
        {images.length > 1 && (
          <>
            <button type="button" className="gallery-arrow gallery-arrow-prev" onClick={prev} aria-label="Foto anterior">
              <ChevronLeft size={24} />
            </button>
            <button type="button" className="gallery-arrow gallery-arrow-next" onClick={next} aria-label="Foto siguiente">
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>
      {images.length > 1 ? (
        <div className="product-thumbnails">
          {images.map((image, index) => (
            <button
              className={selected === index ? "active" : ""}
              onClick={() => setSelected(index)}
              key={`${image}-${index}`}
            >
              <img src={image} alt={`${name} ${index + 1}`} />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
