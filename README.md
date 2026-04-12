# Movie Recommender System

A full-stack movie recommendation web application built with **FastAPI** (Python backend) and **React** (TypeScript frontend). The system uses **content-based filtering** with the TMDB dataset to recommend similar movies based on user preferences.

---

## 🎯 Features

- **User Authentication** — Sign up, login, and secure JWT-based sessions
- **Content-based Recommendations** — Get movie suggestions based on content similarity to selected movies
- **Movie Search** — Search by title or filter by genre
- **Movie Details** — View full movie info, ratings, and similar recommendations
- **Genre Preferences** — Update your favorite genres anytime
- **Responsive Design** — Works seamlessly on desktop and mobile

---

## 🏗️ Tech Stack

### Backend

- **FastAPI** — Modern Python async web framework
- **PostgreSQL** — Production-grade relational database
- **SQLAlchemy ORM** — Database abstraction layer
- **JWT** — Secure token-based authentication
- **scikit-learn** — Vector representation and similarity computation
- **TMDB API** — Real movie data integration

### Frontend

- **React 18** — Latest React with hooks
- **Vite** — Next-gen frontend build tool
- **React Router v6** — Client-side routing
- **Axios** — HTTP client with interceptors
- **CSS Modules** — Scoped component styling

---

## 📁 Project Structure

```
movie-recommender/
├── backend/                 # FastAPI application
│   ├── main.py             # App entry point
│   ├── core/               # Config, database, security
│   ├── models/             # SQLAlchemy ORM models
│   ├── schemas/            # Pydantic request/response models
│   ├── services/           # Business logic (ML, TMDB, auth, users)
│   ├── routers/            # API endpoints
│   ├── ml_models/          # ML datasets & Jupyter notebook
│   ├── requirements.txt    # Python dependencies
│   └── README.md           # Backend setup guide
│
├── frontend/                # React application
│   ├── src/
│   │   ├── main.jsx        # Entry point
│   │   ├── App.jsx         # Routes & auth guards
│   │   ├── context/        # Global state (AuthContext)
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Login, Home, Search, etc.)
│   │   └── services/       # API client (Axios)
│   ├── package.json        # npm dependencies
│   ├── vite.config.js      # Vite configuration
│   └── README.md           # Frontend setup guide
│
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+** with pip
- **Node.js 18+** with npm
- **PostgreSQL 12+** (or use local SQLite for testing)
- **Jupyter Notebook** (for ML model generation)

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/movie-recommender.git
cd movie-recommender
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate          # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Generate ML model files
jupyter notebook ml_models/Movie\ Recommender\ System.ipynb
# (Run all cells, then close the notebook)

# Set up environment variables
cp .env.example .env
# Edit .env and fill in:
#   - DATABASE_URL (PostgreSQL connection)
#   - SECRET_KEY (run: openssl rand -hex 32)
#   - TMDB_API_KEY (from https://www.themoviedb.org/settings/api)

# Start the server
uvicorn main:app --reload --port 8000
```

Backend will be available at http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will be available at http://localhost:5173

---

## 📖 Full Documentation

- **[Backend README](./backend/README.md)** — API endpoints, database setup, ML model details
- **[Frontend README](./frontend/README.md)** — Component structure, auth flow, routing

---

## 🔑 Key API Endpoints

| Method | Endpoint                  | Description             |
| ------ | ------------------------- | ----------------------- |
| POST   | `/api/auth/signup`        | Register new user       |
| POST   | `/api/auth/login`         | Login user              |
| GET    | `/api/auth/me`            | Get current user        |
| POST   | `/api/auth/logout`        | Logout user             |
| GET    | `/api/movies/feed`        | Movie recommendations by genre |
| GET    | `/api/movies/search?q=`   | Search movies by title  |
| GET    | `/api/movies/:id`         | Get movie details       |
| GET    | `/api/movies/:id/similar` | Get similar movies      |

See [backend README](./backend/README.md) for full API documentation.

---

## 🧠 How It Works

The recommendation engine uses **content-based filtering** with vector similarity:

1. **Feature Extraction:** Movie data is converted to numerical vectors using CountVectorizer (Bag of Words) with these features:
   - Genres
   - Overview (plot description)
   - Keywords
   - Cast
   - Crew

2. **Similarity Calculation:** Cosine similarity is computed between all movie vectors to build a similarity matrix

3. **User Recommendations:** When you select a movie, the system queries the similarity matrix and returns the most similar movies ranked by similarity score

4. **Authentication:** User login/signup is handled via JWT tokens stored in browser localStorage

---

## ⚠️ Important Notes

### .pkl Files (Vectorized Data)

The pickle files (`movies.pkl`, `movies_dict.pkl`, `similarity.pkl`) contain the vectorized movie data and precomputed similarity matrix. They are **not included** in the repository due to their large size (~40MB).

**You must generate them locally** by running the Jupyter notebook (see Backend Setup step 3). The notebook vectorizes movie features using CountVectorizer and computes cosine similarity scores.

### Environment Variables

- Copy `.env.example` to `.env` in the backend folder
- Never commit `.env` (it's in `.gitignore`)
- Get your TMDB API key from https://www.themoviedb.org/settings/api

---

## 📋 Database Setup

The backend creates tables automatically on first run. But you need a PostgreSQL database:

```sql
CREATE DATABASE movie_recommender;
```

Then update `DATABASE_URL` in `.env`:

```
DATABASE_URL=postgresql+asyncpg://user:password@localhost/movie_recommender
```

---

## 🔧 Development Workflow

### Run everything locally (development)

**Terminal 1 — Backend:**

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

**Terminal 3 — Jupyter (if regenerating models):**

```bash
cd backend
jupyter notebook ml_models/Movie\ Recommender\ System.ipynb
```

### Build for production

**Backend:**

```bash
cd backend
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app
```

**Frontend:**

```bash
cd frontend
npm run build
```

---

## 🐛 Troubleshooting

### "ModuleNotFoundError: No module named 'ml_service'"

- Make sure you're in the `backend/` folder when running `uvicorn`

### "CORS error: Access denied from localhost:5173"

- Check `main.py` has `http://localhost:5173` in `allow_origins`

### "401 Unauthorized"

- Token might have expired. Log out and log back in

### ".pkl files not found"

- Run the Jupyter notebook to regenerate them (see Backend Setup)

### Frontend can't reach backend

- Check backend is running on port 8000
- Check `vite.config.js` has correct proxy settings

---

## 📝 License

This project is created for educational purposes as part of the ML Lab curriculum.

---

## 👥 Authors

**Brainware University — Semester 6 ML Lab PBL**

---

## 🤝 Contributing

For improvements or bug fixes, please:

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

---

## 📞 Support

If you encounter issues:

1. Check [Backend README](./backend/README.md) for backend-specific help
2. Check [Frontend README](./frontend/README.md) for frontend-specific help
3. Review the [Troubleshooting section](#-troubleshooting) above
