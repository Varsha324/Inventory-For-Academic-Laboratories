import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Box,
  Bell,
  LogOut,
  Plus,
  Search,
  MessageCircle,
  Filter,
} from "lucide-react";
import "./Components.css";
import API from "../Api";

export default function Components() {

  const navigate = useNavigate();

  const [components, setComponents] = useState([]);
  const [search, setSearch] = useState("");

  // ===============================
  // LOAD COMPONENTS FROM BACKEND
  // ===============================
  const fetchComponents = async () => {
    try {
      const res = await API.get("/components");
      setComponents(res.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load components");
    }
  };

  useEffect(() => {
    fetchComponents();
  }, []);

  // ===============================
  // SEARCH FILTER
  // ===============================
  const filteredComponents = components.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.componentId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="components-dashboard-container">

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
            active
            onClick={() => navigate("/components")}
          />

          <SidebarItem
                      icon={<Box />}
                      label="Borrow Requests"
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
            onClick={() => navigate("/student-queries")}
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

      {/* Main Content */}
      <main className="components-main-content">

        <div className="components-header">

          <div>
            <h2>Components</h2>
            <p>Manage your electronic components inventory</p>
          </div>

          <button
            className="add-btn"
            onClick={() => navigate("/add-component")}
          >
            <Plus size={18} /> Add Component
          </button>

        </div>

        {/* Search */}
        <div className="components-filters">

          <div className="search-box">
            <Search size={18} />

            <input
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

          </div>

          <button className="filter-btn">
            <Filter size={16} /> All Categories
          </button>

        </div>

        {/* Components Grid */}
        <div className="components-grid">

          {filteredComponents.map((item) => (

            <div className="component-card" key={item._id}>

              <div className="image-wrapper">

                <img
                  src={
                    item.image ||
                    "https://cdn-icons-png.flaticon.com/512/1048/1048953.png"
                  }
                  alt={item.name}
                />

                <span className="badge">
                  {item.category}
                </span>

              </div>

              <div className="card-body">

                <small>{item.componentId}</small>

                <h4>{item.name}</h4>

                <p className="shelf">
                  📍 {item.shelf}
                </p>

                <div className="count-box">

                  <div>
                    <span>Total</span>
                    <strong>{item.totalQuantity}</strong>
                  </div>

                  <div className="available editable">

                    <div className="available-header">

                      <span>Available</span>

                      <button
                        className="edit-btn"
                        onClick={() =>
                          navigate(`/components/edit/${item._id}`, {
                            state: item,
                          })
                        }
                      >
                        Edit
                      </button>

                    </div>

                    <strong>
                      {item.availableQuantity}
                    </strong>

                  </div>

                </div>

              </div>

            </div>

          ))}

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
      style={{ cursor: "pointer" }}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}