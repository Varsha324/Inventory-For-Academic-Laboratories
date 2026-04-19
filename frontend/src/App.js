import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./components/Dashboard";
import Components from "./components/Components";
import ActiveLoans from "./components/ActiveLoans";
import AddComponentModal from "./components/AddComponentModal";
import BorrowComponent from "./components/BorrowComponent";
import Notifications from "./components/Notifications";
import Login from "./components/Login"; 
import StudentDashboard from "./components/StudentDashBoard";
import EditComponent from "./components/EditComponent";
import BorrowStatus from "./components/BorrowStatus";
import AdminRequest from "./components/AdminRequest";
import Signup from "./components/Signup";
import StudentQueries from "./components/StudentQueries";
import AdminQueries   from "./components/AdminQueries";
function App() {
  return (
    <Router>
      <Routes>
        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Main pages */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/components" element={<Components />} />
        <Route path="/active-loans" element={<ActiveLoans />} />

        {/* Optional standalone modal route */}
        <Route path="/add-component" element={<AddComponentModal />} />
        <Route path="/borrow" element={<BorrowComponent />} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
        <Route path="/notifications" element={<Notifications />} /> 
        <Route path="/login" element={<Login />} /> 
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/components/edit/:id" element={<EditComponent />} />
        <Route path="/borrow-status" element={<BorrowStatus />} />
        <Route path="/admin-requests" element={<AdminRequest />} />
        <Route path="/admin-dashboard" element={<AdminRequest />} />  
         <Route path="/signup" element={<Signup />} /> 
         <Route path="/my-queries"    element={<StudentQueries />} />
     <Route path="/admin-queries" element={<AdminQueries />} />
      </Routes>
    </Router>
  );
}

export default App;
