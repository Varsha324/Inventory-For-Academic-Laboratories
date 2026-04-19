import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  LogOut,
  Bell,
  MessageCircle,
} from "lucide-react";
import "./BorrowStatus.css";
import API from "../Api";

export default function BorrowStatus() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const [borrowedData, setBorrowedData] = useState([]);

  // ===============================
  // FORMAT DATE HELPER
  // ===============================
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ===============================
  // RETURNED DATE — returnedAt with
  // updatedAt fallback for old records
  // ===============================
  const getReturnedDate = (item) => {
    if (item.status !== "Returned") return "-";
    if (item.returnedAt) return formatDate(item.returnedAt);
    if (item.updatedAt) return formatDate(item.updatedAt);
    return "-";
  };

  // ===============================
  // FETCH BORROW REQUESTS
  // ===============================
  useEffect(() => {
    const fetchBorrowStatus = async () => {
      try {
        const res = await API.get("/requests");
        setBorrowedData(res.data);
      } catch (error) {
        console.log("Error fetching borrow status:", error);
      }
    };

    fetchBorrowStatus();
  }, []);

  return (
    <div className="student-dashboard-container">

      {/* ================= Sidebar ================= */}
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

      {/* ================= Main Content ================= */}
      <main className="main-content">

        <h2>Borrowed Components Status</h2>
        <p className="subtitle">
          View borrowing history, collection schedule, and request status
        </p>

        <div className="table-container">
          <div className="table-wrapper">
            <table>

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Roll No</th>
                  <th>Component</th>
                  <th>Quantity</th>
                  <th>Due Date</th>
                  <th>Collection Date</th>
                  <th>Collection Time</th>
                  <th>Returned On</th>   {/* ✅ new column */}
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {borrowedData.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="no-data">
                      No borrow requests found
                    </td>
                  </tr>
                ) : (
                  borrowedData.map((item) => (
                    <tr key={item._id}>

                      <td>{item.student?.fullName}</td>

                      <td>{item.student?.registerNumber}</td>

                      <td>{item.componentName}</td>

                      <td>{item.quantity}</td>

                      <td>{formatDate(item.dueDate)}</td>

                      <td>
                        {item.allocatedDate
                          ? formatDate(item.allocatedDate)
                          : "Not Assigned"}
                      </td>

                      <td>
                        {item.allocatedTime || "Not Assigned"}
                      </td>

                      {/* ✅ Returned On — shows date only for returned items */}
                      <td>
                        {item.status === "Returned" ? (
                          <span className="returned-date">
                            {getReturnedDate(item)}
                          </span>
                        ) : (
                          <span className="returned-date-empty">—</span>
                        )}
                      </td>

                      <td>
                        <span className={`status-badge ${item.status}`}>
                          {item.status}
                        </span>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        </div>

      </main>
    </div>
  );
}

/* ================= Sidebar Item ================= */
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
