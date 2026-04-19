const asyncHandler = require("express-async-handler");
const Query = require("../models/Query");

// ================================
// @desc    Student raises a query
// @route   POST /api/queries
// @access  Private
// ================================
const createQuery = asyncHandler(async (req, res) => {
  const { student, subject, message } = req.body;

  if (!student || !subject || !message) {
    res.status(400);
    throw new Error("All fields are required");
  }

  const query = await Query.create({ student, subject, message });
  res.status(201).json(query);
});

// ================================
// @desc    Get all queries (Admin)
// @route   GET /api/queries
// @access  Private (Admin)
// ================================
const getAllQueries = asyncHandler(async (req, res) => {
  const queries = await Query.find().sort({ createdAt: -1 });
  res.status(200).json(queries);
});

// ================================
// @desc    Get queries by register number (Student)
// @route   GET /api/queries/mine/:registerNumber
// @access  Private
// ================================
const getMyQueries = asyncHandler(async (req, res) => {
  const queries = await Query.find({
    "student.registerNumber": req.params.registerNumber,
  }).sort({ createdAt: -1 });

  res.status(200).json(queries);
});

// ================================
// @desc    Admin replies to a query
// @route   PUT /api/queries/:id/reply
// @access  Private (Admin)
// ================================
const replyToQuery = asyncHandler(async (req, res) => {
  const { adminReply } = req.body;

  if (!adminReply) {
    res.status(400);
    throw new Error("Reply cannot be empty");
  }

  const query = await Query.findById(req.params.id);

  if (!query) {
    res.status(404);
    throw new Error("Query not found");
  }

  query.adminReply = adminReply;
  query.status = "Answered";
  query.repliedAt = new Date();

  await query.save();
  res.status(200).json(query);
});

// ================================
// @desc    Delete a query
// @route   DELETE /api/queries/:id
// @access  Private (Admin)
// ================================
const deleteQuery = asyncHandler(async (req, res) => {
  const query = await Query.findById(req.params.id);

  if (!query) {
    res.status(404);
    throw new Error("Query not found");
  }

  await query.deleteOne();
  res.status(200).json({ message: "Query deleted" });
});

module.exports = { createQuery, getAllQueries, getMyQueries, replyToQuery, deleteQuery };
