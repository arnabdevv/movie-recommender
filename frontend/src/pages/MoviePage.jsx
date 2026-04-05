import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiGetMovieDetail, apiGetSimilarMovies } from "../services/api.js";
import MovieGrid from "../components/ui/MovieGrid.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import styles from "./MoviePage.module.css";

const FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%2312121a'/%3E%3Ctext x='150' y='230' font-family='sans-serif' font-size='14' fill='%234a4950' text-anchor='middle'%3ENo poster%3C/text%3E%3C/svg%3E";

export default function MoviePage() {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [movie, setMovie]       = useState(null);
  const [similar, setSimilar]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    setMovie(null);
    setSimilar([]);

    Promise.all([
      apiGetMovieDetail(id),
      apiGetSimilarMovies(id, 10),
    ])
      .then(([detail, simData]) => {
        setMovie(detail);
        setSimilar(simData.recommendations || []);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError("Movie not found.");
        } else {
          setError("Failed to load movie. Please try again.");
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className={styles.center}><Spinner /></div>
    );
  }

  if (error) {
    return (
      <div className={styles.center}>
        <div className={styles.errorBox}>
          <p className={styles.errorText}>{error}</p>
          <button className={styles.backBtn} onClick={() => navigate("/")}>
            ← Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className={styles.page}>

      {/* Hero section */}
      <div className={styles.hero}>
        {movie.poster_url && (
          <div
            className={styles.heroBg}
            style={{ backgroundImage: `url(${movie.poster_url})` }}
          />
        )}
        <div className={styles.heroOverlay} />

        <div className={`container ${styles.heroContent}`}>
          {/* Poster */}
          <div className={styles.posterWrap}>
            <img
              src={movie.poster_url || FALLBACK}
              alt={movie.title}
              className={styles.poster}
              onError={(e) => { e.target.src = FALLBACK; }}
            />
          </div>

          {/* Info */}
          <div className={styles.info}>
            <button className={styles.backLink} onClick={() => navigate(-1)}>
              ← Back
            </button>

            <h1 className={styles.title}>{movie.title}</h1>

            {/* Meta row */}
            <div className={styles.meta}>
              {movie.release_date && (
                <span className={styles.metaItem}>
                  {movie.release_date.slice(0, 4)}
                </span>
              )}
              {movie.vote_average && (
                <span className={styles.metaItem}>
                  ★ {movie.vote_average.toFixed(1)}
                </span>
              )}
            </div>

            {/* Genres */}
            <div className={styles.genres}>
              {(movie.genres || []).map((g) => (
                <span key={g} className={styles.genre}>{g}</span>
              ))}
            </div>

            {/* Overview */}
            {movie.overview && (
              <p className={styles.overview}>{movie.overview}</p>
            )}

            {/* Cast & Director */}
            <div className={styles.credits}>
              {movie.director && (
                <div className={styles.creditItem}>
                  <span className={styles.creditLabel}>Director</span>
                  <span className={styles.creditValue}>{movie.director}</span>
                </div>
              )}
              {movie.cast?.length > 0 && (
                <div className={styles.creditItem}>
                  <span className={styles.creditLabel}>Cast</span>
                  <span className={styles.creditValue}>
                    {movie.cast.join(", ")}
                  </span>
                </div>
              )}
            </div>

            {/* Keywords */}
            {movie.keywords?.length > 0 && (
              <div className={styles.keywords}>
                {movie.keywords.map((k) => (
                  <span key={k} className={styles.keyword}>{k}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Similar movies */}
      {similar.length > 0 && (
        <section className={styles.similar}>
          <div className="container">
            <h2 className={styles.sectionTitle}>More like this</h2>
            <MovieGrid movies={similar} />
          </div>
        </section>
      )}

    </main>
  );
}
