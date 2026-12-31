import React, { useState } from "react";
import * as api from "../api";
import "./LoginPage.css";

const API_BASE = `http://${window.location.hostname}:8000`;

const Icons = {
  user: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  mail: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  ),
  eye: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  eyeOff: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  ),
};

export default function LoginPage({ onLoginSuccess, onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("operator");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const finishAuth = (data) => {
    const token = data.access_token || data.token;
    if (token) {
      localStorage.setItem("token", token);
      localStorage.setItem("access_token", token);
      if (api.setToken) api.setToken(token);
    }
    const callback = onLoginSuccess || onLogin;
    if (callback) callback(data.user || null);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Invalid email or password");
      finishAuth(data);
    } catch (err) {
      setError(err.message || "Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          name: fullName.trim(),
          email: email.trim(),
          password,
          role,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Registration failed");

      if (data.access_token || data.token) {
        finishAuth(data);
      } else {
        const loginRes = await fetch(`${API_BASE}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const loginData = await loginRes.json();
        if (!loginRes.ok) {
          throw new Error(loginData.detail || "Account created! Please sign in.");
        }
        finishAuth(loginData);
      }
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (registerMode) => {
    setError("");
    setIsRegister(registerMode);
  };

  return (
    <div className="auth-stage">
      <div className={`diag-card ${isRegister ? "register-mode" : ""}`}>
        {/* Animated Diagonal Accent Surface */}
        <div className="diag-slash-bg" aria-hidden="true" />

        {/* SIGN IN FORM (Left side when in Sign In mode) */}
        <div className="diag-panel diag-form-signin">
          <div className="diag-eyebrow">MEMBER ACCESS</div>
          <h2 className="diag-title">Sign In</h2>

          {error && !isRegister && <div className="diag-error">{error}</div>}

          <form onSubmit={handleSignIn}>
            <div className="diag-input-group">
              <label>Email</label>
              <div className="diag-input-row">
                <input
                  type="email"
                  placeholder="engineer@plant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <span className="diag-icon">{Icons.mail}</span>
              </div>
            </div>

            <div className="diag-input-group">
              <label>Password</label>
              <div className="diag-input-row">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="diag-icon-btn"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? Icons.eyeOff : Icons.eye}
                </button>
              </div>
            </div>

            <button type="submit" className="diag-btn" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="diag-switch">
            Don&apos;t have an account?{" "}
            <button type="button" onClick={() => toggleMode(true)}>
              Sign Up
            </button>
          </p>
        </div>

        {/* WELCOME BACK COPY (Right side when in Sign In mode) */}
        <div className="diag-panel diag-copy-signin">
          <span className="diag-pill">PREDICTAI</span>
          <h1 className="diag-hero">
            Welcome
            <br />
            <em>Back!</em>
          </h1>
          <p className="diag-desc">
            We&apos;re delighted to have you with us again. Sign in to pick up
            right where you left off.
          </p>
        </div>

        {/* WELCOME COPY (Left side when in Register mode) */}
        <div className="diag-panel diag-copy-register">
          <span className="diag-pill">PREDICTAI</span>
          <h1 className="diag-hero">
            <em>Welcome!</em>
          </h1>
          <p className="diag-desc">
            We&apos;re delighted to have you here. Create your account in
            seconds and reach out anytime you need assistance.
          </p>
        </div>

        {/* REGISTER FORM (Right side when in Register mode) */}
        <div className="diag-panel diag-form-register">
          <div className="diag-eyebrow">NEW MEMBERSHIP</div>
          <h2 className="diag-title">Register</h2>

          {error && isRegister && <div className="diag-error">{error}</div>}

          <form onSubmit={handleRegister}>
            <div className="diag-input-group">
              <label>Full Name</label>
              <div className="diag-input-row">
                <input
                  type="text"
                  placeholder="Rudraksha Shinde"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <span className="diag-icon">{Icons.user}</span>
              </div>
            </div>

            <div className="diag-input-group">
              <label>Email</label>
              <div className="diag-input-row">
                <input
                  type="email"
                  placeholder="engineer@plant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <span className="diag-icon">{Icons.mail}</span>
              </div>
            </div>

            <div className="diag-input-group">
              <label>Password</label>
              <div className="diag-input-row">
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="diag-icon-btn"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPass ? Icons.eyeOff : Icons.eye}
                </button>
              </div>
            </div>

            <div className="diag-input-group">
              <label>Role</label>
              <div className="diag-input-row">
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="operator">Operator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <button type="submit" className="diag-btn" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </button>
          </form>

          <p className="diag-switch">
            Already have an account?{" "}
            <button type="button" onClick={() => toggleMode(false)}>
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
