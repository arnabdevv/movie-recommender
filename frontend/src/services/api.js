import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Attach token automatically to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────

export const apiSignup = (data) =>
  api.post("/auth/signup", data).then((r) => r.data);

export const apiLogin = (email, password) => {
  const form = new URLSearchParams();
  form.append("username", email);
  form.append("password", password);
  return api
    .post("/auth/login", form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    })
    .then((r) => r.data);
};

export const apiGetMe = () =>
  api.get("/auth/me").then((r) => r.data);

export const apiUpdateGenres = (liked_genres) =>
  api.patch("/auth/me/genres", { liked_genres }).then((r) => r.data);

// ── Movies ────────────────────────────────────────────────────────────────────

export const apiGetAllGenres = () =>
  api.get("/movies/genres").then((r) => r.data.genres);

export const apiGetHomeFeed = (limit = 20, offset = 0) =>
  api.get("/movies/home", { params: { limit, offset } }).then((r) => r.data);

export const apiGetMovieDetail = (movieId) =>
  api.get(`/movies/${movieId}`).then((r) => r.data);

export const apiGetSimilarMovies = (movieId, topN = 10) =>
  api.get(`/movies/${movieId}/similar`, { params: { top_n: topN } }).then((r) => r.data);

export const apiSearch = (q, limit = 20) =>
  api.get("/movies/search/query", { params: { q, limit } }).then((r) => r.data);
