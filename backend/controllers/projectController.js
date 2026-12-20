
const mongoose = require("mongoose");
const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Create a new project
// @route   POST /api/projects
const createProject = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Project name is required"
    });
  }

  const project = await Project.create({
    name,
    description,
    status
  });

  res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: project
  });
});

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });

  const taskCounts = await Task.aggregate([
    {
      $group: {
        _id: "$projectId",
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: {
            $cond: [{ $eq: ["$status", "Completed"] }, 1, 0]
          }
        }
      }
    }
  ]);

  const countMap = new Map(
    taskCounts.map((item) => [String(item._id), item])
  );

  const result = projects.map((project) => {
    const counts = countMap.get(String(project._id));

    const totalTasks = counts?.totalTasks || 0;
    const completedTasks = counts?.completedTasks || 0;

    return {
      ...project.toObject(),
      totalTasks,
      completedTasks,
      progress: totalTasks
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0
    };
  });

  res.status(200).json({
    success: true,
    count: result.length,
    data: result
  });
});

// @desc    Get a single project
// @route   GET /api/projects/:id
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found"
    });
  }

  const totalTasks = await Task.countDocuments({
    projectId: project._id
  });

  const completedTasks = await Task.countDocuments({
    projectId: project._id,
    status: "Completed"
  });

  res.status(200).json({
    success: true,
    data: {
      ...project.toObject(),
      totalTasks,
      completedTasks,
      progress: totalTasks
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0
    }
  });
});

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;

  const updates = {};

  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;

  if (name !== undefined && !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Project name cannot be empty"
    });
  }

  const project = await Project.findByIdAndUpdate(
    req.params.id,
    updates,
    {
      new: true,
      runValidators: true
    }
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: project
  });
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = asyncHandler(async (req, res) => {
  const projectId = req.params.id;

  const taskExists = await Task.exists({
    projectId
  });

  if (taskExists) {
    return res.status(409).json({
      success: false,
      message:
        "Cannot delete this project because tasks are associated with it. Delete or reassign the tasks first."
    });
  }

  const project = await Project.findByIdAndDelete(projectId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Project deleted successfully"
  });
});

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
};
