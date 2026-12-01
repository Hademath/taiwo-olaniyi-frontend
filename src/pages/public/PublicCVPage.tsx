import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { useEffect } from "react";
import { siteSettingsApi } from "../../api";

export function PublicCVPage() {
  const query = useQuery({ queryKey: ["public-site-settings"], queryFn: siteSettingsApi.publicGet, staleTime: 300_000 });
  const cvUrl = query.data?.cv_url;

  useEffect(() => {
    if (cvUrl) {
      window.location.href = cvUrl;
    }
  }, [cvUrl]);

  return (
    <main className="public-main">
      <Helmet>
        <title>CV | Taiwo Olaniyi</title>
      </Helmet>
      <div className="pub-page-wrap" style={{ textAlign: "center", paddingTop: 80 }}>
        <p className="public-kicker">CURRICULUM VITAE</p>
        <h1 className="pub-page-title">Download my CV</h1>
        {query.isLoading
          ? <p style={{ color: "var(--muted)" }}>Loading…</p>
          : cvUrl
            ? <><p style={{ color: "var(--muted)", marginBottom: 24 }}>Your download should start automatically.</p>
                <a href={cvUrl} target="_blank" rel="noreferrer" className="button button-primary"><Download size={16} /> Download CV</a></>
            : <p style={{ color: "var(--muted)" }}>The CV has not been uploaded yet. Please check back soon.</p>}
      </div>
    </main>
  );
}
