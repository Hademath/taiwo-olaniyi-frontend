import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { galleryApi } from "../../api";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";

export function PublicGalleryPage() {
  const query = useQuery({ queryKey: ["public-gallery"], queryFn: galleryApi.publicList });
  const items = query.data ?? [];

  return (
    <main className="public-main">
      <Helmet>
        <title>Gallery | Taiwo Olaniyi</title>
        <meta name="description" content="A gallery of images from Taiwo Olaniyi." />
      </Helmet>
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
                  {items.map((img) => (
                    <figure key={img.id} className="pub-gallery-item">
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
