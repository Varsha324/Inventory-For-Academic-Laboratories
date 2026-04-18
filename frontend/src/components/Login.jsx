import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import "./Login.css";
import API from "../Api";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter all fields");
      return;
    }

    try {

      const res = await API.post("/users/login", {
        email,
        password,
      });

      const { accessToken, role } = res.data;

      // store token
      localStorage.setItem(
        "user",
        JSON.stringify({
          token: accessToken,
          role: role,
        })
      );

      // role redirect
      if (role === "admin") {
        navigate("/dashboard");
      } else {
        navigate("/student-dashboard");
      }

    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const handleGoogleLogin = () => {
    navigate("/student-dashboard");
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h1 className="login-title">Lab Inventory System</h1>
        <p className="login-subtitle">Sign in to continue</p>

        <form onSubmit={handleLogin} className="login-form">

          <div className="login-input-group">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="login-input-group">
            <Lock size={18} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>

        </form>

        <div className="login-divider">
          <span>OR</span>
        </div>

        <button className="google-btn" onClick={handleGoogleLogin}>
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="google"
          />
          Sign in with Google
        </button>

        <div className="login-footer">
          © 2026 LabStock. All rights reserved.
        </div>

      </div>
    </div>
  );
}