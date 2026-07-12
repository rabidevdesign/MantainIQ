import { Activity, ArrowRight, Clock3 } from 'lucide-react'
import type { MaintenanceEvent } from '../../../types'

interface ActivityFeedProps {
  items: MaintenanceEvent[]
}

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Recent activity</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Latest maintenance updates</h3>
        </div>
        <button className="inline-flex items-center gap-2 text-sm font-medium text-cyan-700">
          View all <ArrowRight size={14} />
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-start gap-3 rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
            <div className="rounded-2xl bg-slate-100 p-2 dark:bg-slate-800">
              <Activity size={16} className="text-cyan-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-slate-900 dark:text-slate-100">{item.summary}</p>
                <span className="text-xs text-slate-500">{item.severity}</span>
              </div>
              <div className="mt-1 flex items-center gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock3 size={13} /> {item.date}
                </span>
                <span>{item.technician}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
