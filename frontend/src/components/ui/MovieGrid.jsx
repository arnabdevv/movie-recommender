import MovieCard from "./MovieCard.jsx";
import styles from "./MovieGrid.module.css";

export default function MovieGrid({ movies }) {
  if (!movies || movies.length === 0) {
    return <p className={styles.empty}>No movies found.</p>;
  }
  return (
    <div className={styles.grid}>
      {movies.map((movie) => (
        <MovieCard key={movie.movie_id} movie={movie} />
      ))}
    </div>
  );
}
