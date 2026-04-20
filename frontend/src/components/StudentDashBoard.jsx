import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  ArrowLeftRight,
  LogOut,
  TrendingUp,
  Users,
  MessageCircle,
  Clock,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import "./StudentDashBoard.css";
import API from "../Api";

// ── decode JWT to get student name ──────────────
const getStudentName = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return "Student";
    const token = JSON.parse(raw)?.token;
    if (!token) return "Student";
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload?.user?.name || "Student";
  } catch {
    return "Student";
  }
};

export default function StudentDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const studentName = getStudentName();

  const [loans,      setLoans]      = useState([]);
  const [components, setComponents] = useState([]);
  const [loading,    setLoading]    = useState(true);

  // ── same getLoanStatus logic as ActiveLoans.jsx ──
  const getLoanStatus = (loan) => {
    if (loan.status === "Returned") return "Returned";
    if (loan.status === "Approved") {
      const due = loan.dueDate ? new Date(loan.dueDate) : null;
      if (due && due < new Date()) return "Overdue";
      return "Active";
    }
    return loan.status;
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [reqRes, compRes] = await Promise.all([
          API.get("/requests"),    // backend already filters by logged-in student's email
          API.get("/components"),  // global inventory — same for everyone
        ]);
        setLoans(reqRes.data);
        setComponents(compRes.data);
      } catch (err) {
        console.error("Failed to load student dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // ── per-student loan counts ──────────────────────
  const activeCount   = loans.filter((l) => getLoanStatus(l) === "Active").length;
  const overdueCount  = loans.filter((l) => getLoanStatus(l) === "Overdue").length;
  const returnedCount = loans.filter((l) => getLoanStatus(l) === "Returned").length;

  // ── global component totals ──────────────────────
  const totalComponents = components.length;
  const totalAvailable  = components.reduce((sum, c) => sum + (c.availableQuantity || 0), 0);

  const v = (n) => (loading ? "—" : n);

  return (
    <div className="student-dashboard-container">

      {/* ===== Sidebar ===== */}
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

      {/* ===== Main Content ===== */}
      <main className="main-content">

        <div className="dashboard-header">
          <h2>Welcome {studentName} 👋</h2>
          <p className="subtitle">
            Track your borrowed components and lab inventory
          </p>
        </div>

        {/* ── Row 1: lab-wide inventory ── */}
        <div className="stats-grid">

          <StatCard
            title="Total Inventory"
            value={v(totalComponents)}
            subtitle="Unique components in lab"
            color="indigo"
            icon={<Box />}
          />

          <StatCard
            title="Available"
            value={v(totalAvailable)}
            subtitle="Ready to borrow"
            color="green"
            icon={<TrendingUp />}
          />

          <StatCard
            title="My Active Loans"
            value={v(activeCount)}
            subtitle="Currently borrowed by you"
            color="orange"
            icon={<Users />}
          />

          <StatCard
            title="My Overdue"
            value={v(overdueCount)}
            subtitle="Past due date"
            color="pink"
            icon={<AlertTriangle />}
          />

        </div>

        {/* ── Row 2: your personal loan breakdown ── */}
        <p className="section-label">Your loan summary</p>
        <div className="loan-stats">

          <StatCard2
            icon={<Clock size={20} />}
            value={v(activeCount)}
            label="Active"
            color="yellow"
          />

          <StatCard2
            icon={<AlertTriangle size={20} />}
            value={v(overdueCount)}
            label="Overdue"
            color="red"
          />

          <StatCard2
            icon={<CheckCircle size={20} />}
            value={v(returnedCount)}
            label="Returned"
            color="green"
          />

        </div>

      </main>
    </div>
  );
}

/* ===== Sidebar Item ===== */
function SidebarItem({ icon, label, active, onClick }) {
  return (
    <div
      className={`sidebar-item ${active ? "active" : ""}`}
      onClick={onClick}
      style={{ cursor: "pointer" }}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

/* ===== Stat Card — title / value / subtitle style ===== */
function StatCard({ title, value, subtitle, icon, color }) {
  return (
    <div className="stat-card">
      <div>
        <h4>{title}</h4>
        <h3>{value}</h3>
        <span>{subtitle}</span>
      </div>
      <div className={`stat-icon ${color}`}>
        {icon}
      </div>
    </div>
  );
}

/* ===== Stat Card 2 — icon / value / label style (matches ActiveLoans) ===== */
function StatCard2({ icon, value, label, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div>
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
}
