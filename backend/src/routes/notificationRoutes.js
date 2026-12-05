const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
} = require("../controllers/notificationsController");

router.use(protect);

router.get("/", getNotifications);

router.patch("/read-all", markAllNotificationsAsRead);
router.delete("/delete-all", deleteAllNotifications);

router.patch("/:id/read", markNotificationAsRead);
router.delete("/:id", deleteNotification);

module.exports = router;