import { Clock3 } from 'lucide-react'
import type { IssueReport } from '../../types/issue'

interface IssueTimelineProps {
  issues: IssueReport[]
}

export function IssueTimeline({ issues }: IssueTimelineProps) {
  return (
    <div className="space-y-4">
      {issues.map((issue) => (
        <div key={issue.id} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{issue.issueNumber}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{issue.complaint}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">{issue.status}</span>
          </div>

          <div className="mt-4 space-y-3 border-l border-slate-200 pl-4 dark:border-slate-800">
            {issue.timeline.map((entry) => (
              <div key={entry.id} className="relative">
                <div className="absolute -left-[1.27rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-400 dark:border-slate-900" />
                <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-950">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <Clock3 className="h-4 w-4" /> {entry.status}
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{entry.note}</p>
                  <p className="mt-2 text-xs text-slate-400">{entry.changedBy} • {new Date(entry.timestamp).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
