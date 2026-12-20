
const express = require("express");

const router = express.Router();

const {
  getDashboardStats
} = require("../controllers/dashboardController");

const requireDatabase = require("../middleware/databaseMiddleware");

router.use(requireDatabase);

router.get("/stats", getDashboardStats);

module.exports = router;
