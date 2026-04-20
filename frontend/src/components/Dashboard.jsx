import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  LogOut,
  TrendingUp,
  Users,
  MessageCircle,

  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import "./Dashboard.css";
import API from "../Api";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const [loans,      setLoans]      = useState([]);
  const [components, setComponents] = useState([]);
  const [loading,    setLoading]    = useState(true);

  // ── same logic as ActiveLoans.jsx ──────────────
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
          API.get("/requests"),
          API.get("/components"),
        ]);
        setLoans(reqRes.data);
        setComponents(compRes.data);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // ── counts — exactly matching ActiveLoans.jsx ──
  const activeCount   = loans.filter((l) => getLoanStatus(l) === "Active").length;
  const overdueCount  = loans.filter((l) => getLoanStatus(l) === "Overdue").length;
  const returnedCount = loans.filter((l) => getLoanStatus(l) === "Returned").length;

  // ── component totals ───────────────────────────
  const totalComponents = components.length;
  const totalAvailable  = components.reduce((sum, c) => sum + (c.availableQuantity || 0), 0);

  const v = (n) => (loading ? "—" : n);

  return (
    <div className="dashboard-container">

      {/* ===== Sidebar ===== */}
      <aside className="sidebar">

        <div className="sidebar-header">
          <h1>LabStock</h1>
          <p>Inventory System</p>
        </div>

        <nav className="sidebar-nav">

          <SidebarItem
            icon={<LayoutDashboard />}
            label="Dashboard"
            active={isActive("/dashboard")}
            onClick={() => navigate("/dashboard")}
          />

          <SidebarItem
            icon={<Box />}
            label="Components"
            active={isActive("/components")}
            onClick={() => navigate("/components")}
          />

          <SidebarItem
            icon={<Box />}
            label="Borrow Requests"
            active={isActive("/admin-requests")}
            onClick={() => navigate("/admin-requests")}
          />

          <SidebarItem
            icon={<Box />}
            label="Active Loans"
            active={isActive("/active-loans")}
            onClick={() => navigate("/active-loans")}
          />

          <SidebarItem
            icon={<MessageCircle />}
            label="Student Queries"
            active={isActive("/admin-queries")}
            onClick={() => navigate("/admin-queries")}
          />

          <SidebarItem
            icon={<Bell />}
            label="Notifications"
            active={isActive("/notifications")}
            onClick={() => navigate("/notifications")}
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
          <div>
            <h2>Welcome Admin 👋</h2>
            <p className="subtitle">
              Overview of your electronics lab inventory
            </p>
          </div>
        </div>

        {/* ── Row 1: inventory totals ── */}
        <div className="stats-grid">

          <StatCard
            title="Total Components"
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
            title="Active Loans"
            value={v(activeCount)}
            subtitle="Currently borrowed"
            color="orange"
            icon={<Users />}
          />

          <StatCard
            title="Overdue"
            value={v(overdueCount)}
            subtitle="Past due date"
            color="pink"
            icon={<AlertTriangle />}
          />
          <StatCard
          title="ReturnDate"
            icon={<CheckCircle size={20} />}
            value={v(returnedCount)}
            subtitle="Return date"
            color="green"
          />

        </div>

        {/* ── Row 2: loan breakdown — same 3 stats as ActiveLoans page ── */}
        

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

/* ===== Stat Card — matches Dashboard style (title / value / subtitle) ===== */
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


