import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { apiSearch } from "../services/api.js";
import MovieGrid from "../components/ui/MovieGrid.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import styles from "./SearchPage.module.css";

const LIMIT = 20;

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [inputValue, setInputValue] = useState(query);
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);

  // Fetch fresh results whenever the URL query changes
  useEffect(() => {
    if (!query) {
      setMovies([]);
      setTotal(0);
      setHasMore(false);
      return;
    }

    setLoading(true);
    setError("");
    setMovies([]);

    apiSearch(query, LIMIT)
      .then((data) => {
        setMovies(data.results);
        setTotal(data.total);
        setHasMore(data.results.length === LIMIT);
      })
      .catch(() => setError("Search failed. Please try again."))
      .finally(() => setLoading(false));
  }, [query]);

  // Sync local input when URL changes (e.g. from Navbar)
  useEffect(() => {
    setInputValue(query);
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = inputValue.trim();
    if (q) setSearchParams({ q });
  };

  return (
    <main className={styles.page}>
      <div className="container">
        {/* Search bar */}
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <span className={styles.searchIcon}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </span>
          <input
            className={styles.input}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search by movie title or genre…"
            autoFocus
          />
          <button className={styles.submitBtn} type="submit">
            Search
          </button>
        </form>

        {/* Result header */}
        {query && !loading && (
          <div className={styles.resultHeader}>
            {movies.length > 0 ? (
              <p className={styles.resultCount}>
                <span className={styles.queryLabel}>"{query}"</span> — {total}{" "}
                result{total !== 1 ? "s" : ""}
              </p>
            ) : (
              <p className={styles.noResults}>
                No results for{" "}
                <span className={styles.queryLabel}>"{query}"</span>
              </p>
            )}
          </div>
        )}

        {/* Empty state — no query yet */}
        {!query && (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Find your next watch</p>
            <p className={styles.emptySub}>
              Search by movie title (e.g. "Avatar") or a genre (e.g. "Thriller")
            </p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className={styles.center}>
            <Spinner />
          </div>
        )}

        {/* Error */}
        {error && <p className={styles.error}>{error}</p>}

        {/* Results */}
        {!loading && !error && movies.length > 0 && (
          <>
            <MovieGrid movies={movies} />

            {movies.length >= LIMIT && (
              <p className={styles.limitNote}>
                Showing top {LIMIT} results — refine your search for more
                specific results.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
