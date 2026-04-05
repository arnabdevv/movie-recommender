import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiGetAllGenres } from "../services/api.js";
import GenrePicker from "../components/ui/GenrePicker.jsx";
import styles from "./AuthPage.module.css";

export default function SignupPage() {
  const { signup }  = useAuth();
  const navigate    = useNavigate();

  const [form, setForm]           = useState({ name: "", email: "", password: "" });
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [allGenres, setAllGenres] = useState([]);
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);

  // Load genre list from backend on mount
  useEffect(() => {
    apiGetAllGenres()
      .then(setAllGenres)
      .catch(() => setAllGenres([]));
  }, []);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (selectedGenres.length === 0) {
      setError("Please select at least one genre you enjoy.");
      return;
    }

    setLoading(true);
    try {
      await signup({ ...form, liked_genres: selectedGenres });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card} style={{ maxWidth: 520 }}>
        <div className={styles.brand}>FLICKR</div>
        <h1 className={styles.heading}>Create your account</h1>
        <p className={styles.sub}>Tell us what you love and we'll do the rest</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label}>Name</label>
            <input
              className={styles.input}
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              required
              autoFocus
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              className={styles.input}
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              className={styles.input}
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
              minLength={6}
            />
          </div>

          {/* Genre picker */}
          <div className={styles.genreSection}>
            <span className={styles.genreLabel}>What genres do you enjoy?</span>
            <span className={styles.genreHint}>Pick as many as you like</span>
            <GenrePicker
              genres={allGenres}
              selected={selectedGenres}
              onChange={setSelectedGenres}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button className={styles.btn} type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Get started"}
          </button>
        </form>

        <p className={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" className={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
