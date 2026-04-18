import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./EditComponent.css";
import API from "../Api";

export default function EditComponent() {

  const { state } = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: state?.name || "",
    componentId: state?.componentId || "",
    category: state?.category || "",
    shelf: state?.shelf || "",
    totalQuantity: state?.totalQuantity || "",
    availableQuantity: state?.availableQuantity || ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      await API.put(`/components/${state._id}`, {
        name: form.name,
        category: form.category,
        shelf: form.shelf,
        totalQuantity: Number(form.totalQuantity),
        availableQuantity: Number(form.availableQuantity)
      });

      alert("Component updated successfully!");

      navigate("/components");

    } catch (error) {
      console.log(error);
      alert("Failed to update component");
    }
  };

  return (
    <div className="edit-page">

      <div className="edit-card">

        <h2>Edit Component</h2>
        <p className="subtitle">
          Update component details and availability
        </p>

        <form onSubmit={handleSubmit} className="edit-form">

          <div className="form-group">
            <label>Component Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Component ID</label>
            <input
              name="componentId"
              value={form.componentId}
              disabled
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Shelf Location</label>
            <input
              name="shelf"
              value={form.shelf}
              onChange={handleChange}
            />
          </div>

          <div className="grid">

            <div className="form-group">
              <label>Total Quantity</label>
              <input
                name="totalQuantity"
                type="number"
                value={form.totalQuantity}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Available</label>
              <input
                name="availableQuantity"
                type="number"
                value={form.availableQuantity}
                onChange={handleChange}
              />
            </div>

          </div>

          <button type="submit">
            Update Component
          </button>

        </form>

      </div>

    </div>
  );
}