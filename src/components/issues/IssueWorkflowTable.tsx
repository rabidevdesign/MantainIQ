import { AlertTriangle, Clock3 } from 'lucide-react'
import type { IssueReport, IssueStatus } from '../../types/issue'
import { allowedTransitions } from '../../services/issueData'

interface IssueWorkflowTableProps {
  issues: IssueReport[]
  onStatusChange: (issueId: string, status: IssueStatus, note: string, changedBy: string) => void
}

function statusTone(status: IssueStatus) {
  if (status === 'Waiting Parts') return 'bg-amber-100 text-amber-700'
  if (status === 'Resolved' || status === 'Closed') return 'bg-emerald-100 text-emerald-700'
  if (status === 'Reopened') return 'bg-rose-100 text-rose-700'
  return 'bg-slate-100 text-slate-700'
}

export function IssueWorkflowTable({ issues, onStatusChange }: IssueWorkflowTableProps) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/70">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Issue</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Asset</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Priority</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Assignee</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {issues.map((issue) => (
            <tr key={issue.id} className="bg-white/70 dark:bg-slate-900/40">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {issue.priority === 'Critical' ? <AlertTriangle className="h-4 w-4 text-rose-500" /> : <Clock3 className="h-4 w-4 text-slate-400" />}
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{issue.issueNumber}</p>
                    <p className="text-xs text-slate-500">{issue.complaint}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{issue.assetCode}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${issue.priority === 'Critical' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                  {issue.priority}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone(issue.status)}`}>{issue.status}</span>
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{issue.assignee}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap gap-2">
                  {allowedTransitions[issue.status].map((nextStatus) => (
                    <button key={nextStatus} onClick={() => onStatusChange(issue.id, nextStatus, `Updated to ${nextStatus}.`, 'Ops Team')} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300">
                      {nextStatus}
                    </button>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
