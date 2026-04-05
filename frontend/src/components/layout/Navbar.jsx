import { useState, useRef, useEffect } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery]         = useState("");
  const [menuOpen, setMenuOpen]   = useState(false);
  const userMenuRef               = useRef(null);

  // Close dropdown when clicking outside the user menu
  useEffect(() => {
    if (!menuOpen) return;
    const handleOutsideClick = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
      setQuery("");
      setMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>

        {/* Logo */}
        <NavLink to="/" className={styles.logo}>
          FLICKR
        </NavLink>

        {/* Search */}
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <span className={styles.searchIcon}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </span>
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search movies or genres…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {/* Right side nav */}
        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            Home
          </NavLink>

          {/* User menu */}
          <div className={styles.userMenu} ref={userMenuRef}>
            <button
              className={styles.avatar}
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="User menu"
            >
              {user?.name?.[0]?.toUpperCase() || "U"}
            </button>

            {menuOpen && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownUser}>
                  <span className={styles.dropdownName}>{user?.name}</span>
                  <span className={styles.dropdownEmail}>{user?.email}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <button
                  className={styles.dropdownItem}
                  onClick={() => { setMenuOpen(false); navigate("/profile"); }}
                >
                  Edit preferences
                </button>
                <button
                  className={`${styles.dropdownItem} ${styles.dropdownLogout}`}
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </nav>

      </div>
    </header>
  );
}
