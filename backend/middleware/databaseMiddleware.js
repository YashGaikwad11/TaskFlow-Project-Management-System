
const mongoose = require("mongoose");

const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "Database not connected. Please configure MongoDB."
    });
  }

  next();
};

module.exports = requireDatabase;
