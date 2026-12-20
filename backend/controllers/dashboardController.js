
const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProjects,
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    highPriorityTasks,
    recentActivities
  ] = await Promise.all([
    Project.countDocuments(),

    Task.countDocuments(),

    Task.countDocuments({
      status: "Pending"
    }),

    Task.countDocuments({
      status: "In Progress"
    }),

    Task.countDocuments({
      status: "Completed"
    }),

    Task.countDocuments({
      priority: "High"
    }),

    Task.find()
      .populate("projectId", "name")
      .sort({ updatedAt: -1 })
      .limit(5)
      .select("title status priority updatedAt projectId")
  ]);

  const completionPercentage = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      totalProjects,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      highPriorityTasks,
      completionPercentage,
      recentActivities
    }
  });
});

module.exports = {
  getDashboardStats
};
