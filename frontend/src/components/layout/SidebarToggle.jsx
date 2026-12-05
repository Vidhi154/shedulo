import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

export default function SidebarToggle({ isOpen, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isOpen ? "Hide sidebar" : "Show sidebar"}
      aria-expanded={isOpen}
      className="shrink-0 rounded-xl p-2.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-rose-200 focus:outline-none focus:ring-2 focus:ring-rose-800"
    >
      {isOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
    </button>
  );
}
