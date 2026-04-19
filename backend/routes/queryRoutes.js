const express = require("express");
const {
  createQuery,
  getAllQueries,
  getMyQueries,
  replyToQuery,
  deleteQuery,
} = require("../controllers/queryController");

const validateToken = require("../middleware/validateTokenHandler");

const router = express.Router();

router.use(validateToken); // all routes require login

router.post("/", createQuery);
router.get("/", getAllQueries);
router.get("/mine/:registerNumber", getMyQueries);
router.put("/:id/reply", replyToQuery);
router.delete("/:id", deleteQuery);

module.exports = router;
