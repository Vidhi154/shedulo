import { useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import SidebarToggle from "./SidebarToggle";

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    window.matchMedia("(min-width: 768px)").matches
  );
  const { pathname } = useLocation();
  const isCalendar = pathname === "/calendar";
  const toggleSidebar = () => setIsSidebarOpen((isOpen) => !isOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <Sidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />

      <div className="flex h-screen min-w-0 flex-1 flex-col">
        {isCalendar ? (
          !isSidebarOpen && (
            <div className="flex h-16 shrink-0 items-center border-b border-zinc-800 bg-zinc-900/95 px-5 sm:px-8">
              <SidebarToggle
                isOpen={isSidebarOpen}
                onToggle={toggleSidebar}
              />
            </div>
          )
        ) : (
          <Navbar
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={toggleSidebar}
          />
        )}
        <main className="relative z-0 min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}