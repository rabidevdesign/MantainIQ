import { CalendarDays } from 'lucide-react'

const services = [
  { title: 'HVAC inspection', time: '08:00', status: 'Scheduled' },
  { title: 'Safety audit', time: '11:30', status: 'Pending' },
  { title: 'Generator check', time: '15:00', status: 'In progress' },
]

export function ServiceTimeline() {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Upcoming services</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Today’s service queue</h3>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {services.map((service) => (
          <div key={service.title} className="flex items-center justify-between rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-cyan-100 p-2 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">
                <CalendarDays size={16} />
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">{service.title}</p>
                <p className="text-sm text-slate-500">{service.time}</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {service.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
