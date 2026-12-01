import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { galleryApi } from "../../api";
import { PageHeading } from "../../components/PageHeading";
import { ConfirmModal } from "../../components/ConfirmModal";
import { EmptyState, ErrorState, LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";

export function GalleryPage() {
  const client = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const query = useQuery({ queryKey: ["admin-gallery"], queryFn: galleryApi.list });

  const remove = useMutation({
    mutationFn: (id: string) => galleryApi.remove(id),
    onSuccess: () => { toast.success("Image removed."); setConfirmId(null); client.invalidateQueries({ queryKey: ["admin-gallery"] }); },
    onError: (e) => toast.error(messageFor(e)),
  });

  async function handleFiles(files: FileList | null) {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append("image", file);
        await galleryApi.upload(form);
      }
      toast.success("Image(s) uploaded.");
      client.invalidateQueries({ queryKey: ["admin-gallery"] });
    } catch (e) {
      toast.error(messageFor(e));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const items = query.data ?? [];

  return (
    <div className="stack-xl">
      <ConfirmModal
        open={confirmId !== null}
        variant="danger"
        title="Delete this image?"
        description="This image will be permanently removed from your gallery."
        confirmLabel="Delete image"
        isPending={remove.isPending}
        onConfirm={() => { if (confirmId) remove.mutate(confirmId); }}
        onCancel={() => setConfirmId(null)}
      />

      <PageHeading eyebrow="YOUR GALLERY" title="Gallery" description="Photos and images from your academic and professional life."
        action={
          <label className={`button button-primary${uploading ? " disabled" : ""}`} style={{ cursor: uploading ? "not-allowed" : "pointer" }}>
            {uploading ? "Uploading…" : <><ImagePlus size={16} /> Add images</>}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => handleFiles(e.target.files)} disabled={uploading} />
          </label>
        }
      />

      {query.isError
        ? <ErrorState message={messageFor(query.error)} retry={() => query.refetch()} />
        : query.isLoading
          ? <LoadingState>Loading gallery…</LoadingState>
          : !items.length
            ? <EmptyState title="No images yet" description="Upload photos and images to build your gallery." action={
                <label className="button button-primary button-small" style={{ cursor: "pointer" }}>
                  <ImagePlus size={15} /> Upload your first image
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
                </label>
              } />
            : <div className="gallery-admin-grid">
                {items.map((img) => (
                  <div key={img.id} className="gallery-admin-item">
                    <img src={img.image_url} alt={img.title ?? ""} />
                    <div className="gallery-admin-overlay">
                      {img.title && <span className="gallery-admin-title">{img.title}</span>}
                      <button className="icon-button danger-quiet" onClick={() => setConfirmId(img.id)} title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>}
    </div>
  );
}
