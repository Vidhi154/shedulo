import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Layers3,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import DashboardLayout from "../components/layout/DashboardLayout";
import { getDashboardStats } from "../services/dashboardServices";

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const statusStyles = {
  pending: "border-amber-900/70 bg-amber-950/60 text-amber-300",
  confirmed: "border-emerald-900/70 bg-emerald-950/60 text-emerald-300",
  rejected: "border-red-900/70 bg-red-950/60 text-red-300",
  cancelled: "border-zinc-700 bg-zinc-800 text-zinc-400",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await getDashboardStats();
      setStats(data.stats);
      setRecentBookings(data.recentBookings || []);
      setError("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const intervalId = window.setInterval(fetchDashboard, 60_000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [fetchDashboard]);

  const handleRefresh = () => {
    setLoading(true);
    fetchDashboard();
  };

  const totalBookings = stats?.totalBookings || 0;
  const bookingStatuses = [
    { key: "pendingBookings", label: "Pending", icon: Clock3, color: "bg-amber-400", text: "text-amber-300" },
    { key: "confirmedBookings", label: "Confirmed", icon: CheckCircle2, color: "bg-emerald-400", text: "text-emerald-300" },
    { key: "rejectedBookings", label: "Rejected", icon: XCircle, color: "bg-red-400", text: "text-red-300" },
    { key: "cancelledBookings", label: "Cancelled", icon: XCircle, color: "bg-zinc-500", text: "text-zinc-300" },
  ];

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950 via-zinc-900 to-zinc-900 p-6 shadow-xl shadow-black/20 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-rose-700/10 blur-3xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="hidden rounded-2xl border border-rose-300/10 bg-rose-300/10 p-3 sm:block">
                <CalendarDays className="text-rose-200" size={25} />
              </span>
              <div>
                <p className="text-sm font-medium text-rose-200/80">YOUR WORKSPACE</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Welcome back, {user?.username || user?.name || "there"}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">
                  A live snapshot of your resources and booking activity.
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

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-zinc-100">At a glance</h2>
            <p className="mt-1 text-sm text-zinc-500">Key totals for your workspace</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Bookable resources", value: stats?.activeResources, note: "Active resources eligible for bookings", icon: Layers3, color: "text-violet-300", accent: "bg-violet-950/60" },
              { label: "Available now", value: stats?.availableResourcesNow, note: "Free for the current time slot", icon: CheckCircle2, color: "text-emerald-300", accent: "bg-emerald-950/60" },
              { label: "In use now", value: stats?.bookedResourcesNow, note: "Reserved in a current time slot", icon: Clock3, color: "text-amber-300", accent: "bg-amber-950/60" },
              { label: "Total bookings", value: stats?.totalBookings, note: "Your workspace booking history", icon: CalendarDays, color: "text-rose-300", accent: "bg-rose-950/60" },
              { label: "Awaiting review", value: stats?.pendingBookings, note: "Pending booking requests", icon: Clock3, color: "text-amber-300", accent: "bg-amber-950/60" },
              { label: "Confirmed", value: stats?.confirmedBookings, note: "Approved booking requests", icon: CheckCircle2, color: "text-emerald-300", accent: "bg-emerald-950/60" },
            ].map(({ label, value, note, icon: Icon, color, accent }) => (
              <article
                key={label}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-rose-900/70"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-zinc-400">{label}</p>
                  <span className={`rounded-xl p-2.5 ${accent}`}>
                    <Icon className={color} size={19} />
                  </span>
                </div>
                <p className="mt-5 text-3xl font-semibold tracking-tight text-white">
                  {loading && value === undefined ? "—" : value ?? 0}
                </p>
                <p className="mt-1 text-xs text-zinc-500">{note}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 lg:col-span-2">
            <div>
              <h2 className="font-semibold text-zinc-100">Booking status</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Current reservations · availability refreshes every minute
              </p>
            </div>

            {loading && !stats ? (
              <p className="mt-6 text-sm text-zinc-400">Loading status breakdown...</p>
            ) : !error && stats ? (
              <>
                <div className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-zinc-800">
                  {bookingStatuses.map(({ key, color }) => {
                    const count = stats[key] || 0;
                    const width = totalBookings ? `${(count / totalBookings) * 100}%` : "0%";
                    return <span key={key} className={color} style={{ width }} />;
                  })}
                </div>
                <div className="mt-5 space-y-4">
                  {bookingStatuses.map(({ key, label, icon: Icon, text, color }) => {
                    const count = stats[key] || 0;
                    const share = totalBookings ? Math.round((count / totalBookings) * 100) : 0;
                    return (
                      <div key={key} className="flex items-center gap-3">
                        <Icon className={text} size={17} />
                        <span className="flex-1 text-sm text-zinc-300">{label}</span>
                        <span className="w-8 text-right text-sm font-medium text-zinc-100">{count}</span>
                        <span className="w-10 text-right text-xs text-zinc-500">{share}%</span>
                        <span className={`sr-only ${color}`}>{label} status</span>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-6 border-t border-zinc-800 pt-4 text-xs text-zinc-500">
                  {stats.availableResourcesNow ?? 0} resources available now · {stats.bookedResourcesNow ?? 0} in use now
                </p>
              </>
            ) : null}
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6 lg:col-span-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-zinc-100">Recent bookings</h2>
                <p className="mt-1 text-sm text-zinc-500">Latest activity in your workspace</p>
              </div>
              <Link
                to="/bookings"
                className="text-sm font-medium text-rose-300 transition hover:text-rose-200"
              >
                View all
              </Link>
            </div>

            {loading && !stats ? (
              <p className="mt-6 text-sm text-zinc-400">Loading recent bookings...</p>
            ) : recentBookings.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/50 px-5 py-8 text-center">
                <CalendarDays className="mx-auto text-zinc-600" size={24} />
                <p className="mt-3 text-sm font-medium text-zinc-300">No booking activity yet</p>
                <p className="mt-1 text-sm text-zinc-500">Your latest bookings will appear here.</p>
                <Link
                  to="/bookings"
                  className="mt-4 inline-flex rounded-lg bg-rose-900/70 px-4 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-800"
                >
                  Create a booking
                </Link>
              </div>
            ) : (
              <div className="mt-5 divide-y divide-zinc-800">
                {recentBookings.map((booking) => (
                  <article key={booking._id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">
                        {booking.resource?.name || "Resource unavailable"}
                      </p>
                      <p className="mt-1 truncate text-xs text-zinc-500">
                        {booking.purpose || "No purpose provided"}
                        {booking.user?.username ? ` · ${booking.user.username}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">{formatDate(booking.startTime)}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-xs capitalize ${
                        statusStyles[booking.status] || statusStyles.cancelled
                      }`}
                    >
                      {booking.status}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
