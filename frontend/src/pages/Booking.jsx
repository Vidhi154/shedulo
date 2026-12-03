
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Clock3, RefreshCw, Search } from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import BookingForm from "../components/bookings/Bookingform";
import BookingCard from "../components/bookings/BookingCard";
import { useAuth } from "../context/useAuth";

import {
  createBooking,
  getBookings,
  cancelBooking,
  updateBookingStatus,
} from "../services/bookingServices";

import { getResources } from "../services/resourceServices";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export default function Bookings() {
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("admin") ?? false;

  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [bookingResponse, resourceResponse] = await Promise.all([
        getBookings(),
        getResources(),
      ]);

      setBookings(bookingResponse.bookings || []);
      setResources(
        (resourceResponse.resources || []).filter((resource) => resource.isActive)
      );
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load booking information."));
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Create booking
  const handleCreateBooking = async (bookingData) => {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await createBooking(bookingData);

      setSuccess("Booking request submitted successfully.");
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to create booking."));
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // Cancel booking
  const handleCancel = async (booking) => {
    const confirmed = window.confirm(
      `Cancel your booking for ${booking.resource?.name || "this resource"}?`
    );

    if (!confirmed) return;

    setUpdatingId(booking._id);
    setError("");
    setSuccess("");

    try {
      await cancelBooking(booking._id);
      setSuccess("Booking cancelled successfully.");
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to cancel booking."));
    } finally {
      setUpdatingId(null);
    }
  };

  // Admin approve or reject
  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    setError("");
    setSuccess("");

    try {
      await updateBookingStatus(id, status);

      setSuccess(`Booking ${status} successfully.`);
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update booking."));
    } finally {
      setUpdatingId(null);
    }
  };

  const visibleBookings = bookings.filter((booking) => {
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const searchText = search.trim().toLowerCase();
    const matchesSearch = !searchText || [
      booking.resource?.name,
      booking.resource?.location,
      booking.purpose,
      booking.user?.username,
      booking.user?.email,
    ].some((value) => value?.toLowerCase().includes(searchText));

    return matchesStatus && matchesSearch;
  });

  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;
  const confirmedCount = bookings.filter((booking) => booking.status === "confirmed").length;

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-7">
        <section className="relative overflow-hidden rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950 via-zinc-900 to-zinc-900 p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-rose-700/10 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="hidden rounded-2xl border border-rose-300/10 bg-rose-300/10 p-3 sm:block">
                <CalendarDays className="text-rose-200" size={24} />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-rose-200/80">
                  WORKSPACE
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {isAdmin ? "Booking management" : "My bookings"}
                </h1>
                <p className="mt-2 text-sm text-zinc-300">
                  {isAdmin
                    ? "Review requests and keep your resources running smoothly."
                    : "Request a resource and keep track of your upcoming plans."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950/50 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-rose-800 hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300"
          >
            {error}
            <button
              type="button"
              onClick={handleRefresh}
              className="font-semibold text-red-200 underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-emerald-900 bg-emerald-950/40 p-4 text-sm text-emerald-300"
          >
            {success}
          </div>
        )}

        {bookings.length > 0 && (
          <section className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Total bookings", value: bookings.length, icon: CalendarDays },
              { label: "Awaiting review", value: pendingCount, icon: Clock3 },
              { label: "Confirmed", value: confirmedCount, icon: CalendarDays },
            ].map(({ label, value, icon: Icon }) => (
              <article
                key={label}
                className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
              >
                <div>
                  <p className="text-sm text-zinc-500">{label}</p>
                  <p className="mt-2 text-2xl font-semibold text-zinc-100">{value}</p>
                </div>
                <span className="rounded-xl bg-rose-950/60 p-2.5">
                  <Icon className="text-rose-300" size={20} />
                </span>
              </article>
            ))}
          </section>
        )}

        {resources.length > 0 ? (
          <BookingForm
            resources={resources}
            onSubmit={handleCreateBooking}
            isSubmitting={submitting}
          />
        ) : (
          !loading && (
            <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm text-zinc-400">
              No active resources are currently available for booking.
            </p>
          )
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {isAdmin ? "All booking requests" : "Your booking history"}
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Showing {visibleBookings.length} of {bookings.length} booking{bookings.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <label className="relative block sm:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search bookings"
                  aria-label="Search bookings"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-9 pr-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-rose-800"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter bookings by status"
                className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-rose-800"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {loading && (
            <p className="flex items-center gap-2 text-sm text-zinc-400">
              <RefreshCw size={15} className="animate-spin" />
              Loading bookings...
            </p>
          )}

          {!loading && bookings.length === 0 && !error && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
              <p className="text-zinc-300">
                No bookings found.
              </p>
              <p className="mt-2 text-sm text-zinc-500">
                Your booking activity will appear here.
              </p>
            </div>
          )}

          {!loading && bookings.length > 0 && visibleBookings.length === 0 && (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
              <p className="text-zinc-300">No bookings match these filters.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
                className="mt-3 text-sm font-medium text-rose-300 hover:text-rose-200"
              >
                Clear filters
              </button>
            </div>
          )}

          {!loading && visibleBookings.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              {visibleBookings.map((booking) => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  isAdmin={isAdmin}
                  onCancel={handleCancel}
                  onStatusChange={handleStatusChange}
                  isUpdating={updatingId === booking._id}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
