import { Link, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import WarmUp from "./components/WarmUp";
import ChatBot from "./components/ChatBot";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import NotesPage from "./pages/NotesPage";

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav className="navbar">
        <Link className="brand" to="/notes">Student Notes</Link>
        <div>
          <Link to="/warm-up">React Warm-Up</Link>
          {user && <span className="welcome">Hi, {user.name}</span>}
          {user && <button className="nav-button" onClick={logout}>Logout</button>}
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to={user ? "/notes" : "/login"} replace />} />
        <Route path="/login" element={user ? <Navigate to="/notes" replace /> : <AuthPage mode="login" />} />
        <Route path="/register" element={user ? <Navigate to="/notes" replace /> : <AuthPage mode="register" />} />
        <Route path="/warm-up" element={<WarmUp />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/notes" element={<NotesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && <ChatBot />}
    </>
  );
}
