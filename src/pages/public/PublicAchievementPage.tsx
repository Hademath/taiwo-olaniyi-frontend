import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { achievementsApi } from "../../api";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";
import type { Achievement } from "../../types";

const TYPE_LABELS: Record<Achievement["type"], string> = {
  award: "Award", grant: "Grant", fellowship: "Fellowship",
  recognition: "Recognition", appointment: "Appointment",
};

const TYPE_TONES: Record<Achievement["type"], string> = {
  award: "status-published", grant: "status-draft", fellowship: "status-approved",
  recognition: "status-pending", appointment: "status-approved",
};

export function PublicAchievementPage() {
  const { id = "" } = useParams();
  const query = useQuery({ queryKey: ["public-achievement", id], queryFn: () => achievementsApi.publicGet(id) });

  const ach = query.data;

  if (query.isLoading) return (
    <main className="public-main"><div className="public-loading"><LoadingState>Loading…</LoadingState></div></main>
  );
  if (query.isError || !ach) return (
    <main className="public-main">
      <div className="pub-page-wrap">
        <Link to="/industry" className="public-back-link"><ArrowLeft size={15} /> Back to engagements</Link>
        <div className="public-empty" style={{ marginTop: 32 }}>
          <p className="public-kicker">NOT FOUND</p>
          <h3>This engagement could not be found.</h3>
          {query.isError && <p>{messageFor(query.error)}</p>}
        </div>
      </div>
    </main>
  );

  return (
    <main className="public-main">
      <Helmet>
        <title>{ach.title} | Taiwo Olaniyi</title>
        <meta name="description" content={`${TYPE_LABELS[ach.type]}${ach.institution ? ` — ${ach.institution}` : ""}${ach.year ? `, ${ach.year}` : ""}`} />
        <meta property="og:title" content={`${ach.title} | Taiwo Olaniyi`} />
      </Helmet>

      <div className="pub-page-wrap" style={{ maxWidth: 760 }}>
        <Link to="/industry" className="public-back-link" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 32, color: "var(--muted, #7a7f9a)", fontSize: 11, fontWeight: 700 }}>
          <ArrowLeft size={14} /> All engagements
        </Link>

        <span className={`status-pill ${TYPE_TONES[ach.type]}`} style={{ marginBottom: 20, display: "inline-flex" }}>{TYPE_LABELS[ach.type]}</span>

        <h1 className="pub-page-title" style={{ fontSize: "clamp(28px, 4vw, 44px)", marginBottom: 12 }}>{ach.title}</h1>

        {(ach.institution || ach.year) && (
          <p style={{ color: "var(--muted, #7a7f9a)", fontSize: 14, marginBottom: 32 }}>
            {ach.institution}{ach.institution && ach.year ? " · " : ""}{ach.year}
          </p>
        )}

        {ach.description && (
          <div className="pub-ach-body" dangerouslySetInnerHTML={{ __html: ach.description }} />
        )}
      </div>
    </main>
  );
}
