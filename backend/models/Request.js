const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    componentId: {
      type: String,
      required: true,
    },

    componentName: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    student: {
      fullName: {
        type: String,
        required: true,
      },
      registerNumber: {
        type: String,
        required: true,
      },
      department: {
        type: String,
        required: true,
      },
      year: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
      },
    },

    borrowDate: {
      type: Date,
      default: Date.now,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    // ✅ Stored when admin clicks "Mark as returned"
    returnedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Returned"],
      default: "Pending",
    },

    notes: {
      type: String,
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    allocatedDate: {
      type: Date,
    },

    allocatedTime: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Request", requestSchema);
