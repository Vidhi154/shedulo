const express = require("express");
const router = express.Router();

const {
  createResource,
  getAllResources,
  getResourceById,
  updateResource,
  deleteResource,
} = require("../controllers/resourceController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// All resource routes require authentication
router.use(protect);

// Read resources: authenticated users
router.get("/", getAllResources);
router.get("/:id", getResourceById);

// Admin-only operations
router.post("/", adminOnly, createResource);
router.patch("/:id", adminOnly, updateResource);
router.delete("/:id", adminOnly, deleteResource);

module.exports = router;