# Movie Recommender — FastAPI Backend

## Project Structure

```
backend/
├── main.py                  # App entry point + CORS + lifespan
├── requirements.txt
├── .env.example             # Copy to .env and fill in values
│
├── core/
│   ├── config.py            # Settings loaded from .env
│   ├── database.py          # PostgreSQL async engine + session
│   └── security.py          # JWT creation/verification, password hashing
│
├── models/
│   ├── __init__.py
│   └── user.py              # SQLAlchemy User table
│
├── schemas/
│   └── schemas.py           # Pydantic request/response models
│
├── services/
│   ├── __init__.py
│   ├── ml_service.py        # Loads .pkl files, recommend/search logic
│   ├── tmdb_service.py      # TMDB API poster & metadata fetching
│   └── user_service.py      # User DB operations (CRUD)
│
├── routers/
│   ├── __init__.py
│   ├── auth.py              # /api/auth/* endpoints
│   └── movies.py            # /api/movies/* endpoints
│
└── ml_models/               # ← ML models & datasets
    ├── Movie Recommender System.ipynb  # Notebook to generate .pkl files
    ├── tmdb_5000_movies.csv  # Raw TMDB movies dataset
    └── tmdb_5000_credits.csv # Raw TMDB credits dataset

    # ⚠️  .pkl files are in .gitignore (see below to regenerate)
```

## Setup

### 1. Clone and install dependencies

```bash
cd backend
python -m venv venv
source venv/bin/activate        #For Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Generate the ML model files (.pkl)

The pickle files (`movies.pkl`, `movies_dict.pkl`, `similarity.pkl`) are required for the recommendation engine but are **not included in the repository** (added to `.gitignore`).

To generate them:

1. Open `ml_models/Movie Recommender System.ipynb` in Jupyter

   ```bash
   jupyter notebook ml_models/Movie\ Recommender\ System.ipynb
   ```

2. Run all cells — this will:
   - Load `tmdb_5000_movies.csv` and `tmdb_5000_credits.csv`
   - Build the ML model using content-based filtering
   - Export `movies.pkl`, `movies_dict.pkl`, and `similarity.pkl` to `ml_models/`

3. Verify the files exist:
   ```bash
   ls ml_models/*.pkl
   ```

> **⚠️ Note:** These files are in `.gitignore` because they are too large (~40MB) to store in version control. Always regenerate them locally after cloning.

### 3. Set up PostgreSQL

```sql
CREATE DATABASE movie_recommender;
```

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable                      | Description                                                      |
| ----------------------------- | ---------------------------------------------------------------- |
| `DATABASE_URL`                | PostgreSQL async connection string (asyncpg)                     |
| `SECRET_KEY`                  | Long random string — run `openssl rand -hex 32`                  |
| `ALGORITHM`                   | JWT algorithm (default: `HS256`)                                 |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime in minutes (default: `10080` = 7 days)            |
| `TMDB_API_KEY`                | From https://www.themoviedb.org/settings/api                     |
| `TMDB_BASE_URL`               | TMDB API base (default: `https://api.themoviedb.org/3`)          |
| `TMDB_IMAGE_BASE_URL`         | TMDB image CDN base (default: `https://image.tmdb.org/t/p/w500`) |
| `MOVIES_PKL_PATH`             | Path to `movies.pkl` (default: `./ml_models/movies.pkl`)         |
| `SIMILARITY_PKL_PATH`         | Path to `similarity.pkl` (default: `./ml_models/similarity.pkl`) |

### 5. Run the server

```bash
uvicorn main:app --reload --port 8000
```

Tables are created automatically on first startup. ML models are loaded into
memory during the lifespan startup event.

### 6. Open API docs

Visit http://localhost:8000/docs for the interactive Swagger UI.

---

## API Endpoints

| Method | Endpoint                   | Auth | Query Params      | Description                     |
| ------ | -------------------------- | ---- | ----------------- | ------------------------------- |
| POST   | `/api/auth/signup`         | No   | —                 | Register + get token            |
| POST   | `/api/auth/login`          | No   | —                 | Login + get token               |
| GET    | `/api/auth/me`             | Yes  | —                 | Current user profile            |
| PATCH  | `/api/auth/me/genres`      | Yes  | —                 | Update liked genres             |
| GET    | `/api/movies/genres`       | No   | —                 | All genres (for sign-up UI)     |
| GET    | `/api/movies/home`         | Yes  | `limit`, `offset` | Personalized genre feed         |
| GET    | `/api/movies/search/query` | Yes  | `q`, `limit`      | Search by title or genre        |
| GET    | `/api/movies/{id}`         | Yes  | —                 | Movie detail (+ live TMDB data) |
| GET    | `/api/movies/{id}/similar` | Yes  | `top_n`           | Content-based similar movies    |
| GET    | `/health`                  | No   | —                 | Health check + ML status        |

### Health check response

```json
{
  "status": "ok",
  "ml_loaded": true,
  "movie_count": 4806
}
```

---

## Using the API

### Sign up

```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rahul",
    "email": "rahul@example.com",
    "password": "secret123",
    "liked_genres": ["Action", "Thriller", "Science Fiction"]
  }'
```

### Login

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -d "username=rahul@example.com&password=secret123"
```

### Get home feed (use token from login)

```bash
curl "http://localhost:8000/api/movies/home?limit=20&offset=0" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get similar movies

```bash
curl "http://localhost:8000/api/movies/19995/similar?top_n=10" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Search

```bash
curl "http://localhost:8000/api/movies/search/query?q=avatar&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
