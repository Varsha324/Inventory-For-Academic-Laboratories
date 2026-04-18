const asyncHandler = require("express-async-handler");
const Component = require("../models/Component");

// @desc    Get all components
// @route   GET /api/components
// @access  Private (Admin)
const getComponents = asyncHandler(async (req, res) => {
  const components = await Component.find();
  res.status(200).json(components);
});

// @desc    Get single component by ID
// @route   GET /api/components/:id
// @access  Private (Admin)
const getSingleComponent = asyncHandler(async (req, res) => {
  const component = await Component.findById(req.params.id);

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  res.status(200).json(component);
});

// @desc    Add new component
// @route   POST /api/components
// @access  Private (Admin)
const createComponent = asyncHandler(async (req, res) => {
  const {
    componentId,
    name,
    category,
    shelf,
    totalQuantity,
    availableQuantity,
    image,
    description,
  } = req.body;

  if (
    !componentId ||
    !name ||
    !category ||
    !shelf ||
    totalQuantity === undefined ||
    availableQuantity === undefined
  ) {
    res.status(400);
    throw new Error("All required fields must be filled");
  }

  const componentExists = await Component.findOne({ componentId });
  if (componentExists) {
    res.status(400);
    throw new Error("Component with this ID already exists");
  }

  const component = await Component.create({
    componentId,
    name,
    category,
    shelf,
    totalQuantity,
    availableQuantity,
    image,
    description,
  });

  res.status(201).json(component);
});

// @desc    Update component
// @route   PUT /api/components/:id
// @access  Private (Admin)
const updateComponent = asyncHandler(async (req, res) => {
  const component = await Component.findById(req.params.id);

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  const updatedComponent = await Component.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.status(200).json(updatedComponent);
});

// @desc    Delete component
// @route   DELETE /api/components/:id
// @access  Private (Admin)
const deleteComponent = asyncHandler(async (req, res) => {
  const component = await Component.findById(req.params.id);

  if (!component) {
    res.status(404);
    throw new Error("Component not found");
  }

  await component.deleteOne();
  res.status(200).json({ message: "Component removed successfully" });
});

module.exports = {
  getComponents,
  getSingleComponent,
  createComponent,
  updateComponent,
  deleteComponent,
};