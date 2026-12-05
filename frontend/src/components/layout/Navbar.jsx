import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bell,
  BellRing,
  CalendarDays,
  Check,
  CheckCheck,
  LogOut,
  Trash2,
  UserCircle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import SidebarToggle from "./SidebarToggle";
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../../services/notificationsServices";

const formatNotificationDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const elapsed = Date.now() - date.getTime();
  if (elapsed < 60_000) return "Just now";
  if (elapsed < 60 * 60_000) return `${Math.floor(elapsed / 60_000)}m ago`;
  if (elapsed < 24 * 60 * 60_000) return `${Math.floor(elapsed / (60 * 60_000))}h ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const getNotificationIcon = (type) => {
  if (type === "booking_confirmed") return Check;
  if (type === "booking_rejected" || type === "booking_cancelled") return X;
  return CalendarDays;
};

export default function Navbar({ isSidebarOpen, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const notificationPanelRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [busyNotificationId, setBusyNotificationId] = useState(null);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setNotificationError("");
    } catch (error) {
      setNotificationError(
        error.response?.data?.message ||
          error.message ||
          "Could not load notifications."
      );
    } finally {
      setIsLoadingNotifications(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadNotifications();
      }
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, [loadNotifications, user?.id]);

  useEffect(() => {
    if (!isNotificationOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!notificationPanelRef.current?.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsNotificationOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isNotificationOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleMarkRead = async (notification) => {
    if (notification.isRead) return;

    setBusyNotificationId(notification._id);
    setNotificationError("");
    try {
      await markNotificationAsRead(notification._id);
      setNotifications((current) =>
        current.map((item) =>
          item._id === notification._id ? { ...item, isRead: true } : item
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      setNotificationError(
        error.response?.data?.message || "Could not mark notification as read."
      );
    } finally {
      setBusyNotificationId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAllRead(true);
    setNotificationError("");
    try {
      await markAllNotificationsAsRead();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, isRead: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      setNotificationError(
        error.response?.data?.message || "Could not update notifications."
      );
    } finally {
      setIsMarkingAllRead(false);
    }
  };

  const handleDeleteNotification = async (notification) => {
    setBusyNotificationId(notification._id);
    setNotificationError("");
    try {
      await deleteNotification(notification._id);
      setNotifications((current) =>
        current.filter((item) => item._id !== notification._id)
      );
      if (!notification.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
    } catch (error) {
      setNotificationError(
        error.response?.data?.message || "Could not delete notification."
      );
    } finally {
      setBusyNotificationId(null);
    }
  };

  const handleOpenNotification = async (notification) => {
    await handleMarkRead(notification);
    setIsNotificationOpen(false);
    navigate("/bookings");
  };

  return (
    <header className="relative z-50 flex h-16 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-5 backdrop-blur sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {!isSidebarOpen && (
          <SidebarToggle
            isOpen={isSidebarOpen}
            onToggle={onToggleSidebar}
          />
        )}
        <div>
          <h1 className="font-semibold text-zinc-100">Workspace</h1>
          <p className="text-xs text-zinc-500">
            Manage your bookings and resources
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div
          ref={notificationPanelRef}
          className={`relative ${isNotificationOpen ? "z-[100]" : ""}`}
        >
          <button
            type="button"
            onClick={() => {
              const willOpen = !isNotificationOpen;
              setIsNotificationOpen(willOpen);
              if (willOpen) {
                setIsLoadingNotifications(true);
                loadNotifications();
              }
            }}
            className="relative rounded-xl p-2.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-800"
            aria-label={
              unreadCount
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-expanded={isNotificationOpen}
            aria-haspopup="dialog"
          >
            {unreadCount > 0 ? <BellRing size={20} /> : <Bell size={20} />}
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-zinc-900 bg-rose-700 px-1 text-[10px] font-bold leading-none text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {isNotificationOpen && (
            <section
              role="dialog"
              aria-label="Notifications"
              className="absolute right-0 top-[calc(100%+0.75rem)] z-[100] flex max-h-[min(34rem,calc(100vh-6rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-zinc-900 shadow-2xl shadow-black/50"
            >
              <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-4">
                <div>
                  <h2 className="font-semibold text-zinc-100">Notifications</h2>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {unreadCount === 0
                      ? "You’re all caught up"
                      : `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      disabled={isMarkingAllRead}
                      title="Mark all as read"
                      aria-label="Mark all notifications as read"
                      className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-200 disabled:opacity-50"
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsNotificationOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {notificationError && (
                <div
                  role="alert"
                  className="mx-3 mt-3 rounded-lg border border-red-900/70 bg-red-950/40 p-3 text-xs leading-5 text-red-200"
                >
                  {notificationError}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoadingNotifications(true);
                      loadNotifications();
                    }}
                    className="ml-2 font-semibold underline underline-offset-2"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="min-h-24 flex-1 overflow-y-auto">
                {isLoadingNotifications ? (
                  <div className="p-8 text-center text-sm text-zinc-400">
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-800 text-rose-300">
                      <Bell size={20} />
                    </span>
                    <p className="mt-3 text-sm font-medium text-zinc-200">
                      No notifications yet
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">
                      Booking updates will show up here.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-zinc-800">
                    {notifications.map((notification) => {
                      const Icon = getNotificationIcon(notification.type);
                      const isBusy = busyNotificationId === notification._id;

                      return (
                        <li
                          key={notification._id}
                          className={`group flex gap-3 px-4 py-3 transition hover:bg-zinc-800/60 ${
                            notification.isRead ? "" : "bg-rose-950/15"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              notification.isRead
                                ? "bg-zinc-800 text-zinc-400"
                                : "bg-rose-950/70 text-rose-200"
                            }`}
                          >
                            <Icon size={17} />
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenNotification(notification)}
                            disabled={isBusy}
                            className="min-w-0 flex-1 text-left disabled:opacity-60"
                          >
                            <span className="flex items-start justify-between gap-2">
                              <span className="text-sm font-medium leading-5 text-zinc-100">
                                {notification.title}
                              </span>
                              {!notification.isRead && (
                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-400" />
                              )}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-zinc-400">
                              {notification.message}
                            </span>
                            <span className="mt-1.5 block text-[11px] text-zinc-600">
                              {formatNotificationDate(notification.createdAt)}
                            </span>
                          </button>
                          <div className="flex shrink-0 flex-col gap-1">
                            {!notification.isRead && (
                              <button
                                type="button"
                                onClick={() => handleMarkRead(notification)}
                                disabled={isBusy}
                                title="Mark as read"
                                aria-label="Mark notification as read"
                                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-700 hover:text-emerald-300 disabled:opacity-50"
                              >
                                <Check size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteNotification(notification)}
                              disabled={isBusy}
                              title="Delete notification"
                              aria-label="Delete notification"
                              className="rounded-lg p-1.5 text-zinc-600 transition hover:bg-zinc-700 hover:text-rose-300 disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <UserCircle size={30} className="text-rose-300" />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-zinc-100">
              {user?.name || user?.username || "User"}
            </p>
            <p className="text-xs text-zinc-500 capitalize">
              {user?.roles?.includes("admin") ? "Admin" : "Member"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-zinc-400 transition hover:bg-rose-950/50 hover:text-rose-200"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
