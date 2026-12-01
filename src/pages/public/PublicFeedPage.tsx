import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Download, ExternalLink } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { achievementsApi, postsApi, publicationsApi, siteSettingsApi } from "../../api";
import { PublicPostCard } from "../../components/PublicPostCard";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";
import type { Achievement, Publication } from "../../types";

const PUB_LABELS: Record<Publication["type"], string> = {
  article: "Article", book: "Book", chapter: "Chapter",
  thesis: "Thesis", conference: "Conference", report: "Report",
};
const ACH_LABELS: Record<Achievement["type"], string> = {
  award: "Award", grant: "Grant", fellowship: "Fellowship",
  recognition: "Recognition", appointment: "Appointment",
};

export function PublicFeedPage() {
  const feed = useInfiniteQuery({
    queryKey: ["public-posts"],
    queryFn: ({ pageParam }) => postsApi.publicList(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.current_page < lastPage.last_page ? lastPage.current_page + 1 : undefined,
  });
  const pubsQuery = useQuery({ queryKey: ["public-publications-preview"], queryFn: () => publicationsApi.publicList(), staleTime: 60_000 });
  const achsQuery = useQuery({ queryKey: ["public-achievements-preview"], queryFn: () => achievementsApi.publicList(), staleTime: 60_000 });
  const settingsQuery = useQuery({ queryKey: ["public-site-settings"], queryFn: siteSettingsApi.publicGet, staleTime: 300_000 });

  const posts = feed.data?.pages.flatMap((page) => page.data) ?? [];
  const settings = settingsQuery.data;
  const profilePhoto = settings?.profile_photo_url;
  const cvUrl = settings?.cv_url;

  const recentPubs = pubsQuery.data?.data.slice(0, 3) ?? [];
  const recentAchs = achsQuery.data?.data.slice(0, 4) ?? [];

  const researchAreas = ["Literary Criticism", "African Literature", "English Language Studies", "Postcolonial Theory", "Language & Identity"];

  return (
    <main className="public-main">
      <Helmet>
        <title>Taiwo Olaniyi | Scholar, Writer & Literary Critic</title>
        <meta name="description" content="The scholarly portfolio of Taiwo Olaniyi — literary critic, essayist, and researcher in English literature, language studies, and literary theory. Essays, publications, and academic research." />
        <link rel="canonical" href="https://olaniyitaiwo.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://olaniyitaiwo.com/" />
      </Helmet>
      <section className="scholar-hero">
        <div className="scholar-hero-inner">
          <div className="scholar-hero-left">
            <p className="public-kicker"><span /> AN ACADEMIC PORTFOLIO</p>
            <h1 className="scholar-hero-name">Taiwo<br />Olaniyi</h1>
            <p className="scholar-hero-title">Scholar · Writer · Literary Critic</p>
            <p className="scholar-hero-bio">{settings?.hero_subtitle ?? "Essays, scholarship, and writing from a career in English literature and language."}</p>
            <div className="scholar-hero-pills">
              {researchAreas.map((area) => (
                <span key={area} className="scholar-pill">{area}</span>
              ))}
            </div>
            <div className="scholar-hero-ctas">
              <a className="scholar-cta-primary" href="#writing"><BookOpen size={16} /> Read my work</a>
              {cvUrl && (
                <a className="scholar-cta-secondary" href={cvUrl} target="_blank" rel="noreferrer"><Download size={16} /> Download CV</a>
              )}
            </div>
          </div>
          <div className="scholar-hero-right">
            <div className="scholar-photo-wrap">
              {profilePhoto
                ? <img src={profilePhoto} alt="Taiwo Olaniyi" className="scholar-photo" />
                : <div className="scholar-photo-placeholder"><span>TО</span></div>
              }
              <div className="scholar-photo-ring" />
            </div>
          </div>
        </div>
      </section>

      {/* Writing */}
      <section className="public-feed-section" id="writing">
        <div className="public-section-heading">
          <div><p className="public-kicker">WRITING &amp; ESSAYS</p><h2>Recent writing</h2></div>
          <p>From the archive, the classroom, and the page.</p>
        </div>
        {feed.isError
          ? <PublicError message={messageFor(feed.error)} retry={() => feed.refetch()} />
          : feed.isLoading
            ? <div className="public-loading"><LoadingState>Loading the portfolio...</LoadingState></div>
            : posts.length
              ? <>
                  <div className="public-post-grid">{posts.map((post, index) => <PublicPostCard key={post.id} post={post} featured={index === 0} />)}</div>
                  {feed.hasNextPage && (
                    <div className="load-more-wrap">
                      <button className="public-load-more" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
                        {feed.isFetchingNextPage ? "Loading..." : "More writing"}<ArrowDown size={15} />
                      </button>
                    </div>
                  )}
                </>
              : <div className="public-empty"><p className="public-kicker">WRITING COMING SOON</p><h3>A new portfolio begins here.</h3><p>New writing will appear here as it is published.</p></div>}
      </section>

      {/* Publications */}
      {(recentPubs.length > 0 || pubsQuery.isLoading) && (
        <section className="public-feed-section public-pubs-section">
          <div className="public-section-heading">
            <div><p className="public-kicker">RESEARCH</p><h2>Selected publications</h2></div>
            <Link to="/publications" className="public-section-link">All publications <ArrowUpRight size={14} /></Link>
          </div>
          {pubsQuery.isLoading
            ? <div className="public-loading"><LoadingState>Loading publications...</LoadingState></div>
            : <div className="pub-preview-list">
                {recentPubs.map((pub) => (
                  pub.url
                    ? <a key={pub.id} href={pub.url} target="_blank" rel="noreferrer" className="pub-preview-row pub-preview-row-link">
                        <div className="pub-preview-left">
                          <span className="pub-year">{pub.year ?? "n.d."}</span>
                          <div className="pub-preview-copy">
                            <strong>{pub.title}</strong>
                            {pub.publisher && <span>{pub.publisher}</span>}
                          </div>
                        </div>
                        <div className="pub-preview-right">
                          <span className="status-pill status-published">{PUB_LABELS[pub.type]}</span>
                          <ExternalLink size={13} className="pub-row-icon" />
                        </div>
                      </a>
                    : <Link key={pub.id} to="/research" className="pub-preview-row pub-preview-row-link">
                        <div className="pub-preview-left">
                          <span className="pub-year">{pub.year ?? "n.d."}</span>
                          <div className="pub-preview-copy">
                            <strong>{pub.title}</strong>
                            {pub.publisher && <span>{pub.publisher}</span>}
                          </div>
                        </div>
                        <div className="pub-preview-right">
                          <span className="status-pill status-published">{PUB_LABELS[pub.type]}</span>
                        </div>
                      </Link>
                ))}
              </div>}
        </section>
      )}

      {/* Achievements */}
      {(recentAchs.length > 0 || achsQuery.isLoading) && (
        <section className="public-feed-section public-achs-section">
          <div className="public-section-heading">
            <div><p className="public-kicker">RECOGNITION</p><h2>Selected achievements</h2></div>
            <Link to="/achievements" className="public-section-link">All achievements <ArrowUpRight size={14} /></Link>
          </div>
          {achsQuery.isLoading
            ? <div className="public-loading"><LoadingState>Loading achievements...</LoadingState></div>
            : <div className="ach-preview-grid">
                {recentAchs.map((ach) => (
                  <Link key={ach.id} to={`/industry/${ach.id}`} className="ach-preview-card ach-preview-card-link">
                    <div className="ach-preview-year">{ach.year ?? "n.d."}</div>
                    <strong>{ach.title}</strong>
                    {ach.institution && <span>{ach.institution}</span>}
                    <span className="status-pill status-approved" style={{ marginTop: 6 }}>{ACH_LABELS[ach.type]}</span>
                  </Link>
                ))}
              </div>}
        </section>
      )}

      {/* About */}
      <section className="public-about" id="about">
        <p className="public-kicker">ABOUT THIS SITE</p>
        <h2>A space for curiosity,<br />language, and continued learning.</h2>
        <p>This site brings together writing and scholarship from a career in English literature. Essays, research notes, and reflections on language, texts, and ideas.</p>
      </section>
    </main>
  );
}

function PublicError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="public-empty">
      <p className="public-kicker">UNAVAILABLE</p>
      <h3>We could not load the latest writing.</h3>
      <p>{message}</p>
      <button className="public-load-more" onClick={retry}>Try again <ArrowRight size={14} /></button>
    </div>
  );
}
