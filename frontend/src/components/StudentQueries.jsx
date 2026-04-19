import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Bell,
  LogOut,
  MessageCircle,
  Send,
  ChevronDown,
  ChevronUp,
  Clock,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import "./StudentQueries.css";
import API from "../Api";

// ── decode JWT ──────────────────────────────────
const decodeToken = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1])).user;
  } catch {
    return null;
  }
};

const getTokenInfo = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return {};
    const token = JSON.parse(raw)?.token;
    if (!token) return {};
    const u = decodeToken(token);
    return { name: u?.name || "", email: u?.email || "" };
  } catch {
    return {};
  }
};

export default function StudentQueries() {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const tokenInfo = getTokenInfo();

  // ── form fields ──
  const [fullName,       setFullName]       = useState(tokenInfo.name  || "");
  const [registerNumber, setRegisterNumber] = useState("");
  const [department,     setDepartment]     = useState("");
  const [email,          setEmail]          = useState(tokenInfo.email || "");
  const [subject,        setSubject]        = useState("");
  const [message,        setMessage]        = useState("");
  const [submitting,     setSubmitting]     = useState(false);

  // ── queries list ──
  const [queries,  setQueries]  = useState([]);
  const [expanded, setExpanded] = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [fetched,  setFetched]  = useState(false); // did we attempt a fetch yet?

  // ── fetch queries for a given register number ──
  const fetchMyQueries = async (regNum) => {
    if (!regNum || regNum.trim().length < 3) return;
    setLoading(true);
    setFetched(false);
    try {
      const res = await API.get(`/queries/mine/${regNum.trim()}`);
      setQueries(res.data);
    } catch (err) {
      console.error(err);
      setQueries([]);
    } finally {
      setLoading(false);
      setFetched(true);
    }
  };

  // ── auto-fetch whenever register number changes (debounced 600ms) ──
  useEffect(() => {
    if (!registerNumber || registerNumber.trim().length < 3) {
      setQueries([]);
      setFetched(false);
      return;
    }

    const timer = setTimeout(() => {
      fetchMyQueries(registerNumber);
    }, 600); // wait 600ms after user stops typing

    return () => clearTimeout(timer); // cancel if user keeps typing
  }, [registerNumber]);

  // ── submit new query ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !registerNumber || !department || !email || !subject || !message) {
      alert("Please fill in all fields");
      return;
    }
    setSubmitting(true);
    try {
      await API.post("/queries", {
        student: { fullName, registerNumber, department, email },
        subject,
        message,
      });
      setSubject("");
      setMessage("");
      alert("Query submitted successfully!");
      fetchMyQueries(registerNumber); // refresh list after submit
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit query");
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "2-digit", month: "short", year: "numeric",
        })
      : "—";

  // ── right panel placeholder message ──
  const emptyMessage = () => {
    if (!registerNumber || registerNumber.trim().length < 3)
      return "Enter your register number on the left to load your queries.";
    if (loading)
      return null; // handled separately
    if (fetched && queries.length === 0)
      return "No queries found for this register number.";
    return null;
  };

  return (
    <div className="student-dashboard-container">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>LabStock</h1>
          <p>Inventory System</p>
        </div>

        <nav className="sidebar-nav">
          <SidebarItem
            icon={<LayoutDashboard />}
            label="Student Dashboard"
            active={isActive("/student-dashboard")}
            onClick={() => navigate("/student-dashboard")}
          />
          <SidebarItem
            icon={<ArrowLeftRight />}
            label="Borrow Component"
            active={isActive("/borrow")}
            onClick={() => navigate("/borrow")}
          />
          <SidebarItem
            icon={<Bell />}
            label="Borrow Status"
            active={isActive("/borrow-status")}
            onClick={() => navigate("/borrow-status")}
          />
          <SidebarItem
            icon={<MessageCircle />}
            label="My Queries"
            active={isActive("/my-queries")}
            onClick={() => navigate("/my-queries")}
          />
        </nav>

        <div className="sidebar-footer">
          <button onClick={() => navigate("/login")}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="queries-main">

        <div className="queries-page-header">
          <h2>My Queries</h2>
          <p className="subtitle">Raise a question or concern to the lab admin</p>
        </div>

        <div className="queries-layout">

          {/* ── LEFT: form ── */}
          <div className="query-form-card">

            <div className="qcard-header">
              <MessageCircle size={18} />
              <span>Raise a Query</span>
            </div>

            <form onSubmit={handleSubmit} className="query-form">

              <div className="form-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Register Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 21EC045"
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                  />
                  {/* live hint */}
                  {registerNumber.trim().length >= 3 && (
                    <span className="reg-hint">
                      {loading
                        ? "Fetching your queries..."
                        : fetched
                        ? `${queries.length} quer${queries.length === 1 ? "y" : "ies"} found`
                        : ""}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    placeholder="e.g. ECE"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Subject</label>
                <input
                  type="text"
                  placeholder="Brief subject of your query"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea
                  rows={4}
                  placeholder="Describe your query in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button type="submit" className="submit-query-btn" disabled={submitting}>
                <Send size={15} />
                {submitting ? "Submitting..." : "Submit Query"}
              </button>

            </form>
          </div>

          {/* ── RIGHT: query list ── */}
          <div className="query-list-card">

            <div className="qcard-header">
              <Bell size={18} />
              <span>My Submitted Queries</span>
              <span className="query-count">{queries.length}</span>

              {/* manual refresh button */}
              {registerNumber.trim().length >= 3 && (
                <button
                  className="refresh-btn"
                  onClick={() => fetchMyQueries(registerNumber)}
                  title="Refresh"
                  type="button"
                >
                  <RefreshCw size={13} />
                </button>
              )}
            </div>

            {/* ── states ── */}
            {loading ? (
              <div className="q-empty">
                <div className="q-spinner" />
                <p>Loading your queries...</p>
              </div>
            ) : emptyMessage() ? (
              <div className="q-empty">
                <MessageCircle size={32} strokeWidth={1.2} />
                <p>{emptyMessage()}</p>
              </div>
            ) : (
              <div className="query-list">
                {queries.map((q) => (
                  <div
                    key={q._id}
                    className={`query-item ${q.status === "Answered" ? "answered" : "open"}`}
                  >
                    <div
                      className="query-item-header"
                      onClick={() => setExpanded(expanded === q._id ? null : q._id)}
                    >
                      <div className="query-item-left">
                        <span className={`q-badge ${q.status === "Answered" ? "answered" : "open"}`}>
                          {q.status === "Answered"
                            ? <><CheckCircle size={11} /> Answered</>
                            : <><Clock size={11} /> Open</>}
                        </span>
                        <span className="q-subject">{q.subject}</span>
                      </div>
                      <div className="query-item-right">
                        <span className="q-date">{fmt(q.createdAt)}</span>
                        {expanded === q._id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </div>
                    </div>

                    {expanded === q._id && (
                      <div className="query-item-body">
                        <div className="q-message-box">
                          <p className="q-label">Your message</p>
                          <p className="q-text">{q.message}</p>
                        </div>

                        {q.status === "Answered" && q.adminReply ? (
                          <div className="q-reply-box">
                            <p className="q-label">Admin reply · {fmt(q.repliedAt)}</p>
                            <p className="q-text">{q.adminReply}</p>
                          </div>
                        ) : (
                          <p className="q-pending-note">⏳ Waiting for admin response...</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <div
      className={`sidebar-item ${active ? "active" : ""}`}
      onClick={onClick}
      role="button"
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}
