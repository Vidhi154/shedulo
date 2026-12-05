const User = require("../models/user");
const Notification = require("../models/notifications");

const createNotification = async ({
  recipient,
  type,
  title,
  message,
  booking,
}) => {
  return Notification.create({
    recipient,
    type,
    title,
    message,
    booking,
  });
};

const notifyAdmins = async ({
  type,
  title,
  message,
  booking,
}) => {
  const admins = await User.find({ roles: "admin" }).select("_id");

  if (!admins.length) return;

  const notifications = admins.map((admin) => ({
    recipient: admin._id,
    type,
    title,
    message,
    booking,
  }));

  return Notification.insertMany(notifications);
};

module.exports = {
  createNotification,
  notifyAdmins,
};