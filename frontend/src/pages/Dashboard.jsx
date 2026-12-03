import { Activity, CalendarDays, Clock3, Layers3 } from "lucide-react";
import { useAuth } from "../context/useAuth";
import DashboardLayout from "../components/layout/DashboardLayout";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-2xl border border-rose-900/40 bg-gradient-to-br from-rose-950 via-zinc-900 to-zinc-900 p-6 shadow-xl shadow-black/20 sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-rose-700/10 blur-3xl" />
          <div className="relative flex items-start gap-4">
            <div className="hidden rounded-2xl border border-rose-300/10 bg-rose-300/10 p-3 sm:block">
              <CalendarDays className="text-rose-200" size={25} />
            </div>
            <div>
              <p className="text-sm font-medium text-rose-200/80">YOUR WORKSPACE</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Welcome back, {user?.username || user?.name || "there"}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300">
                Keep an eye on your bookings, resources, and what’s coming up.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-zinc-100">Overview</h3>
            <p className="mt-1 text-sm text-zinc-500">Your workspace at a glance</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "Bookings", note: "Manage your reservations", icon: CalendarDays },
              { label: "Resources", note: "Keep track of your spaces", icon: Layers3 },
              { label: "Upcoming", note: "See what’s next on your schedule", icon: Clock3 },
            ].map(({ label, note, icon: Icon }) => (
              <article
                key={label}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-rose-900/70 hover:bg-zinc-900/80"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-zinc-400">{label}</p>
                  <span className="rounded-xl bg-rose-950/60 p-2.5">
                    <Icon className="text-rose-300" size={19} />
                  </span>
                </div>
                <p className="mt-5 text-sm text-zinc-500">{note}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-zinc-800 p-2.5">
              <Activity className="text-rose-300" size={19} />
            </span>
            <div>
              <h3 className="font-semibold text-zinc-100">Recent activity</h3>
              <p className="mt-1 text-sm text-zinc-500">Updates from your workspace</p>
            </div>
          </div>
          <div className="mt-6 rounded-xl border border-dashed border-zinc-700 bg-zinc-950/50 px-5 py-8 text-center">
            <p className="text-sm font-medium text-zinc-300">You’re all caught up</p>
            <p className="mt-1 text-sm text-zinc-500">
              New booking activity will appear here.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
