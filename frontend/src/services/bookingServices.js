
import api from "./api";

// Create a booking
export const createBooking = async (bookingData) => {
  const response = await api.post("/bookings", bookingData);
  return response.data;
};

// Get bookings
export const getBookings = async () => {
  const response = await api.get("/bookings");
  return response.data;
};

// Get booking by ID
export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

// Cancel booking
export const cancelBooking = async (id) => {
  const response = await api.patch(`/bookings/${id}/cancel`);
  return response.data;
};

// Approve or reject booking
export const updateBookingStatus = async (id, status) => {
  const response = await api.patch(`/bookings/${id}/status`, {
    status,
  });

  return response.data;
};
