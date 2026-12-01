import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { siteSettingsApi } from "../../api";

export function PublicAboutPage() {
  const query = useQuery({ queryKey: ["public-site-settings"], queryFn: siteSettingsApi.publicGet, staleTime: 300_000 });
  const settings = query.data;

  return (
    <main className="public-main">
      <Helmet>
        <title>About Taiwo Olaniyi | Scholar, Writer &amp; Literary Critic</title>
        <meta name="description" content="Learn about Taiwo Olaniyi, PhD — scholar, writer, and literary critic." />
      </Helmet>
      <div className="pub-page-wrap pub-about-wrap">
        <p className="public-kicker">ABOUT</p>
        <h1 className="pub-page-title">Taiwo Olaniyi</h1>

        {settings?.about_bio
          ? <div className="pub-about-bio" dangerouslySetInnerHTML={{ __html: settings.about_bio }} />
          : query.isLoading
            ? <p className="pub-about-bio" style={{ color: "var(--muted)" }}>Loading…</p>
            : <p className="pub-about-bio" style={{ color: "var(--muted)" }}>Biography coming soon.</p>}

        {settings?.cv_url && (
          <a href={settings.cv_url} target="_blank" rel="noreferrer" className="button button-primary pub-about-cv-btn">
            <Download size={16} /> Download my CV
          </a>
        )}
      </div>
    </main>
  );
}
