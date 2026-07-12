import { ArrowRightLeft, ClipboardList, Clock3, Hammer, Sparkles, Wrench } from 'lucide-react'
import type { AssetHistoryEvent, AssetHistoryEventType } from '../../types/asset'

interface AssetHistoryTimelineProps {
  history: AssetHistoryEvent[]
}

function getEventTone(type: AssetHistoryEventType) {
  switch (type) {
    case 'Asset Created':
      return 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
    case 'Issue Reported':
    case 'Inspection Started':
      return 'bg-amber-100 text-amber-700'
    case 'Maintenance Started':
    case 'Maintenance Completed':
      return 'bg-emerald-100 text-emerald-700'
    case 'Reopened':
      return 'bg-rose-100 text-rose-700'
    default:
      return 'bg-sky-100 text-sky-700'
  }
}

function getEventIcon(type: AssetHistoryEventType) {
  switch (type) {
    case 'Asset Created':
      return <Sparkles className="h-4 w-4" />
    case 'Issue Reported':
    case 'Issue Closed':
      return <ClipboardList className="h-4 w-4" />
    case 'Maintenance Started':
    case 'Maintenance Completed':
      return <Hammer className="h-4 w-4" />
    case 'Reopened':
      return <ArrowRightLeft className="h-4 w-4" />
    default:
      return <Wrench className="h-4 w-4" />
  }
}

export function AssetHistoryTimeline({ history }: AssetHistoryTimelineProps) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2">
        <Clock3 className="h-5 w-5 text-slate-500" />
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Asset history timeline</h3>
      </div>

      <div className="mt-6 space-y-4 border-l border-slate-200 pl-4 dark:border-slate-800">
        {history.map((event) => (
          <div key={event.id} className="relative rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="absolute -left-[1.4rem] top-5 h-3.5 w-3.5 rounded-full border-4 border-white bg-slate-400 dark:border-slate-900" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold ${getEventTone(event.type)}`}>
                  {getEventIcon(event.type)}
                  {event.type}
                </div>
                <h4 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{event.title}</h4>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{event.description}</p>
              </div>
              <div className="text-right text-xs text-slate-500">
                <p>{new Date(event.timestamp).toLocaleDateString()}</p>
                <p className="mt-1 font-medium text-slate-700 dark:text-slate-300">{event.actor}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
