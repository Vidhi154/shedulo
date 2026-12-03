const mongoose = require("mongoose");
const Resource = require("../models/resource");

// 1. CREATE RESOURCE
exports.createResource = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      location,
      capacity,
      amenities,
      image,
    } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !description?.trim() ||
      !category ||
      !location?.trim() ||
      capacity === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    // Create resource
    const resource = await Resource.create({
      name,
      description,
      category,
      location,
      capacity,
      amenities,
      image,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Resource created successfully",
      resource,
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Create resource error:", error);

    return res.status(500).json({
      message: "Server error while creating resource",
    });
  }
};


// 2. GET ALL RESOURCES
exports.getAllResources = async (req, res) => {
  try {
        const filter = {};

        if (!req.user.roles?.includes("admin")) {
        filter.isActive = true;
        }

        const resources = await Resource.find(filter)
        .populate("createdBy", "username email")
        .sort({ createdAt: -1 });

    return res.status(200).json({
      count: resources.length,
      resources,
    });

  } catch (error) {
    console.error("Get resources error:", error);

    return res.status(500).json({
      message: "Server error while fetching resources",
    });
  }
};


// 3. GET SINGLE RESOURCE
exports.getResourceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid resource ID",
      });
    }

    const resource = await Resource.findById(id)
      .populate("createdBy", "username email");

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found",
      });
    }

    return res.status(200).json({
      resource,
    });

  } catch (error) {
    console.error("Get resource error:", error);

    return res.status(500).json({
      message: "Server error while fetching resource",
    });
  }
};


// 4. UPDATE RESOURCE
exports.updateResource = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid resource ID",
      });
    }

    // Only allow these fields to be updated.
    const allowedFields = [
      "name",
      "description",
      "category",
      "location",
      "capacity",
      "amenities",
      "image",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update",
      });
    }

    const resource = await Resource.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found",
      });
    }

    return res.status(200).json({
      message: "Resource updated successfully",
      resource,
    });

  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Update resource error:", error);

    return res.status(500).json({
      message: "Server error while updating resource",
    });
  }
};


// 5. DELETE RESOURCE
exports.deleteResource = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid resource ID",
      });
    }

    const resource = await Resource.findByIdAndDelete(id);

    if (!resource) {
      return res.status(404).json({
        message: "Resource not found",
      });
    }

    return res.status(200).json({
      message: "Resource deleted successfully",
    });

  } catch (error) {
    console.error("Delete resource error:", error);

    return res.status(500).json({
      message: "Server error while deleting resource",
    });
  }
};