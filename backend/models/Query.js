const mongoose = require("mongoose");

const querySchema = new mongoose.Schema(
  {
    student: {
      fullName: { type: String, required: true },
      registerNumber: { type: String, required: true },
      department: { type: String, required: true },
      email: { type: String, required: true },
    },

    subject: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Open", "Answered"],
      default: "Open",
    },

    adminReply: {
      type: String,
      default: "",
    },

    repliedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Query", querySchema);
