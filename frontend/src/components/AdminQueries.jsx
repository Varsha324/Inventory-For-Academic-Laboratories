import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  LogOut,
  Clock,
  MessageCircle,
  CheckCircle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";
import "./AdminQueries.css";
import API from "../Api";

export default function AdminQueries() {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const [queries,   setQueries]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [expanded,  setExpanded]  = useState(null);
  const [replies,   setReplies]   = useState({});   // { [id]: replyText }
  const [sending,   setSending]   = useState(null);
  const [search,    setSearch]    = useState("");
  const [filter,    setFilter]    = useState("All"); // All | Open | Answered

  // ── fetch ──
  const fetchQueries = async () => {
    try {
      const res = await API.get("/queries");
      setQueries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQueries(); }, []);

  // ── reply ──
  const handleReply = async (id) => {
    const text = replies[id]?.trim();
    if (!text) { alert("Reply cannot be empty"); return; }
    setSending(id);
    try {
      await API.put(`/queries/${id}/reply`, { adminReply: text });
      setReplies((prev) => ({ ...prev, [id]: "" }));
      fetchQueries();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send reply");
    } finally {
      setSending(null);
    }
  };

  // ── delete ──
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this query?")) return;
    try {
      await API.delete(`/queries/${id}`);
      fetchQueries();
    } catch (err) {
      alert("Failed to delete");
    }
  };

  const fmt = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

  // ── filter + search ──
  const visible = queries
    .filter((q) => filter === "All" || q.status === filter)
    .filter((q) => {
      const term = search.toLowerCase();
      return (
        q.student?.fullName?.toLowerCase().includes(term) ||
        q.student?.registerNumber?.toLowerCase().includes(term) ||
        q.subject?.toLowerCase().includes(term)
      );
    });

  const openCount     = queries.filter((q) => q.status === "Open").length;
  const answeredCount = queries.filter((q) => q.status === "Answered").length;

  return (
    <div className="dashboard-container">

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>LabStock</h1>
          <p>Inventory System</p>
        </div>

        <nav className="sidebar-nav">
          <SidebarItem icon={<LayoutDashboard />} label="Dashboard"
            active={isActive("/dashboard")}      onClick={() => navigate("/dashboard")} />
          <SidebarItem icon={<Box />}             label="Components"
            active={isActive("/components")}     onClick={() => navigate("/components")} />
          <SidebarItem icon={<Box />}             label="Borrow Requests"
            active={isActive("/admin-requests")} onClick={() => navigate("/admin-requests")} />
          <SidebarItem icon={<Box />}             label="Active Loans"
            active={isActive("/active-loans")}   onClick={() => navigate("/active-loans")} />
             <SidebarItem icon={<MessageCircle />}   label="Student Queries"
            active={isActive("/admin-queries")}  onClick={() => navigate("/admin-queries")} />
          <SidebarItem icon={<Bell />}            label="Notifications"
            active={isActive("/notifications")}  onClick={() => navigate("/notifications")} />
         
        </nav>

        <div className="sidebar-footer">
          <button onClick={() => navigate("/login")}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="admin-queries-main">

        <div className="queries-page-header">
          <h2>Student Queries</h2>
          <p className="subtitle">View and respond to queries raised by students</p>
        </div>

        {/* ── Stat row ── */}
        <div className="aq-stats">
          <div className="aq-stat-card">
            <div className="aq-stat-icon all"><MessageCircle size={20} /></div>
            <div><h3>{queries.length}</h3><p>Total</p></div>
          </div>
          <div className="aq-stat-card">
            <div className="aq-stat-icon open"><Clock size={20} /></div>
            <div><h3>{openCount}</h3><p>Open</p></div>
          </div>
          <div className="aq-stat-card">
            <div className="aq-stat-icon answered"><CheckCircle size={20} /></div>
            <div><h3>{answeredCount}</h3><p>Answered</p></div>
          </div>
        </div>

        {/* ── Controls ── */}
        <div className="aq-controls">
          <div className="aq-search">
            <Search size={15} />
            <input
              placeholder="Search by name, roll no or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="aq-filters">
            {["All", "Open", "Answered"].map((f) => (
              <button
                key={f}
                className={`aq-filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* ── Query list ── */}
        {loading ? (
          <p className="aq-empty">Loading queries...</p>
        ) : visible.length === 0 ? (
          <div className="aq-empty">
            <MessageCircle size={40} strokeWidth={1.2} />
            <p>No queries found</p>
          </div>
        ) : (
          <div className="aq-list">
            {visible.map((q) => (
              <div key={q._id} className={`aq-card ${q.status === "Answered" ? "answered" : "open"}`}>

                {/* ── Card header ── */}
                <div
                  className="aq-card-header"
                  onClick={() => setExpanded(expanded === q._id ? null : q._id)}
                >
                  <div className="aq-card-left">

                    {/* Student avatar */}
                    <div className="aq-avatar">
                      {q.student?.fullName?.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase()}
                    </div>

                    <div className="aq-student-info">
                      <strong>{q.student?.fullName}</strong>
                      <span>{q.student?.registerNumber} · {q.student?.department}</span>
                    </div>

                    <div className="aq-subject-pill">{q.subject}</div>

                  </div>

                  <div className="aq-card-right">
                    <span className="aq-date">{fmt(q.createdAt)}</span>
                    <span className={`aq-badge ${q.status === "Answered" ? "answered" : "open"}`}>
                      {q.status === "Answered"
                        ? <><CheckCircle size={11} /> Answered</>
                        : <><Clock size={11} /> Open</>}
                    </span>
                    <button
                      className="aq-delete-btn"
                      onClick={(e) => { e.stopPropagation(); handleDelete(q._id); }}
                      title="Delete query"
                    >
                      <Trash2 size={14} />
                    </button>
                    {expanded === q._id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </div>
                </div>

                {/* ── Expanded body ── */}
                {expanded === q._id && (
                  <div className="aq-card-body">

                    {/* Student email */}
                    <p className="aq-email">📧 {q.student?.email}</p>

                    {/* Query message */}
                    <div className="aq-message-box">
                      <p className="aq-box-label">Student's Query</p>
                      <p className="aq-box-text">{q.message}</p>
                    </div>

                    {/* Existing reply */}
                    {q.status === "Answered" && q.adminReply && (
                      <div className="aq-reply-display">
                        <p className="aq-box-label">Your Reply · {fmt(q.repliedAt)}</p>
                        <p className="aq-box-text">{q.adminReply}</p>
                      </div>
                    )}

                    {/* Reply textarea */}
                    <div className="aq-reply-form">
                      <textarea
                        rows={3}
                        placeholder={q.status === "Answered" ? "Update your reply..." : "Type your reply here..."}
                        value={replies[q._id] || ""}
                        onChange={(e) =>
                          setReplies((prev) => ({ ...prev, [q._id]: e.target.value }))
                        }
                      />
                      <button
                        className="aq-reply-btn"
                        onClick={() => handleReply(q._id)}
                        disabled={sending === q._id}
                      >
                        <Send size={14} />
                        {sending === q._id ? "Sending..." : q.status === "Answered" ? "Update Reply" : "Send Reply"}
                      </button>
                    </div>

                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <div className={`sidebar-item ${active ? "active" : ""}`} onClick={onClick} role="button">
      {icon}
      <span>{label}</span>
    </div>
  );
}
