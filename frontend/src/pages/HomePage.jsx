import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiGetHomeFeed } from "../services/api.js";
import MovieGrid from "../components/ui/MovieGrid.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import styles from "./HomePage.module.css";

const LIMIT = 10;

export default function HomePage() {
  const { user } = useAuth();

  const [movies, setMovies] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // Initial load
  useEffect(() => {
    setLoading(true);
    setError("");
    apiGetHomeFeed(LIMIT, 0)
      .then((data) => {
        setMovies(data);
        setOffset(LIMIT);
        setHasMore(data.length === LIMIT);
      })
      .catch(() => setError("Failed to load movies. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const data = await apiGetHomeFeed(LIMIT, offset);
      setMovies((prev) => [...prev, ...data]);
      setOffset((prev) => prev + LIMIT);
      setHasMore(data.length === LIMIT);
    } catch {
      setError("Failed to load more movies.");
    } finally {
      setLoadingMore(false);
    }
  }, [offset, hasMore, loadingMore]);

  return (
    <main className={styles.page}>
      <div className="container">
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.heading}>
              Hi, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className={styles.sub}>
              Movies picked for you based on{" "}
              <span className={styles.genres}>
                {user?.liked_genres?.join(", ")}
              </span>
            </p>
          </div>
        </div>

        {/* Content */}
        {loading && (
          <div className={styles.center}>
            <Spinner />
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && (
          <>
            <MovieGrid movies={movies} />

            {/* Load More */}
            {hasMore && (
              <div className={styles.loadMoreWrap}>
                <button
                  className={styles.loadMoreBtn}
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <span className={styles.loadingInner}>
                      <Spinner /> Loading…
                    </span>
                  ) : (
                    "Load more"
                  )}
                </button>
              </div>
            )}

            {!hasMore && movies.length > 0 && (
              <p className={styles.endMsg}>You've seen all recommendations</p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
