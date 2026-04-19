import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Clock,
  AlertTriangle,
  CheckCircle,
  Bell,
  LogOut,
  Search,
  Calendar,
  Mail,
  MessageSquare,
  RotateCcw,
  MessageCircle,
  Download,
} from "lucide-react";

import "./ActiveLoans.css";
import API from "../Api";
import { generateSlip } from "./generateSlip";

export default function ActiveLoans() {

  const navigate = useNavigate();
  const [loans, setLoans] = useState([]);
  const [search, setSearch] = useState("");

  // =========================
  // DATE FORMAT
  // =========================
  const formatDate = (date) => {
    if (!date) return "-";
    const d = new Date(date);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================
  // LOAN STATUS
  // =========================
  const getLoanStatus = (loan) => {
    if (loan.status === "Returned") return "Returned";
    if (loan.status === "Approved") {
      const due = loan.dueDate ? new Date(loan.dueDate) : null;
      if (due && due < new Date()) return "Overdue";
      return "Active";
    }
    return loan.status;
  };

  // =========================
  // FETCH LOANS
  // =========================
  const fetchLoans = async () => {
    try {
      const res = await API.get("/requests");
      setLoans(res.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load loans");
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // =========================
  // RETURN LOAN
  // =========================
  const returnLoan = async (id) => {
    try {
      await API.put(`/requests/${id}/return`);
      fetchLoans();
    } catch (error) {
      console.log(error);
      alert("Failed to mark component as returned");
    }
  };

  // =========================
  // STATS
  // =========================
  const activeLoans  = loans.filter((l) => getLoanStatus(l) === "Active");
  const overdueLoans = loans.filter((l) => getLoanStatus(l) === "Overdue");
  const returnedLoans = loans.filter((l) => getLoanStatus(l) === "Returned");

  // =========================
  // SEARCH
  // =========================
  const filteredLoans = loans
    .filter((loan) => ["Approved", "Returned"].includes(loan.status))
    .filter((loan) => {
      const studentName   = loan.student?.fullName  || "";
      const componentName = loan.componentName      || "";
      const term = search.toLowerCase();
      return (
        studentName.toLowerCase().includes(term) ||
        componentName.toLowerCase().includes(term)
      );
    });

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>LabStock</h1>
          <p>Inventory System</p>
        </div>

        <nav className="sidebar-nav">
          <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard"       onClick={() => navigate("/dashboard")}     />
          <SidebarItem icon={<Box size={18} />}            label="Components"       onClick={() => navigate("/components")}    />
          <SidebarItem icon={<Box size={18} />}            label="Borrow Requests"  onClick={() => navigate("/admin-requests")}/>
          <SidebarItem icon={<Clock size={18} />}          label="Active Loans" active onClick={() => navigate("/active-loans")} />
          <SidebarItem
            icon={<MessageCircle />}
            label="Student Queries"
            onClick={() => navigate("/admin-queries")}
          />
          <SidebarItem icon={<Bell size={18} />}           label="Notifications"    onClick={() => navigate("/notifications")} />
          
        </nav>

        <div className="sidebar-footer">
          <button>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="active-loans-page">

        <div className="page-header">
          <h2>Active Loans</h2>
          <p>Track and manage borrowed components</p>
        </div>

        {/* Stats */}
        <div className="loan-stats">
          <StatCard icon={<Clock size={20} />}          value={activeLoans.length}   label="Active"   color="yellow" />
          <StatCard icon={<AlertTriangle size={20} />}  value={overdueLoans.length}  label="Overdue"  color="red"    />
          <StatCard icon={<CheckCircle size={20} />}    value={returnedLoans.length} label="Returned" color="green"  />
        </div>

        {/* Search */}
        <div className="loan-controls">
          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Search by student or component..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Cards */}
        <div className="loan-grid">
          {filteredLoans.map((loan) => {
            const statusLabel = getLoanStatus(loan);

            const returnedDate =
              loan.returnedAt
                ? formatDate(loan.returnedAt)
                : loan.status === "Returned" && loan.updatedAt
                ? formatDate(loan.updatedAt)
                : "-";

            return (
              <LoanCard
                key={loan._id}
                loan={loan}                              // ✅ pass full loan for PDF
                component={loan.componentName}
                qty={loan.quantity}
                student={loan.student?.fullName}
                reg={loan.student?.registerNumber}
                dept={loan.student?.department}
                email={loan.student?.email}
                borrowed={formatDate(loan.borrowDate)}
                due={formatDate(loan.dueDate)}
                returnedAt={returnedDate}
                status={statusLabel}
                note={loan.notes}
                onReturn={() => returnLoan(loan._id)}
                canReturn={statusLabel === "Active" || statusLabel === "Overdue"}
              />
            );
          })}
        </div>

      </main>
    </div>
  );
}

/* ================================
   SIDEBAR ITEM
================================ */
function SidebarItem({ icon, label, active, onClick }) {
  return (
    <div className={`sidebar-item ${active ? "active" : ""}`} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </div>
  );
}

/* ================================
   STAT CARD
================================ */
function StatCard({ icon, value, label, color }) {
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

/* ================================
   LOAN CARD
================================ */
function LoanCard({
  loan,         // full raw loan object — passed to generateSlip
  component,
  qty,
  student,
  reg,
  dept,
  email,
  borrowed,
  due,
  returnedAt,
  status,
  note,
  onReturn,
  canReturn,
}) {

  const getInitials = (name = "") =>
    name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");

  const statusKey  = status.toLowerCase();
  const isOverdue  = statusKey === "overdue";
  const isReturned = statusKey === "returned";

  return (
    <div className={`loan-card ${statusKey}`}>

      {/* ---- Top: component info ---- */}
      <div className="loan-card-top">
        <div className="loan-header">

          <div className="loan-icon">
            <Box size={16} />
          </div>

          <div className="loan-title-text">
            <h4>{component}</h4>
            <span className="qty">Qty: {qty}</span>
          </div>

          <span className={`badge ${statusKey}`}>{status}</span>

        </div>
      </div>

      <div className="card-divider" />

      {/* ---- Bottom: student + dates + actions ---- */}
      <div className="loan-card-bottom">

        {/* Student */}
        <div className="loan-user">
          <div className={`student-avatar ${statusKey}`}>
            {getInitials(student)}
          </div>
          <div className="user-info">
            <strong>{student}</strong>
            <p>{reg}</p>
            <small>{dept}</small>
          </div>
        </div>

        {/* Email */}
        <div className="loan-mail">
          <Mail size={13} />
          <a href={`mailto:${email}`}>{email}</a>
        </div>

        {/* Dates */}
        <div className="loan-dates">

          <div className="date-chip">
            <div className="date-label">
              <Calendar size={11} /> Borrowed
            </div>
            <div className="date-value">{borrowed}</div>
          </div>

          {!isReturned && (
            <div className={`date-chip ${isOverdue ? "overdue-chip" : ""}`}>
              <div className={`date-label ${isOverdue ? "overdue-label" : ""}`}>
                <Clock size={11} /> Due
              </div>
              <div className={`date-value ${isOverdue ? "overdue-value" : ""}`}>
                {due}
              </div>
            </div>
          )}

        </div>

        {/* Returned date */}
        {isReturned && (
          <div className="date-chip returned-chip">
            <div className="date-label returned-label">
              <RotateCcw size={11} /> Returned on
            </div>
            <div className="date-value returned-value">
              {returnedAt !== "-" ? returnedAt : "—"}
            </div>
          </div>
        )}

        {/* ---- Action buttons row ---- */}
        <div className="card-actions">

          {/* Return button */}
          {canReturn && (
            <button
              className={`return-btn ${isOverdue ? "overdue-btn" : ""}`}
              onClick={onReturn}
            >
              Mark as returned
            </button>
          )}

          {/* ✅ Download Slip button — shown for Approved & Returned */}
          {(status === "Active" || status === "Overdue" || isReturned) && (
            <button
              className="slip-btn"
              onClick={() => generateSlip(loan)}
              title="Download borrow slip"
            >
              <Download size={14} />
              Slip
            </button>
          )}

        </div>

        {/* Note */}
        {note && (
          <div className="note">
            <MessageSquare size={12} className="note-icon" />
            <em>"{note}"</em>
          </div>
        )}

      </div>
    </div>
  );
}
