const bars = [72, 88, 64, 92, 81, 96]

export function HealthChart() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Maintenance summary</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Health trend</h3>
        </div>
      </div>

      <div className="mt-6 flex h-48 items-end gap-3">
        {bars.map((bar, index) => (
          <div key={index} className="flex flex-1 flex-col items-center gap-2">
            <div className="w-full rounded-t-2xl bg-gradient-to-t from-cyan-600 to-emerald-400" style={{ height: `${bar}%` }} />
            <span className="text-xs text-slate-500">W{index + 1}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
