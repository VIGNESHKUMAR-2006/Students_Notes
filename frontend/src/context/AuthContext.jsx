import { createContext, useContext, useMemo, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("student-notes-user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  async function authenticate(path, details) {
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/${path}`, details);
      localStorage.setItem("student-notes-token", data.token);
      localStorage.setItem("student-notes-user", JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("student-notes-token");
    localStorage.removeItem("student-notes-user");
    setUser(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      login: (details) => authenticate("login", details),
      register: (details) => authenticate("register", details),
      logout,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
