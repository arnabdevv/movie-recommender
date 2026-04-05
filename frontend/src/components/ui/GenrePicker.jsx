import styles from "./GenrePicker.module.css";

export default function GenrePicker({ genres, selected, onChange }) {
  const toggle = (genre) => {
    if (selected.includes(genre)) {
      onChange(selected.filter((g) => g !== genre));
    } else {
      onChange([...selected, genre]);
    }
  };

  return (
    <div className={styles.wrap}>
      {genres.map((genre) => (
        <button
          key={genre}
          type="button"
          className={`${styles.chip} ${selected.includes(genre) ? styles.active : ""}`}
          onClick={() => toggle(genre)}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}
