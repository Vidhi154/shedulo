
const express = require("express");
const router = express.Router();

const {
  createBooking,
  getBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
} = require("../controllers/bookingController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// All booking routes require authentication
router.use(protect);

// User and admin routes
router.post("/", createBooking);
router.get("/", getBookings);
router.get("/:id", getBookingById);
router.patch("/:id/cancel", cancelBooking);

// Admin-only route
router.patch("/:id/status", adminOnly, updateBookingStatus);

module.exports = router;
