
const mongoose = require("mongoose");

const Task = require("../models/Task");
const Project = require("../models/Project");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Create task
// @route   POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    projectId,
    priority,
    status,
    dueDate
  } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Task title is required"
    });
  }

  if (!projectId || !mongoose.isValidObjectId(projectId)) {
    return res.status(400).json({
      success: false,
      message: "Valid project ID is required"
    });
  }

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Associated project not found"
    });
  }

  const task = await Task.create({
    title,
    description,
    projectId,
    priority,
    status,
    dueDate
  });

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task
  });
});

// @desc    Get tasks with search, filters and sorting
// @route   GET /api/tasks
const getTasks = asyncHandler(async (req, res) => {
  const {
    search,
    status,
    priority,
    projectId,
    sortBy = "createdAt",
    order = "desc"
  } = req.query;

  const filter = {};

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.title = {
      $regex: escapedSearch,
      $options: "i"
    };
  }

  if (status) {
    filter.status = status;
  }

  if (priority) {
    filter.priority = priority;
  }

  if (projectId) {
    if (!mongoose.isValidObjectId(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    filter.projectId = projectId;
  }

  const allowedSortFields = [
    "createdAt",
    "updatedAt",
    "dueDate",
    "title"
  ];

  if (!allowedSortFields.includes(sortBy)) {
    return res.status(400).json({
      success: false,
      message: "Invalid sort field"
    });
  }

  if (!["asc", "desc"].includes(order)) {
    return res.status(400).json({
      success: false,
      message: "Order must be asc or desc"
    });
  }

  const sort = {
    [sortBy]: order === "asc" ? 1 : -1
  };

  const tasks = await Task.find(filter)
    .populate("projectId", "name status")
    .sort(sort);

  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks
  });
});

// @desc    Get task by ID
// @route   GET /api/tasks/:id
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate("projectId", "name status");

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Update task
// @route   PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const allowedFields = [
    "title",
    "description",
    "projectId",
    "priority",
    "status",
    "dueDate"
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (
    updates.title !== undefined &&
    !updates.title.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Task title cannot be empty"
    });
  }

  if (updates.projectId !== undefined) {
    if (!mongoose.isValidObjectId(updates.projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const project = await Project.findById(updates.projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Associated project not found"
      });
    }
  }

  const task = await Task.findByIdAndUpdate(
    req.params.id,
    updates,
    {
      new: true,
      runValidators: true
    }
  ).populate("projectId", "name status");

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found"
    });
  }

  res.status(200).json({
    success: true,
    message: "Task deleted successfully"
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
