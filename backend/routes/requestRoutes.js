const express = require("express");
const {
  getRequests,
  createRequest,
  getSingleRequest,
  approveRequest,
  rejectRequest,
  returnComponent,
  deleteRequest,
} = require("../controllers/requestController");

const validateToken = require("../middleware/validateTokenHandler");

const router = express.Router();


router.use(validateToken);


router.get("/", getRequests);


router.post("/", createRequest);


router.get("/:id", getSingleRequest);

router.put("/:id/approve", approveRequest);


router.put("/:id/reject", rejectRequest);


router.put("/:id/return", returnComponent);

router.delete("/:id", deleteRequest);

module.exports = router;