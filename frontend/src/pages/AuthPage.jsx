import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ErrorBanner from "../components/ErrorBanner";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await (isRegister ? register(form) : login(form));
      navigate("/notes");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Authentication failed");
    }
  }

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>{isRegister ? "Create account" : "Welcome back"}</h1>
        <p>{isRegister ? "Start organizing your study notes." : "Sign in to manage your notes."}</p>
        <ErrorBanner message={error} />
        {isRegister && (
          <label>Name<input name="name" value={form.name} onChange={update} minLength="2" required /></label>
        )}
        <label>Email<input type="email" name="email" value={form.email} onChange={update} required /></label>
        <label>Password<input type="password" name="password" value={form.password} onChange={update} minLength="8" required /></label>
        <button disabled={loading}>{loading ? "Please wait..." : isRegister ? "Register" : "Login"}</button>
        {loading && <Spinner label="Authenticating..." />}
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Student Notes?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Login" : "Register"}</Link>
        </p>
      </form>
    </main>
  );
}
