import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login, register } from "../features/store";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await dispatch(
        isRegister
          ? register(form)
          : login({ email: form.email, password: form.password }),
      ).unwrap();
      navigate("/dashboard");
    } catch (e) {
      setError(typeof e === "string" ? e : "Unable to authenticate");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="eyebrow">LEARNHUB ACCOUNT</div>
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">
          {isRegister
            ? "Start building skills with structured learning."
            : "Sign in to continue your learning journey."}
        </p>
        <form onSubmit={submit}>
          {isRegister && (
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={update}
                required
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={update}
              required
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={update}
              minLength="8"
              required
              placeholder="At least 8 characters"
            />
          </label>
          {isRegister && (
            <label>
              Account type
              <select name="role" value={form.role} onChange={update}>
                <option value="student">Student</option>
                <option value="instructor">Instructor</option>
              </select>
            </label>
          )}
          {error && <div className="alert">{error}</div>}
          <button className="btn btn-primary btn-full" disabled={busy}>
            {busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already registered?" : "New to LearnHub?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
