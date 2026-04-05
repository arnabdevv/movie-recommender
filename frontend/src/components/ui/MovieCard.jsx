import { useNavigate } from "react-router-dom";
import styles from "./MovieCard.module.css";

const FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect width='200' height='300' fill='%2312121a'/%3E%3Ctext x='100' y='155' font-family='sans-serif' font-size='13' fill='%234a4950' text-anchor='middle'%3ENo poster%3C/text%3E%3C/svg%3E";

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  return (
    <div
      className={styles.card}
      onClick={() => navigate(`/movie/${movie.movie_id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/movie/${movie.movie_id}`)}
    >
      <div className={styles.poster}>
        <img
          src={movie.poster_url || FALLBACK}
          alt={movie.title}
          loading="lazy"
          onError={(e) => { e.target.src = FALLBACK; }}
        />
        <div className={styles.overlay} />
      </div>

      <div className={styles.info}>
        <h3 className={styles.title}>{movie.title}</h3>
        <div className={styles.genres}>
          {(movie.genres || []).slice(0, 3).map((g) => (
            <span key={g} className={styles.genre}>{g}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
