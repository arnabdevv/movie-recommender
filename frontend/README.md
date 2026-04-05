# Movie Recommender — React Frontend

## Tech Stack
- React 18 + Vite (JavaScript)
- React Router v6 — client-side routing
- Axios — API calls with automatic JWT injection
- CSS Modules — scoped styles per component

---

## Project Structure

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Routes + auth guards
├── index.css                 # Global tokens, resets, utilities
│
├── context/
│   └── AuthContext.jsx       # Global auth state (user, login, logout, signup)
│
├── services/
│   └── api.js                # All axios calls — one file, all endpoints
│
├── components/
│   ├── ui/
│   │   ├── MovieCard.jsx     # Clickable movie card with poster
│   │   ├── MovieGrid.jsx     # Responsive grid of MovieCards
│   │   ├── GenrePicker.jsx   # Multi-select genre chip picker
│   │   └── Spinner.jsx       # Loading spinner (inline + fullscreen)
│   └── layout/
│       └── Navbar.jsx        # Sticky top bar — logo, search, user menu
│
└── pages/
    ├── LoginPage.jsx         # Email + password login form
    ├── SignupPage.jsx        # Name, email, password + genre picker
    ├── HomePage.jsx          # Personalized feed with Load More
    ├── MoviePage.jsx         # Movie detail + similar movies
    ├── SearchPage.jsx        # Search by title or genre + Load More
    └── ProfilePage.jsx       # View profile + update genre preferences
```

---

## Setup

### 1. Install dependencies

```bash
cd movie-recommender-frontend
npm install
```

### 2. Make sure the backend is running

```bash
# In the backend folder
uvicorn main:app --reload --port 8000
```

Vite proxies all `/api` requests to `http://localhost:8000` automatically.
No extra environment variable is needed for development.

### 3. Start the dev server

```bash
npm run dev
```

Visit http://localhost:3000

---

## Pages & Routes

| Route          | Page           | Auth required | Description                          |
|----------------|----------------|---------------|--------------------------------------|
| `/login`       | LoginPage      | No            | Sign in with email + password        |
| `/signup`      | SignupPage     | No            | Register + pick liked genres         |
| `/`            | HomePage       | Yes           | Genre-personalized movie feed        |
| `/movie/:id`   | MoviePage      | Yes           | Full detail + similar movies         |
| `/search?q=`   | SearchPage     | Yes           | Search by title or genre             |
| `/profile`     | ProfilePage    | Yes           | Edit genre preferences               |

---

## Auth Flow

1. User signs up or logs in → backend returns a JWT token
2. Token saved in `localStorage`
3. Every API request gets `Authorization: Bearer <token>` injected automatically
4. On 401 response → token is cleared and user is redirected to `/login`
5. On page reload → token is read from localStorage and `/api/auth/me` is called to restore session

---

## Build for production

```bash
npm run build
```

Output goes to `dist/`. Configure your server (Nginx, etc.) to serve `dist/index.html`
for all routes, and proxy `/api` to your FastAPI backend.

### Example Nginx config snippet

```nginx
location /api/ {
    proxy_pass http://localhost:8000;
}

location / {
    root /var/www/movie-frontend/dist;
    try_files $uri $uri/ /index.html;
}
```
