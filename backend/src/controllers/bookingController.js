const mongoose = require("mongoose");
const Booking = require("../models/bookings");
const Resource = require("../models/resource");
const {
  createNotification,
  notifyAdmins,
} = require("../services/notificationService");
// create , get , getby id , update , delete


// const createBooking = async (req, res) => {
//   try {
//     const { resource, startTime, endTime, purpose } = req.body;

//     if(!resource || !startTime || !endTime || !purpose?.trim()) {
//       return res.status(400).json({
//          message: "All fields are required" });
//     }

//     if(!mongoose.Types.ObjectId.isValid(resource)) {
//       return res.status(400).json({ message: "Invalid resource ID" });
//     }

//     const start = new Date(startTime);
//     const end = new Date(endTime);

//     if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
//       return res.status(400).json({ 
//         message: "Invalid date format" });
//     }

//     if(start >= end) {
//       return res.status(400).json({ 
//         message: "End time must be after start time" });
//     }
    
//     if(end - start > 24 * 60 * 60 * 1000) {
//       return res.status(400).json({ 
//         message: "Booking duration cannot exceed 24 hours" });
//     }

//     if(purpose.trim().length > 300) {
//       return res.status(400).json({ 
//         message: "Booking purpose cannot exceed 300 characters" });
//     }

//     const existingResource = await Resource.findOne({
//          _id: resource ,
//          isActive: true,
//         });

//     if(!existingResource) {
//       return res.status(404).json({ 
//         message: "Resource not found or inactive" });
//     }

//     const overlappingBookings = await Booking.find({
//       resource: resource,
//       status: { $in: ["pending", "confirmed"] },
//       $or: [
//         { startTime: { $lt: end }, endTime: { $gt: start } }
//       ]
//     });

//     if(overlappingBookings.length) {
//       return res.status(400).json({ 
//         message: "Resource is already booked for the selected time slot" });
//     }

//     const booking = new Booking({
//       user: req.user.id,
//       resource: resource,
//         startTime: start,
//         endTime: end,
//         purpose: purpose.trim(),
//     });

//     return res.status(201).json({ 
//       message: "Booking created successfully",
//       booking: await booking.save()
//     });
//   } catch (error) {
//     return res.status(500).json({ 
//         message: "failed to create booking",
//         error: error.message,
//     });
//     // console.error("Error creating booking:", error);
//     // return res.status(500).json({ message: "Internal server error" });
//   }

//     // const existingBookings = await Booking.find({
//     //   id: resource,
//     //   status: { $in: ["pending", "confirmed"] },
//     //   $or: [
//     //     { startTime: { $lt: end }, endTime: { $gt: start } }
//     //   ]
//     // });

//     // if (existingBookings.length > 0) {
//     //   return res.status(400).json({ 
//     //     message: "Resource is already booked for the selected time slot" });
//     // }

// //     const newBooking = new Booking({
// //       resource: resourceId,
// //       startTime: start,
// //       endTime: end,
// //       purpose: purpose.trim()
// //     });

// //     const savedBooking = await newBooking.save();

// //     res.status(201).json({ 
// //       message: "Booking created successfully",
// //       booking: savedBooking
// //     });
// //   } catch (error) {
// //     console.error("Error creating booking:", error);
// //     res.status(500).json({ message: "Internal server error" });
// //   }
// };

const sendNotificationSafely = async (notificationPromise) => {
  try {
    await notificationPromise;
  } catch (error) {
    console.error("Notification creation failed:", error);
  }
};

