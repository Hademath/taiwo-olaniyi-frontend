import { useInfiniteQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { postsApi } from "../../api";
import { PublicPostCard } from "../../components/PublicPostCard";
import { LoadingState } from "../../components/StateViews";
import { messageFor } from "../../lib/format";

export function PublicCreativeWorksPage() {
  const feed = useInfiniteQuery({
    queryKey: ["public-creative-works"],
    queryFn: ({ pageParam }) => postsApi.publicList(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.current_page < lastPage.last_page ? lastPage.current_page + 1 : undefined,
  });

  const posts = feed.data?.pages.flatMap((p) => p.data) ?? [];

  return (
    <main className="public-main">
      <Helmet>
        <title>Creative Works | Taiwo Olaniyi</title>
        <meta name="description" content="Essays, articles, and creative writing by Taiwo Olaniyi, PhD." />
      </Helmet>
      <div className="pub-page-wrap">
        <p className="public-kicker">CREATIVE WORKS</p>
        <h1 className="pub-page-title">Read my creative works</h1>
        <p className="pub-page-desc">Essays, articles, and writing from across my academic and creative life.</p>
      </div>

      {feed.isError
        ? <div className="pub-page-wrap public-empty">
            <p className="public-kicker">UNAVAILABLE</p>
            <h3>Could not load works.</h3>
            <p>{messageFor(feed.error)}</p>
            <button className="public-load-more" onClick={() => feed.refetch()}>Try again <ArrowRight size={14} /></button>
          </div>
        : feed.isLoading
          ? <div className="public-loading"><LoadingState>Loading works…</LoadingState></div>
          : !posts.length
            ? <div className="pub-page-wrap public-empty"><p className="public-kicker">COMING SOON</p><h3>Creative works will appear here.</h3></div>
            : <div className="pub-page-wrap" style={{ paddingTop: 0 }}>
                <div className="public-post-grid">{posts.map((post, i) => <PublicPostCard key={post.id} post={post} featured={i === 0} />)}</div>
                {feed.hasNextPage && (
                  <div className="load-more-wrap">
                    <button className="public-load-more" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
                      {feed.isFetchingNextPage ? "Loading…" : "More works"} <ArrowDown size={15} />
                    </button>
                  </div>
                )}
              </div>}
    </main>
  );
}
