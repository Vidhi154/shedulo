
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Layers3,
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";
import { getDashboardStats } from "../services/dashboardServices";
import { useAuth } from "../context/useAuth";

const cards = [
  {
    key: "totalResources",
    label: "Total resources",
    icon: Layers3,
    color: "text-rose-300",
  },
  {
    key: "totalBookings",
    label: "Total bookings",
    icon: CalendarDays,
    color: "text-blue-300",
  },
  {
    key: "pendingBookings",
    label: "Pending bookings",
    icon: Clock,
    color: "text-amber-300",
  },
  {
    key: "confirmedBookings",
    label: "Confirmed bookings",
    icon: CheckCircle2,
    color: "text-emerald-300",
  },
  {
    key: "rejectedBookings",
    label: "Rejected bookings",
    icon: XCircle,
    color: "text-red-300",
  },
  {
    key: "cancelledBookings",
    label: "Cancelled bookings",
    icon: Ban,
    color: "text-zinc-400",
  },
];

const formatDate = (date) =>
  new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function Analytics() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setError("");

      const data = await getDashboardStats();

      setStats(data.stats);
      setRecentBookings(data.recentBookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-8">

        {/* Header */}
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-rose-300">
              {isAdmin ? "ADMIN OVERVIEW" : "YOUR ACTIVITY"}
            </p>

            <h1 className="mt-2 text-2xl font-semibold text-white">
              Analytics
            </h1>

            <p className="mt-2 text-sm text-zinc-400">
              {isAdmin
                ? "Monitor resources and booking activity across SlotSync."
                : "Track your resources and booking activity."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchStats();
            }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-200 hover:border-rose-800 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </section>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-900 bg-red-950/40 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <p className="text-sm text-zinc-400">
            Loading analytics...
          </p>
        )}

        {/* Statistics */}
        {!loading && stats && (
          <>
            <section>
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-zinc-100">
                  Overview
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Your current platform statistics
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map(({ key, label, icon: Icon, color }) => (
                  <article
                    key={key}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-rose-900/70"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-zinc-400">
                        {label}
                      </p>

                      <span className="rounded-xl bg-zinc-800 p-2.5">
                        <Icon size={19} className={color} />
                      </span>
                    </div>

                    <p className="mt-5 text-3xl font-semibold text-white">
                      {stats[key] ?? 0}
                    </p>
                  </article>
                ))}

                <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-zinc-400">
                      Active resources
                    </p>
                    <Layers3 size={19} className="text-emerald-300" />
                  </div>

                  <p className="mt-5 text-3xl font-semibold text-white">
                    {stats.activeResources ?? 0}
                  </p>
                </article>
              </div>
            </section>

            {/* Recent Activity */}
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
              <div className="mb-5">
                <h2 className="font-semibold text-zinc-100">
                  Recent booking activity
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Latest five booking requests
                </p>
              </div>

              {recentBookings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-700 p-8 text-center">
                  <p className="text-sm text-zinc-400">
                    No recent booking activity.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((booking) => (
                    <div
                      key={booking._id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4"
                    >
                      <div>
                        <p className="font-medium text-zinc-200">
                          {booking.resource?.name || "Resource unavailable"}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {isAdmin
                            ? `Requested by ${booking.user?.name || booking.user?.email || "Unknown user"}`
                            : booking.purpose}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {formatDate(booking.startTime)}
                        </p>
                      </div>

                      <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs capitalize text-zinc-300">
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