const createBooking = async (req, res) => {
  let session;
  let resourceName = "";

  try {
    const { resource, startTime, endTime, purpose } = req.body;

    // 1. Validate required fields
    if (!resource || !startTime || !endTime || !purpose?.trim()) {
      return res.status(400).json({
        message: "Resource, start time, end time and purpose are required",
      });
    }

    if (!mongoose.isValidObjectId(resource)) {
      return res.status(400).json({
        message: "Invalid resource ID",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid booking date or time",
      });
    }

    if (start <= new Date()) {
      return res.status(400).json({
        message: "Booking must be scheduled in the future",
      });
    }

    if (start >= end) {
      return res.status(400).json({
        message: "End time must be after start time",
      });
    }

    if (purpose.trim().length > 300) {
      return res.status(400).json({
        message: "Purpose cannot exceed 300 characters",
      });
    }

    session = await mongoose.startSession();

    let createdBooking;

    await session.withTransaction(async () => {

      // 3. Atomically update the resource document.
      // Concurrent booking transactions for this resource
      // will conflict and one transaction will be retried.
      const existingResource = await Resource.findOneAndUpdate(
        {
          _id: resource,
          isActive: true,
        },
        {
          $inc: { bookingVersion: 1 },
        },
        {
          new: true,
          session,
        }
      );

      if (!existingResource) {
        const error = new Error("Resource not found or inactive");
        error.statusCode = 404;
        throw error;
      }

      resourceName = existingResource.name;

      const conflictingBooking = await Booking.findOne({
        resource,
        status: { $in: ["pending", "confirmed"] },
        startTime: { $lt: end },
        endTime: { $gt: start },
      }).session(session);

      if (conflictingBooking) {
        const error = new Error(
          "This resource is already booked for the selected time"
        );

        error.statusCode = 409;
        throw error;
      }

     
      const bookings = await Booking.create(
        [
          {
            user: req.user.id,
            resource,
            startTime: start,
            endTime: end,
            purpose: purpose.trim(),
          },
        ],
        { session }
      );

      createdBooking = bookings[0];
    });

    await sendNotificationSafely(
  notifyAdmins({
    type: "booking_created",
    title: "New booking request",
    message: `${req.user.username} requested ${resourceName}.`,
    booking: createdBooking._id,
  })
);

    
    return res.status(201).json({
      message: "Booking request created successfully",
      booking: createdBooking,
    });

  } catch (error) {
    console.error("Create booking error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to create booking",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};



const getBookings = async (req, res) => {
  try {
    const filter ={};
    if(!req.user.roles.includes("admin")) {
      filter.user = req.user.id;
    }
    const bookings = await Booking.find(filter)
      .populate("user", "username email")
      .populate("resource", "name category location")
      .sort({ startTime: -1 });
    return res.status(200).json({ 
        count: bookings.length,
        bookings });
  } catch (error) {
    return res.status(500).json({ 
        message: "failed to fetch bookings",
        error: error.message
    });
    }
};


const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findById(id)
      .populate("user", "username email")
      .populate("resource", "name category location");

    if(!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if(
        !req.user.roles.includes("admin") && booking.user.id !== req.user.id) {
        return res.status(403).json({ message: "Access denied" });
    }
    

    return res.status(200).json({ booking });
}catch (error) {
    return res.status(500).json({ 
        message: "failed to fetch booking",
        error: error.message
    });
}
};

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    // Only owner or admin can cancel
    if (
      !req.user.roles.includes("admin") &&
      booking.user.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You cannot cancel another user's booking",
      });
    }

    if (["cancelled", "rejected"].includes(booking.status)) {
      return res.status(400).json({
        message: `Booking is already ${booking.status}`,
      });
    }

    booking.status = "cancelled";
    await booking.save();

    const isAdmin = req.user.roles?.includes("admin");

if (isAdmin) {
  await sendNotificationSafely(
    createNotification({
      recipient: booking.user,
      type: "booking_cancelled",
      title: "Booking cancelled",
      message: "An administrator cancelled your booking.",
      booking: booking._id,
    })
  );
} else {
  await sendNotificationSafely(
    notifyAdmins({
      type: "booking_cancelled",
      title: "Booking cancelled",
      message: `${req.user.username} cancelled a booking.`,
      booking: booking._id,
    })
  );
}

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to cancel booking",
      error: error.message,
    });
  }
};

// Admin: approve or reject a booking
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    if (!["confirmed", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be confirmed or rejected",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be reviewed",
      });
    }

    booking.status = status;
    await booking.save();

    await sendNotificationSafely(
        createNotification({
            recipient: booking.user,
            type:
            status === "confirmed"
                ? "booking_confirmed"
                : "booking_rejected",
            title:
            status === "confirmed"
                ? "Booking approved"
                : "Booking rejected",
            message:
            status === "confirmed"
                ? "Your booking request has been approved."
                : "Your booking request has been rejected.",
            booking: booking._id,
  })
);

    return res.status(200).json({
      message: `Booking ${status} successfully`,
      booking,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update booking status",
      error: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
};