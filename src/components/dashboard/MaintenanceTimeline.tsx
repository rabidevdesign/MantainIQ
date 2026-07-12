import { Clock3, CheckCircle2, AlertTriangle } from 'lucide-react'
import type { MaintenanceEvent } from '../../types'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

interface MaintenanceTimelineProps {
  events: MaintenanceEvent[]
}

export function MaintenanceTimeline({ events }: MaintenanceTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Maintenance activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="rounded-full bg-slate-100 p-2 dark:bg-slate-800">
                {event.completed ? <CheckCircle2 size={16} className="text-emerald-500" /> : <AlertTriangle size={16} className="text-amber-500" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-slate-900 dark:text-slate-100">{event.summary}</p>
                  <span className="text-xs text-slate-500">{event.severity}</span>
                </div>
                <div className="mt-1 flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock3 size={13} /> {event.date}
                  </span>
                  <span>{event.technician}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
