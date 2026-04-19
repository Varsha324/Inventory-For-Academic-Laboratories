import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";
import "./Login.css";
import API from "../Api";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter all fields");
      return;
    }

    try {
      const res = await API.post("/users/login", { email, password });
      const { accessToken, role } = res.data;

      localStorage.setItem("user", JSON.stringify({ token: accessToken, role }));

      if (role === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <div className="login-logo">
          <div className="login-logo-icon">L</div>
        </div>

        <h1 className="login-title">Lab Inventory System</h1>
        <p className="login-subtitle">Sign in to your account</p>

        <form onSubmit={handleLogin} className="login-form">

          <div className="login-input-group">
            <Mail size={16} />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-input-group">
            <Lock size={16} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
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

          <button type="submit" className="login-btn">
            Sign In
          </button>

        </form>

        <div className="login-divider"><span>OR</span></div>

        <button
          className="google-btn"
          type="button"
          onClick={() => navigate("/student-dashboard")}
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="google" />
          Sign in with Google
        </button>

        <p className="signup-prompt">
          Don't have an account?{" "}
          <span className="signup-link" onClick={() => navigate("/signup")}>
            Create one
          </span>
        </p>

        <div className="login-footer">© 2026 LabStock. All rights reserved.</div>

      </div>
    </div>
  );
}
