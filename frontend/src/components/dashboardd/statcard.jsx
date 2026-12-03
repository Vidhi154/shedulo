export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
          <Icon size={20} />
        </div>

      </div>

      <h2 className="text-3xl font-bold text-slate-900 mt-4">
        {value}
      </h2>

      <p className="text-xs text-slate-400 mt-2">
        {description}
      </p>

    </div>
  );
}