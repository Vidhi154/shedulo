
import { MapPin, Users, Pencil, Trash2 } from "lucide-react";

export default function ResourceCard({
  resource,
  isAdmin,
  onEdit,
  onDelete,
}) {
  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-rose-900/70">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            {resource.name}
          </h2>
          <p className="mt-1 text-xs text-rose-300">
            {resource.category}
          </p>
        </div>

        <span className="rounded-lg bg-emerald-950 px-2 py-1 text-xs text-emerald-300">
          Active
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
        <div className="mt-6 flex gap-3 border-t border-zinc-800 pt-4">
          <button
            type="button"
            onClick={() => onEdit(resource)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-800 py-2 text-sm text-white hover:bg-zinc-700"
          >
            <Pencil size={15} /> Edit
          </button>

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(resource)}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-rose-950/50 py-2 text-sm text-rose-300 hover:bg-rose-950"
            >
              <Trash2 size={15} /> Delete
            </button>
          )}
        </div>
      )}
    </article>
  );
}
