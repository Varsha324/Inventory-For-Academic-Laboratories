import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  LogOut,
  MessageCircle,
} from "lucide-react";
import "./AdminRequest.css";
import API from "../Api";

export default function AdminBorrowRequests() {
  const navigate = useNavigate();

  const [requests,       setRequests]       = useState([]);
  const [allocatedDate,  setAllocatedDate]  = useState({});
  const [allocatedTime,  setAllocatedTime]  = useState({});

  // =============================
  // FORMAT DATE
  // =============================
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =============================
  // FETCH REQUESTS
  // =============================
  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests");
      setRequests(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // =============================
  // APPROVE / UPDATE REQUEST
  // =============================
  const approveRequest = async (id) => {
    try {
      await API.put(`/requests/${id}/approve`, {
        allocatedDate: allocatedDate[id],
        allocatedTime: allocatedTime[id],
      });
      fetchRequests();
    } catch (error) {
      console.log(error);
    }
  };

  // =============================
  // REJECT REQUEST
  // =============================
  const rejectRequest = async (id) => {
    try {
      await API.put(`/requests/${id}/reject`);
      fetchRequests();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="admin-dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>LabStock</h1>
          <p>Inventory System</p>
        </div>

        <nav className="sidebar-nav">
          <SidebarItem
            icon={<LayoutDashboard />}
            label="Dashboard"
            onClick={() => navigate("/dashboard")}
          />
          <SidebarItem
            icon={<Box />}
            label="Components"
            onClick={() => navigate("/components")}
          />
          <SidebarItem
            icon={<Box />}
            label="Borrow Requests"
            active
            onClick={() => navigate("/admin-requests")}
          />
          <SidebarItem
            icon={<Box />}
            label="Active Loans"
            onClick={() => navigate("/active-loans")}
          />
          <SidebarItem
            icon={<MessageCircle />}
            label="Student Queries"
            onClick={() => navigate("/admin-queries")}
          />
          <SidebarItem
            icon={<Bell />}
            label="Notifications"
            onClick={() => navigate("/notifications")}
          />
        </nav>

        <div className="sidebar-footer">
          <button onClick={() => navigate("/login")}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">

        <h2>Borrow Requests</h2>
        <p className="subtitle">Approve or reject component borrow requests</p>

        <div className="table-container">
          <table>

            <thead>
              <tr>
                <th>Student</th>
                <th>Roll</th>
                <th>Component</th>
                <th>Qty</th>
                <th>Purpose</th>
                <th>Borrow Date</th>   {/* ✅ added */}
                <th>Due Date</th>
                <th>Collection Date</th>
                <th>Collection Time</th>
                <th>Status</th>
                <th>Action</th>
                {/* ✅ Return column removed */}
              </tr>
            </thead>

            <tbody>
              {requests.map((req) => (
                <tr key={req._id}>

                  <td>{req.student?.fullName}</td>

                  <td>{req.student?.registerNumber}</td>

                  <td>{req.componentName}</td>

                  <td>{req.quantity}</td>

                  <td>{req.notes || "-"}</td>

                  {/* ✅ Borrow Date — from borrowDate field in schema */}
                  <td>{formatDate(req.borrowDate)}</td>

                  <td>{formatDate(req.dueDate)}</td>

                  {/* Collection Date input */}
                  <td>
                    <input
                      type="date"
                      value={
                        allocatedDate[req._id] ||
                        (req.allocatedDate ? req.allocatedDate.split("T")[0] : "")
                      }
                      onChange={(e) =>
                        setAllocatedDate({ ...allocatedDate, [req._id]: e.target.value })
                      }
                    />
                  </td>

                  {/* Collection Time input */}
                  <td>
                    <input
                      type="time"
                      value={allocatedTime[req._id] || req.allocatedTime || ""}
                      onChange={(e) =>
                        setAllocatedTime({ ...allocatedTime, [req._id]: e.target.value })
                      }
                    />
                  </td>

                  <td>
                    <span className={`status ${req.status}`}>
                      {req.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="approve-btn"
                      onClick={() => approveRequest(req._id)}
                    >
                      {req.status === "Pending" ? "Approve" : "Update"}
                    </button>

                    {req.status === "Pending" && (
                      <button
                        className="reject-btn"
                        onClick={() => rejectRequest(req._id)}
                      >
                        Reject
                      </button>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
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
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}
