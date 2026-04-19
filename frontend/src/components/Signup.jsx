import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, User, Eye, EyeOff, ShieldCheck } from "lucide-react";
import "./Login.css"; // reuse same CSS
import API from "../Api";

export default function Signup() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [role, setRole] = useState("user");        // "user" | "admin" — matches backend enum
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!name || !email || !password || !confirm) {
      alert("Please fill in all fields");
      return;
    }

    if (password !== confirm) {
      alert("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      // POST /api/users/register → signUpUser controller
      await API.post("/users/signup", { name, email, password, role });

      alert("Account created successfully! Please sign in.");
      navigate("/login");
    } catch (error) {
      alert(error.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-logo">
          <div className="login-logo-icon">L</div>
        </div>

        <h1 className="login-title">Create Account</h1>
        <p className="login-subtitle">Register to access LabStock</p>

        <form onSubmit={handleSignup} className="login-form">

          {/* Full Name */}
          <div className="login-input-group">
            <User size={16} />
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
          <div className="login-input-group">
            <Mail size={16} />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="login-input-group">
            <Lock size={16} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="eye-btn"
              onClick={() => setShowPassword((p) => !p)}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Confirm Password */}
          <div className="login-input-group">
            <Lock size={16} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          {/* Role Selector */}
          <div className="role-section">
            <p className="role-label">
              <ShieldCheck size={14} /> Register as
            </p>
            <div className="role-selector">
              <button
                type="button"
                className={`role-btn ${role === "user" ? "active" : ""}`}
                onClick={() => setRole("user")}
              >
                Student
              </button>
              <button
                type="button"
                className={`role-btn ${role === "admin" ? "active" : ""}`}
                onClick={() => setRole("admin")}
              >
                Admin
              </button>
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>

        </form>

        <p className="signup-prompt">
          Already have an account?{" "}
          <span className="signup-link" onClick={() => navigate("/login")}>
            Sign in
          </span>
        </p>

        <div className="login-footer">© 2026 LabStock. All rights reserved.</div>

      </div>
    </div>
  );
}
