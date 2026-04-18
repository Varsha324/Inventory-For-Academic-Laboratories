import React, { useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./AddComponentModal.css";
import API from "../Api";

export default function AddComponentModal({ onClose }) {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    componentId: "",
    category: "",
    shelf: "",
    totalQuantity: "",
    availableQuantity: "",
    description: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleClose = () => {
    if (onClose) onClose();
    navigate("/components");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const payload = {
        componentId: formData.componentId,
        name: formData.name,
        category: formData.category,
        shelf: formData.shelf,
        totalQuantity: Number(formData.totalQuantity),
        availableQuantity: Number(formData.availableQuantity),
        description: formData.description
      };

      await API.post("/components", payload);

      alert("Component added successfully");

      handleClose();

    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to add component");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">

        <div className="modal-header">
          <h2>Add New Component</h2>
          <X className="close-icon" onClick={handleClose} />
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>

          <label>Component Name *</label>
          <input
            name="name"
            placeholder="e.g., Arduino Uno R3"
            value={formData.name}
            onChange={handleChange}
          />

          <label>Component ID *</label>
          <input
            name="componentId"
            placeholder="e.g., COMP-016"
            value={formData.componentId}
            onChange={handleChange}
          />

          <label>Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">Select category</option>
            <option>Microcontrollers</option>
            <option>Sensors</option>
            <option>Components</option>
            <option>Accessories</option>
          </select>

          <label>Storage Location *</label>
          <input
            name="shelf"
            placeholder="e.g., Shelf A-3"
            value={formData.shelf}
            onChange={handleChange}
          />

          <div className="qty-grid">

            <input
              name="totalQuantity"
              placeholder="Total"
              type="number"
              value={formData.totalQuantity}
              onChange={handleChange}
            />

            <input
              name="availableQuantity"
              placeholder="Available"
              type="number"
              value={formData.availableQuantity}
              onChange={handleChange}
            />

          </div>

          <label>Description</label>
          <textarea
            name="description"
            placeholder="Component specifications, notes, etc."
            value={formData.description}
            onChange={handleChange}
          />

          <div className="modal-actions">

            <button
              type="button"
              className="cancel"
              onClick={handleClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="add"
            >
              Add Component
            </button>

          </div>

        </form>

      </div>
    </div>
  );
}