import React from "react";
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
} from "lucide-react";
import "./StudentDashBoard.css";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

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

        {/* Welcome Header */}
        <div className="dashboard-header">
          <h2>Welcome Varsha 👋</h2>
          <p className="subtitle">
            Track your borrowed components and lab inventory
          </p>
        </div>

        {/* Stats Cards */}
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
            value="5"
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