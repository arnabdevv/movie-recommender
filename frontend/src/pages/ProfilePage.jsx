import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { apiGetAllGenres, apiUpdateGenres } from "../services/api.js";
import GenrePicker from "../components/ui/GenrePicker.jsx";
import styles from "./ProfilePage.module.css";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [allGenres, setAllGenres]         = useState([]);
  const [selectedGenres, setSelectedGenres] = useState(user?.liked_genres || []);
  const [saving, setSaving]               = useState(false);
  const [success, setSuccess]             = useState(false);
  const [error, setError]                 = useState("");

  useEffect(() => {
    apiGetAllGenres()
      .then(setAllGenres)
      .catch(() => {});
  }, []);

  // Sync if user loads late
  useEffect(() => {
    if (user?.liked_genres) setSelectedGenres(user.liked_genres);
  }, [user]);

  const handleSave = async () => {
    if (selectedGenres.length === 0) {
      setError("Please select at least one genre.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess(false);
    try {
      await apiUpdateGenres(selectedGenres);
      await refreshUser();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError("Failed to save preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isDirty =
    JSON.stringify([...selectedGenres].sort()) !==
    JSON.stringify([...(user?.liked_genres || [])].sort());

  return (
    <main className={styles.page}>
      <div className="container">
        <div className={styles.card}>

          {/* Header */}
          <div className={styles.header}>
            <div className={styles.avatar}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className={styles.name}>{user?.name}</h1>
              <p className={styles.email}>{user?.email}</p>
            </div>
          </div>

          <div className={styles.divider} />

          {/* Genre preferences */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Genre preferences</h2>
                <p className={styles.sectionSub}>
                  Your home feed is built from these genres. Update them any time.
                </p>
              </div>
            </div>

            <GenrePicker
              genres={allGenres}
              selected={selectedGenres}
              onChange={setSelectedGenres}
            />

            {/* Feedback messages */}
            {error && <p className={styles.error}>{error}</p>}
            {success && (
              <p className={styles.successMsg}>
                ✓ Preferences saved! Your home feed will refresh.
              </p>
            )}

            {/* Save button */}
            <div className={styles.actions}>
              <button
                className={styles.saveBtn}
                onClick={handleSave}
                disabled={saving || !isDirty}
              >
                {saving ? "Saving…" : "Save preferences"}
              </button>

              {!isDirty && !success && (
                <span className={styles.upToDate}>Up to date</span>
              )}
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
