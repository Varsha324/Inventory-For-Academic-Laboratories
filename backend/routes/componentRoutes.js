const express = require("express");
const {
  getComponents,
  getSingleComponent,
  createComponent,
  updateComponent,
  deleteComponent,
} = require("../controllers/componentController");

const validateToken = require("../middleware/validateTokenHandler");

const router = express.Router();

// Protect all component routes
router.use(validateToken);

// GET all components | POST new component
router.route("/")
  .get(getComponents)
  .post(createComponent);

// GET, UPDATE, DELETE component by MongoDB ID
router.route("/:id")
  .get(getSingleComponent)
  .put(updateComponent)
  .delete(deleteComponent);

module.exports = router;