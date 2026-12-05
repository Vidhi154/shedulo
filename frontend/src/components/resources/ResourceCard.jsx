
import { MapPin, Users, Pencil, Trash2, Power } from "lucide-react";

export default function ResourceCard({
  resource,
  isAdmin,
  onEdit,
  onDelete,
  onToggleActive,
  isToggling,
}) {
  const isActive = resource.isActive !== false;

  return (
    <article className={`rounded-2xl border bg-zinc-900 p-5 transition hover:border-rose-900/70 ${
      isActive ? "border-zinc-800" : "border-zinc-700 opacity-80"
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {resource.name}
          </h2>
          <p className="mt-1 text-xs text-rose-300">
            {resource.category}
          </p>
        </div>

        <span className={`rounded-lg px-2 py-1 text-xs ${
          isActive
            ? "bg-emerald-950 text-emerald-300"
            : "bg-zinc-800 text-zinc-400"
        }`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-zinc-400">
        {resource.description}
      </p>

      <div className="mt-5 space-y-3 text-sm text-zinc-300">
        <p className="flex items-center gap-2">
          <MapPin size={16} className="text-rose-300" />
          {resource.location}
        </p>

        <p className="flex items-center gap-2">
          <Users size={16} className="text-rose-300" />
          Capacity: {resource.capacity}
        </p>
      </div>

      {resource.amenities?.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {resource.amenities.map((item) => (
            <span
              key={item}
              className="rounded-lg bg-zinc-800 px-2 py-1 text-xs text-zinc-300"
            >
              {item}
            </span>
          ))}
        </div>
      )}

      {isAdmin && (
        <div className="mt-6 flex flex-wrap gap-2 border-t border-zinc-800 pt-4">
          <button
            type="button"
            onClick={() => onEdit(resource)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-800 px-3 py-2 text-sm text-white hover:bg-zinc-700"
          >
            <Pencil size={15} /> Edit
          </button>

          {onToggleActive && (
            <button
              type="button"
              onClick={() => onToggleActive(resource)}
              disabled={isToggling}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50 ${
                isActive
                  ? "bg-amber-950/60 text-amber-200 hover:bg-amber-950"
                  : "bg-emerald-950/60 text-emerald-200 hover:bg-emerald-950"
              }`}
            >
              <Power size={15} />
              {isToggling
                ? "Updating..."
                : isActive ? "Deactivate" : "Activate"}
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(resource)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-950/50 px-3 py-2 text-sm text-rose-300 hover:bg-rose-950"
            >
              <Trash2 size={15} /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
