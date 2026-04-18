const mongoose = require("mongoose");

const componentSchema = new mongoose.Schema(
  {
    componentId: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    shelf: {
      type: String,
      required: true,
    },
    totalQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Available", "Low Stock", "Out of Stock"],
      default: "Available",
    },
    description: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// auto stock status
componentSchema.pre("save", function (next) {
  if (this.availableQuantity === 0) {
    this.status = "Out of Stock";
  } else if (this.availableQuantity <= 5) {
    this.status = "Low Stock";
  } else {
    this.status = "Available";
  }
  next();
});

module.exports = mongoose.model("Component", componentSchema);