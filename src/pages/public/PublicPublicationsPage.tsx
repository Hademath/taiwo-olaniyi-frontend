import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { publicationsApi } from "../../api";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";
import type { Publication } from "../../types";

const TYPE_LABELS: Record<Publication["type"], string> = {
  article: "Journal Articles", book: "Books", chapter: "Book Chapters",
  thesis: "Theses", conference: "Conference Papers", report: "Reports",
};

const TYPE_ORDER: Publication["type"][] = ["article", "book", "chapter", "thesis", "conference", "report"];

export function PublicPublicationsPage() {
  const query = useQuery({ queryKey: ["public-publications"], queryFn: () => publicationsApi.publicList() });
  const items = query.data?.data ?? [];

  const byType = items.reduce<Record<string, Publication[]>>((acc, pub) => {
    (acc[pub.type] ??= []).push(pub);
    return acc;
  }, {});

  const activeTypes = TYPE_ORDER.filter((t) => byType[t]?.length);

  return (
    <main className="public-main">
      <Helmet>
        <title>Research | Taiwo Olaniyi</title>
        <meta name="description" content="Research output of Taiwo Olaniyi, PhD — journal articles, books, book chapters, conference papers and more." />
        <meta property="og:title" content="Research | Taiwo Olaniyi" />
        <meta property="og:description" content="Scholarly research and publications by Taiwo Olaniyi, PhD." />
      </Helmet>
      <div className="pub-page-wrap">
        <p className="public-kicker">RESEARCH</p>
        <h1 className="pub-page-title">View my research</h1>
        <p className="pub-page-desc">Peer-reviewed articles, books, chapters, and other scholarly outputs.</p>

        {query.isLoading
          ? <LoadingState>Loading research…</LoadingState>
          : query.isError
            ? <div className="public-empty"><p className="public-kicker">UNAVAILABLE</p><h3>Could not load research.</h3><p>{messageFor(query.error)}</p></div>
            : !items.length
              ? <div className="public-empty"><p className="public-kicker">COMING SOON</p><h3>Research will appear here.</h3></div>
              : activeTypes.map((type) => (
                  <div key={type} className="pub-year-block">
                    <div className="pub-year-heading">
                      <span className="pub-type-subheading">{TYPE_LABELS[type]}</span>
                      <div className="pub-year-rule" />
                    </div>
                    <div className="pub-card-list">
                      {byType[type].sort((a, b) => (b.year ?? 0) - (a.year ?? 0)).map((pub) => <PublicationCard key={pub.id} pub={pub} />)}
                    </div>
                  </div>
                ))}
      </div>
    </main>
  );
}

function PublicationCard({ pub }: { pub: Publication }) {
  return (
    <div className="pub-card">
      <div className="pub-card-inner">
        <div className="pub-card-body">
          <div className="pub-card-top">
            {pub.year && <span className="pub-year-badge">{pub.year}</span>}
          </div>
          <p className="pub-card-title">{pub.title}</p>
          {pub.publisher && <p className="pub-card-publisher">{pub.publisher}</p>}
          {pub.abstract && <div className="pub-card-abstract" dangerouslySetInnerHTML={{ __html: pub.abstract }} />}
        </div>
        {pub.url && (
          <a href={pub.url} target="_blank" rel="noreferrer" className="button button-outline button-small pub-card-link">
            View <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
}
