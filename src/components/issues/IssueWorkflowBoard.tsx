import { AlertTriangle, ArrowRight, Clock3, ShieldAlert } from 'lucide-react'
import type { IssueReport, IssueStatus } from '../../types/issue'
import { issueStatuses } from '../../services/issueData'

interface IssueWorkflowBoardProps {
  issues: IssueReport[]
  onStatusChange: (issueId: string, status: IssueStatus, note: string, changedBy: string) => void
}

function getStatusTone(status: IssueStatus) {
  if (status === 'Waiting Parts') return 'bg-amber-50 text-amber-700 border-amber-200'
  if (status === 'Resolved' || status === 'Closed') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (status === 'Reopened') return 'bg-rose-50 text-rose-700 border-rose-200'
  return 'bg-slate-50 text-slate-700 border-slate-200'
}

export function IssueWorkflowBoard({ issues, onStatusChange }: IssueWorkflowBoardProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {issueStatuses.map((status) => {
        const columnIssues = issues.filter((issue) => issue.status === status)
        return (
          <div key={status} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{status}</h3>
              <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">{columnIssues.length}</span>
            </div>

            <div className="mt-4 space-y-3">
              {columnIssues.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">No issues in this state.</div>
              ) : null}

              {columnIssues.map((issue) => (
                <div key={issue.id} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{issue.issueNumber}</span>
                    {issue.priority === 'Critical' ? <AlertTriangle className="h-4 w-4 text-rose-500" /> : <ShieldAlert className="h-4 w-4 text-amber-500" />}
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{issue.complaint}</p>
                  <p className="mt-1 text-xs text-slate-500">{issue.assetCode} • {issue.assignee}</p>
                  <div className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusTone(issue.status)}`}>
                    {issue.priority}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{new Date(issue.updatedAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => onStatusChange(issue.id, issue.status === 'Resolved' ? 'Closed' : 'Assigned', 'Advanced from board view.', 'Ops Team')}
                      className="flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-white dark:bg-slate-100 dark:text-slate-900"
                    >
                      Move <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
