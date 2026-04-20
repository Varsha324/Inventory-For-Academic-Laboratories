const asyncHandler = require("express-async-handler");
const Request = require("../models/Request");
const Component = require("../models/Component");

// ================================
// @desc    Get borrow requests
//          Admin  → all requests
//          Student → only their own (matched by email from JWT)
// @route   GET /api/requests
// @access  Private
// ================================
const getRequests = asyncHandler(async (req, res) => {

  const { role, email } = req.user; // decoded from JWT by validateToken

  let requests;

  if (role === "admin") {
    // Admin sees everything
    requests = await Request.find().sort({ createdAt: -1 });
  } else {
    // Student sees only their own requests — matched by email
    requests = await Request.find({ "student.email": email }).sort({ createdAt: -1 });
  }

  res.status(200).json(requests);
});

// ================================
// @desc    Create new borrow request (Student)
// @route   POST /api/requests
// @access  Private (Student)
// ================================
const createRequest = asyncHandler(async (req, res) => {
  const {
    componentId,
    componentName,
    category,
    quantity,
    student,
    dueDate,
    notes,
  } = req.body;

  if (
    !componentId ||
    !componentName ||
    !category ||
    !quantity ||
    !student ||
    !dueDate
  ) {
    res.status(400);
    throw new Error("All required fields must be filled");
  }

  const component = await Component.findOne({ componentId });

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  if (component.availableQuantity < quantity) {
    res.status(400);
    throw new Error("Insufficient component quantity available");
  }

  const request = await Request.create({
    componentId,
    componentName,
    category,
    quantity,
    student,
    dueDate,
    notes,
  });

  res.status(201).json(request);
});

// ================================
// @desc    Get single request
// @route   GET /api/requests/:id
// ================================
const getSingleRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  res.status(200).json(request);
});

// ================================
// @desc    Approve request + assign collection date/time
// @route   PUT /api/requests/:id/approve
// ================================
const approveRequest = asyncHandler(async (req, res) => {

  const { allocatedDate, allocatedTime } = req.body;

  const request = await Request.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  const component = await Component.findOne({
    componentId: request.componentId,
  });

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  if (request.status === "Pending") {
    if (component.availableQuantity < request.quantity) {
      res.status(400);
      throw new Error("Insufficient stock to approve request");
    }

    component.availableQuantity -= request.quantity;
    await component.save();

    request.status = "Approved";
    request.approvedBy = req.user.id;
  }

  request.allocatedDate = allocatedDate;
  request.allocatedTime = allocatedTime;

  await request.save();

  res.status(200).json(request);
});

// ================================
// @desc    Mark component as returned
// @route   PUT /api/requests/:id/return
// ================================
const returnComponent = asyncHandler(async (req, res) => {

  const request = await Request.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  if (request.status === "Returned") {
    res.status(400);
    throw new Error("Component already returned");
  }

  if (request.status !== "Approved") {
    res.status(400);
    throw new Error("Only approved requests can be returned");
  }

  const component = await Component.findOne({
    componentId: request.componentId,
  });

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  component.availableQuantity += request.quantity;
  await component.save();

  request.status = "Returned";
  request.returnedAt = new Date();

  await request.save();

  res.status(200).json({
    message: "Component returned successfully",
    request,
  });
});

// ================================
// @desc    Reject borrow request
// @route   PUT /api/requests/:id/reject
// ================================
const rejectRequest = asyncHandler(async (req, res) => {

  const request = await Request.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  request.status = "Rejected";
  await request.save();

  res.status(200).json(request);
});

// ================================
// @desc    Delete request
// @route   DELETE /api/requests/:id
// ================================
const deleteRequest = asyncHandler(async (req, res) => {

  const request = await Request.findById(req.params.id);

  if (!request) {
    res.status(404);
    throw new Error("Request not found");
  }

  await request.deleteOne();

  res.status(200).json({ message: "Request deleted successfully" });
});

module.exports = {
  getRequests,
  createRequest,
  getSingleRequest,
  approveRequest,
  rejectRequest,
  returnComponent,
  deleteRequest,
};