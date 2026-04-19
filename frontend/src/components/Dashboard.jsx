import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  LogOut,
  TrendingUp,
  Users,
  MessageCircle,
  Clock,
} from "lucide-react";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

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

        {/* Welcome Header */}
        <div className="dashboard-header">

          <div>
            <h2>Welcome Admin 👋</h2>
            <p className="subtitle">
              Overview of your electronics lab inventory
            </p>
          </div>

        </div>

        {/* Stats */}
        <div className="stats-grid">

          <StatCard
            title="Total Inventory"
            value="30"
            subtitle="16 unique components"
            color="indigo"
            icon={<Box />}
          />

          <StatCard
            title="Available"
            value="25"
            subtitle="Ready to borrow"
            color="green"
            icon={<TrendingUp />}
          />

          <StatCard
            title="Active Loans"
            value="10"
            subtitle="Currently borrowed"
            color="orange"
            icon={<Users />}
          />

          <StatCard
            title="Overdue"
            value="0"
            subtitle="Needs attention"
            color="pink"
            icon={<Clock />}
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

/* ===== Stat Card ===== */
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