
import {
  CalendarDays,
  Clock,
  MapPin,
  Check,
  X,
  Ban,
  UserRound,
} from "lucide-react";

const statusStyles = {
  pending: "border-amber-900/70 bg-amber-950/60 text-amber-300",
  confirmed: "border-emerald-900/70 bg-emerald-950/60 text-emerald-300",
  rejected: "border-red-900/70 bg-red-950/60 text-red-300",
  cancelled: "border-zinc-700 bg-zinc-800 text-zinc-400",
};

const formatDateTime = (date) => {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function BookingCard({
  booking,
  isAdmin,
  onCancel,
  onStatusChange,
  isUpdating,
}) {
  const resource = booking.resource;

  return (
    <article className="group rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-rose-900/70 hover:shadow-lg hover:shadow-black/10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-white">
            {resource?.name || "Resource unavailable"}
          </h3>

          <p className="mt-1 text-sm text-rose-300">
            {resource?.category || "Unknown category"}
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
            statusStyles[booking.status] || statusStyles.pending
          }`}
        >
          {booking.status}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl bg-zinc-950/70 p-3">
          <CalendarDays size={17} className="mt-0.5 shrink-0 text-rose-300" />
          <div>
            <p className="text-xs text-zinc-500">Starts</p>
            <p className="mt-1 text-sm text-zinc-200">{formatDateTime(booking.startTime)}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-zinc-950/70 p-3">
          <Clock size={17} className="mt-0.5 shrink-0 text-rose-300" />
          <div>
            <p className="text-xs text-zinc-500">Ends</p>
            <p className="mt-1 text-sm text-zinc-200">{formatDateTime(booking.endTime)}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-zinc-950/70 p-3 sm:col-span-2">
          <MapPin size={17} className="mt-0.5 shrink-0 text-rose-300" />
          <div>
            <p className="text-xs text-zinc-500">Location</p>
            <p className="mt-1 text-sm text-zinc-200">
              {resource?.location || "Location unavailable"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Purpose</p>
        <p className="mt-2 text-sm leading-6 text-zinc-300">
          {booking.purpose}
        </p>
      </div>

      {isAdmin && booking.user && (
        <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
          <UserRound size={14} className="text-rose-300" />
          <span>
            Requested by {booking.user.username || booking.user.name || booking.user.email}
          </span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
        {isAdmin && booking.status === "pending" && (
          <>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onStatusChange(booking._id, "confirmed")}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-950 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-900 disabled:opacity-50"
            >
              <Check size={15} />
              {isUpdating ? "Updating..." : "Approve"}
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onStatusChange(booking._id, "rejected")}
              className="inline-flex items-center gap-2 rounded-lg bg-red-950 px-3 py-2 text-sm text-red-300 hover:bg-red-900 disabled:opacity-50"
            >
              <X size={15} />
              {isUpdating ? "Updating..." : "Reject"}
            </button>
          </>
        )}

        {(isAdmin || booking.status === "pending" ||
          booking.status === "confirmed") &&
          booking.status !== "cancelled" &&
          booking.status !== "rejected" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onCancel(booking)}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"
            >
              <Ban size={15} />
              {isUpdating ? "Updating..." : "Cancel booking"}
            </button>
          )}
      </div>
    </article>
  );
}
