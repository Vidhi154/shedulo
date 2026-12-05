import { useCallback, useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  CalendarDays,
  Clock3,
  MapPin,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";
import DashboardLayout from "../components/layout/DashboardLayout";
import { useAuth } from "../context/useAuth";
import { getBookings } from "../services/bookingServices";

const statusColors = {
  pending: { background: "#92400e", border: "#b45309" },
  confirmed: { background: "#881337", border: "#be123c" },
  rejected: { background: "#7f1d1d", border: "#b91c1c" },
  cancelled: { background: "#3f3f46", border: "#52525b" },
};

const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function Calendar() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const isAdmin = user?.roles?.includes("admin") ?? false;

  const fetchBookings = useCallback(async () => {
    try {
      const response = await getBookings();
      setBookings(response.bookings || []);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Failed to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleRefresh = () => {
    setLoading(true);
    fetchBookings();
  };

  const events = bookings
    .filter((booking) => booking.startTime && booking.endTime)
    .map((booking) => {
      const status = booking.status?.toLowerCase() || "pending";
      const colors = statusColors[status] || statusColors.pending;

      return {
        id: booking._id,
        title: booking.resource?.name || "Resource booking",
        start: booking.startTime,
        end: booking.endTime,
        backgroundColor: colors.background,
        borderColor: colors.border,
        textColor: "#fff",
        extendedProps: { booking },
      };
    });

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <section className="relative overflow-hidden rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950 via-zinc-900 to-zinc-900 p-6 shadow-xl shadow-black/20 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-rose-700/10 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="hidden rounded-2xl border border-rose-300/10 bg-rose-300/10 p-3 sm:block">
                <CalendarDays className="text-rose-200" size={25} />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-rose-200/80">
                  WORKSPACE
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Booking calendar
                </h1>
                <p className="mt-2 text-sm leading-6 text-zinc-300">
                  {isAdmin
                    ? "Review the schedule across all resource bookings."
                    : "See your resource bookings and what’s coming up."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950/50 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-rose-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </section>

        <div className="flex flex-wrap gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
          {Object.entries(statusColors).map(([status, colors]) => (
            <div
              key={status}
              className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950/60 px-3 py-1.5"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: colors.border }}
              />
              <span className="text-xs capitalize text-zinc-300">{status}</span>
            </div>
          ))}
          <p className="ml-auto self-center text-xs text-zinc-500">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-900/70 bg-red-950/40 p-4 text-sm text-red-300"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="font-semibold text-red-200 underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        <section className="booking-calendar rounded-2xl border border-zinc-800 bg-zinc-900 p-3 shadow-xl shadow-black/10 sm:p-6">
          {loading ? (
            <div className="flex min-h-[420px] items-center justify-center gap-3 text-sm text-zinc-400">
              <RefreshCw size={17} className="animate-spin text-rose-300" />
              Loading calendar...
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
              <span className="rounded-2xl bg-rose-950/60 p-4">
                <CalendarDays size={26} className="text-rose-300" />
              </span>
              <h2 className="mt-4 font-semibold text-zinc-100">Your calendar is clear</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
                Bookings will appear here once they’ve been created.
              </p>
            </div>
          ) : (
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              buttonText={{
                today: "Today",
                month: "Month",
                week: "Week",
                day: "Day",
              }}
              events={events}
              eventClick={({ event }) => {
                setSelectedBooking(event.extendedProps.booking);
              }}
              height="auto"
              dayMaxEvents={3}
              nowIndicator
              slotMinTime="06:00:00"
              slotMaxTime="23:00:00"
              allDaySlot={false}
              eventDisplay="block"
              displayEventTime
              eventTimeFormat={{
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
              }}
              dayHeaderFormat={{ weekday: "short" }}
              moreLinkText={(count) => `+${count} more`}
              eventDidMount={({ el }) => {
                el.title = "Select to view booking details";
              }}
            />
          )}
        </section>

        <p className="text-xs text-zinc-500">
          Select a booking to view its schedule and details.
        </p>
      </div>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedBooking(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-booking-title"
            className="w-full max-w-lg rounded-2xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl shadow-black/60"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-rose-300">Booking details</p>
                <h2
                  id="calendar-booking-title"
                  className="mt-1 text-xl font-semibold text-white"
                >
                  {selectedBooking.resource?.name || "Resource booking"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <span
              className="inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize"
              style={{
                color: "#fecdd3",
                backgroundColor:
                  statusColors[selectedBooking.status]?.background ||
                  statusColors.cancelled.background,
                borderColor:
                  statusColors[selectedBooking.status]?.border ||
                  statusColors.cancelled.border,
              }}
            >
              {selectedBooking.status}
            </span>

            <div className="mt-6 space-y-4">
              <DetailRow
                icon={CalendarDays}
                label="Starts"
                value={formatDateTime(selectedBooking.startTime)}
              />
              <DetailRow
                icon={Clock3}
                label="Ends"
                value={formatDateTime(selectedBooking.endTime)}
              />
              <DetailRow
                icon={MapPin}
                label="Location"
                value={selectedBooking.resource?.location || "Not specified"}
              />
              {isAdmin && (
                <DetailRow
                  icon={UserRound}
                  label="Booked by"
                  value={
                    selectedBooking.user?.username ||
                    selectedBooking.user?.email ||
                    "Unknown user"
                  }
                />
              )}
              <div className="border-t border-zinc-800 pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Purpose
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-200">
                  {selectedBooking.purpose || "No purpose provided"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="mt-6 w-full rounded-xl bg-rose-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 focus:ring-offset-zinc-900"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 shrink-0 text-rose-300" size={18} />
      <div>
        <p className="text-xs text-zinc-500">{label}</p>
        <p className="mt-1 text-sm text-zinc-200">{value}</p>
      </div>
    </div>
  );
}
