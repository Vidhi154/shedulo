import { Bell, LogOut, UserCircle } from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-5 backdrop-blur sm:px-8">
      <div>
        <h1 className="font-semibold text-zinc-100">Workspace</h1>
        <p className="text-xs text-zinc-500">
          Manage your bookings and resources
        </p>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <button
          type="button"
          className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-300"
          aria-label="Notifications"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2.5">
          <UserCircle
            size={30}
            className="text-rose-300"
          />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-zinc-100">
              {user?.name || user?.username || "User"}
            </p>
            <p className="text-xs text-zinc-500 capitalize">
              {user?.role || "Member"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-zinc-400 transition hover:bg-rose-950/50 hover:text-rose-200"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">
            Logout
          </span>
        </button>
      </div>
    </header>
  );
}