import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";

import LoginPage    from "./pages/LoginPage.jsx";
import SignupPage   from "./pages/SignupPage.jsx";
import HomePage     from "./pages/HomePage.jsx";
import MoviePage    from "./pages/MoviePage.jsx";
import SearchPage   from "./pages/SearchPage.jsx";
import ProfilePage  from "./pages/ProfilePage.jsx";
import Navbar       from "./components/layout/Navbar.jsx";
import Spinner      from "./components/ui/Spinner.jsx";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullscreen />;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullscreen />;
  if (user)    return <Navigate to="/" replace />;
  return children;
}

function Layout({ children }) {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          {/* Public */}
          <Route path="/login"  element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><SignupPage /></PublicOnlyRoute>} />

          {/* Protected */}
          <Route path="/"          element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/movie/:id" element={<ProtectedRoute><MoviePage /></ProtectedRoute>} />
          <Route path="/search"    element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
          <Route path="/profile"   element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}
