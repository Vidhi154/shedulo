import { NavLink } from "react-router-dom";

import {
  CalendarDays,
  LayoutDashboard,
  Boxes,
  ChartNoAxesCombined,
} from "lucide-react";
import SidebarToggle from "./SidebarToggle";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Bookings",
    path: "/bookings",
    icon: CalendarDays,
  },
  {
    name: "Resources",
    path: "/resources",
    icon: Boxes,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Calendar",
    path: "/calendar",
    icon: CalendarDays,
  },
];

export default function Sidebar({ isOpen, onToggle }) {
  return (
    <aside
      aria-label="Workspace sidebar"
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`sticky top-0 z-40 h-screen shrink-0 overflow-hidden border-r border-zinc-800 bg-zinc-900 transition-[width] duration-300 ${
        isOpen
          ? "w-64"
          : "pointer-events-none w-0 border-r-0"
      }`}
    >
      <div className="flex h-full w-64 flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-zinc-800 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-xl bg-rose-950/70 p-2">
              <CalendarDays className="text-rose-300" size={21} />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-100">
              SlotSync
            </span>
          </div>
          <SidebarToggle isOpen={isOpen} onToggle={onToggle} />
        </div>

        <nav className="flex-1 p-4">
          <p className="mb-4 px-3 text-[11px] font-semibold tracking-[0.16em] text-zinc-500">
            WORKSPACE
          </p>
          <div className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-rose-950/60 text-rose-200 shadow-sm shadow-black/20"
                        : "text-zinc-400 hover:bg-zinc-800/80 hover:text-zinc-100"
                    }`
                  }
                >
                  <Icon
                    size={19}
                    className="text-current transition-colors group-hover:text-rose-300"
                  />
                  {item.name}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-zinc-800 px-5 py-4 text-xs text-zinc-500">
          <span className="text-rose-300/80">●</span>
          <span className="ml-2">SlotSync</span>
          <span className="float-right">v1.0</span>
        </div>
      </div>
    </aside>
  );
}