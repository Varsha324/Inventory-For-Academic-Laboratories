import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, ArrowLeftRight, Bell, LogOut , MessageCircle} from "lucide-react";
import "./BorrowComponent.css";
import API from "../Api";

export default function BorrowComponent() {

  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  // ===============================
  // STATES
  // ===============================

  const [components, setComponents] = useState([]);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [success, setSuccess] = useState(false);

  const [student, setStudent] = useState({
    name: "",
    regNo: "",
    department: "",
    year: "",
    email: "",
  });

  const [quantity, setQuantity] = useState(1);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  // ===============================
  // FETCH COMPONENTS FROM DB
  // ===============================

  useEffect(() => {

    const fetchComponents = async () => {
      try {

        const res = await API.get("/components");

        setComponents(res.data);

        if (res.data.length > 0) {
          setSelectedComponent(res.data[0]);
        }

      } catch (error) {
        console.log("Error fetching components:", error);
      }
    };

    fetchComponents();

  }, []);

  // ===============================
  // SUBMIT BORROW REQUEST
  // ===============================

  const handleBorrow = async () => {

    if (!selectedComponent) return;

    try {

      const payload = {
        componentId: selectedComponent.componentId,
        componentName: selectedComponent.name,
        category: selectedComponent.category,
        quantity,

        student: {
          fullName: student.name,
          registerNumber: student.regNo,
          department: student.department,
          year: student.year,
          email: student.email,
        },

        dueDate,
        notes,
      };

      await API.post("/requests", payload);

      setSuccess(true);

      setStudent({
        name: "",
        regNo: "",
        department: "",
        year: "",
        email: "",
      });

      setQuantity(1);
      setDueDate("");
      setNotes("");

      setTimeout(() => {
        setSuccess(false);
      }, 3000);

    } catch (error) {

      console.log(error);
      alert(error.response?.data?.message || "Borrow request failed");

    }
  };

  return (
    <div className="dashboard-container">

      {/* ===============================
          SIDEBAR
      =============================== */}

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

      {/* ===============================
          MAIN
      =============================== */}

      <main className="borrow-main">

        <h2>Borrow Component</h2>
        <p className="subtitle">
          Select a component to assign to a student
        </p>

        {success && (
          <div className="success-popup">
            Borrow request submitted successfully!
          </div>
        )}

        <div className="borrow-grid">

          {/* ===============================
              LEFT CARD (COMPONENT LIST)
          =============================== */}

          <div className="card left-card">

            <h3>1. Select Component</h3>

            <div className="components-list">

              {components.map((item) => (

                <div
                  key={item._id}
                  className={`component-item ${
                    selectedComponent?._id === item._id ? "active" : ""
                  }`}
                  onClick={() => setSelectedComponent(item)}
                >

                  <img
                    src={item.image || "https://via.placeholder.com/60"}
                    alt={item.name}
                  />

                  <div>

                    <h4>{item.name}</h4>

                    <p className="code">
                      {item.componentId}
                    </p>

                    <span className="available">
                      {item.availableQuantity} available
                    </span>

                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* ===============================
              RIGHT CARD (FORM)
          =============================== */}

          <div className="card right-card">

            <div className="right-card-scroll">

              {selectedComponent && (

                <>
                  <h3>2. Student Details</h3>

                  <div className="selected-component">

                    <img
                      src={selectedComponent.image || "https://via.placeholder.com/80"}
                      alt={selectedComponent.name}
                    />

                    <div>

                      <h4>{selectedComponent.name}</h4>

                      <p className="code">
                        {selectedComponent.componentId}
                      </p>

                      <span className="available">
                        {selectedComponent.availableQuantity} available
                      </span>

                    </div>

                  </div>

                  {/* ===============================
                      STUDENT INFO
                  =============================== */}

                  <h4 className="section-heading">
                    Student Information
                  </h4>

                  <div className="form-grid">

                    <div className="form-field">
                      <label>Full Name</label>
                      <input
                        value={student.name}
                        onChange={(e) =>
                          setStudent({ ...student, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field">
                      <label>Register Number</label>
                      <input
                        value={student.regNo}
                        onChange={(e) =>
                          setStudent({ ...student, regNo: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field">
                      <label>Department</label>
                      <input
                        value={student.department}
                        onChange={(e) =>
                          setStudent({ ...student, department: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field">
                      <label>Year</label>
                      <input
                        value={student.year}
                        onChange={(e) =>
                          setStudent({ ...student, year: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-field full-width">
                      <label>Email</label>
                      <input
                        type="email"
                        value={student.email}
                        onChange={(e) =>
                          setStudent({ ...student, email: e.target.value })
                        }
                      />
                    </div>

                  </div>

                  {/* ===============================
                      BORROW DETAILS
                  =============================== */}

                  <h4 className="section-heading">
                    Borrowing Details
                  </h4>

                  <div className="borrow-grid-form">

                    <div className="form-field">
                      <label>Quantity</label>
                      <input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(Number(e.target.value))
                        }
                      />
                    </div>

                    <div className="form-field">
                      <label>Due Date</label>
                      <input
                        type="date"
                        value={dueDate}
                        onChange={(e) =>
                          setDueDate(e.target.value)
                        }
                      />
                    </div>

                  </div>

                  <div className="notes-section">

                    <label>Notes</label>

                    <textarea
                      value={notes}
                      onChange={(e) =>
                        setNotes(e.target.value)
                      }
                    />

                  </div>

                  <div className="form-actions">

                    <button
                      className="cancel-btn"
                      onClick={() => window.location.reload()}
                    >
                      Cancel
                    </button>

                    <button
                      className="confirm-btn"
                      onClick={handleBorrow}
                    >
                      Confirm Borrowing
                    </button>

                  </div>

                </>
              )}

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

// ===============================
// SIDEBAR ITEM
// ===============================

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