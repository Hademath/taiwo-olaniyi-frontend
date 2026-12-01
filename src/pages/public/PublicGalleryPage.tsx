import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { galleryApi } from "../../api";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";
import type { GalleryImage } from "../../types";

function Lightbox({ items, index, onClose }: { items: GalleryImage[]; index: number; onClose: () => void }) {
  const [current, setCurrent] = useState(index);

  const prev = () => setCurrent((c) => (c - 1 + items.length) % items.length);
  const next = () => setCurrent((c) => (c + 1) % items.length);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", handler); document.body.style.overflow = ""; };
  }, []);

  const img = items[current];

  return (
    <div className="lightbox-backdrop" onClick={onClose}>
      <button className="lightbox-close" onClick={onClose} aria-label="Close"><X size={22} /></button>

      {items.length > 1 && (
        <button className="lightbox-nav lightbox-prev" onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous">
          <ChevronLeft size={28} />
        </button>
      )}

      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img src={img.image_url} alt={img.title ?? ""} className="lightbox-img" />
        {(img.title || img.caption) && (
          <div className="lightbox-caption">
            {img.title && <strong>{img.title}</strong>}
            {img.caption && <span>{img.caption}</span>}
          </div>
        )}
        {items.length > 1 && (
          <div className="lightbox-counter">{current + 1} / {items.length}</div>
        )}
      </div>

      {items.length > 1 && (
        <button className="lightbox-nav lightbox-next" onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next">
          <ChevronRight size={28} />
        </button>
      )}
    </div>
  );
}

export function PublicGalleryPage() {
  const query = useQuery({ queryKey: ["public-gallery"], queryFn: galleryApi.publicList });
  const items = query.data ?? [];
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <main className="public-main">
      <Helmet>
        <title>Gallery | Taiwo Olaniyi</title>
        <meta name="description" content="A gallery of images from Taiwo Olaniyi." />
      </Helmet>

      {lightboxIndex !== null && (
        <Lightbox items={items} index={lightboxIndex} onClose={() => setLightboxIndex(null)} />
      )}

      <div className="pub-page-wrap">
        <p className="public-kicker">GALLERY</p>
        <h1 className="pub-page-title">Gallery</h1>
        <p className="pub-page-desc">Images and moments from across my academic and professional life.</p>

        {query.isLoading
          ? <LoadingState>Loading gallery…</LoadingState>
          : query.isError
            ? <div className="public-empty"><p className="public-kicker">UNAVAILABLE</p><h3>Could not load gallery.</h3><p>{messageFor(query.error)}</p></div>
            : !items.length
              ? <div className="public-empty"><p className="public-kicker">COMING SOON</p><h3>Gallery images will appear here.</h3></div>
              : <div className="pub-gallery-grid">
                  {items.map((img, i) => (
                    <figure key={img.id} className="pub-gallery-item pub-gallery-clickable" onClick={() => setLightboxIndex(i)}>
                      <img src={img.image_url} alt={img.title ?? ""} loading="lazy" />
                      {(img.title || img.caption) && (
                        <figcaption>
                          {img.title && <strong>{img.title}</strong>}
                          {img.caption && <span>{img.caption}</span>}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>}
      </div>
    </main>
  );
}
