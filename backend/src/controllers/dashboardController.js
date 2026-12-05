
const Booking = require("../models/bookings");
const Resource = require("../models/resource");

const getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.roles?.includes("admin") ?? false;

    // Normal users see only their own booking statistics.
    const bookingFilter = isAdmin
      ? {}
      : { user: req.user.id };

    // Users see active resources; admins can see all resources.
    const resourceFilter = isAdmin
      ? {}
      : { isActive: true };

    const now = new Date();
    const [
      totalResources,
      activeResourceIds,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      rejectedBookings,
      cancelledBookings,
      recentBookings,
    ] = await Promise.all([
      Resource.countDocuments(resourceFilter),

      Resource.distinct("_id", { isActive: true }),

      Booking.countDocuments(bookingFilter),

      Booking.countDocuments({
        ...bookingFilter,
        status: "pending",
      }),

      Booking.countDocuments({
        ...bookingFilter,
        status: "confirmed",
      }),

      Booking.countDocuments({
        ...bookingFilter,
        status: "rejected",
      }),

      Booking.countDocuments({
        ...bookingFilter,
        status: "cancelled",
      }),

      Booking.find(bookingFilter)
        .populate("user", "username email")
        .populate("resource", "name category location")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const activeResources = activeResourceIds.length;
    const currentlyBookedResourceIds = activeResources
      ? await Booking.distinct("resource", {
          resource: { $in: activeResourceIds },
          status: { $in: ["pending", "confirmed"] },
          startTime: { $lte: now },
          endTime: { $gt: now },
        })
      : [];
    const bookedResourcesNow = currentlyBookedResourceIds.length;

    return res.status(200).json({
      stats: {
        totalResources,
        activeResources,
        bookedResourcesNow,
        availableResourcesNow: Math.max(0, activeResources - bookedResourcesNow),
        totalBookings,
        pendingBookings,
        confirmedBookings,
        rejectedBookings,
        cancelledBookings,
      },
      recentBookings,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return res.status(500).json({
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = { getDashboardStats };
