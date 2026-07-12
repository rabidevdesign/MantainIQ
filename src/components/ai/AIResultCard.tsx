import { RefreshCcw, Save } from 'lucide-react'
import { useState } from 'react'
import type { AITriageResult } from '../../types/ai'
import { Button } from '../ui/button'

interface AIResultCardProps {
  result: AITriageResult
  onRetry: () => void
  onSave: (result: AITriageResult) => void
}

export function AIResultCard({ result, onRetry, onSave }: AIResultCardProps) {
  const [draft, setDraft] = useState(result)

  return (
    <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">AI result</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Suggested triage summary</h2>
        </div>
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCcw className="mr-2 h-4 w-4" /> Retry
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-700">
          <span>Title</span>
          <input value={draft.title} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span>Category</span>
          <input value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span>Priority</span>
          <select value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value as AITriageResult['priority'] }))} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span>Possible causes</span>
          <textarea value={draft.possibleCauses.join('\n')} onChange={(event) => setDraft((current) => ({ ...current, possibleCauses: event.target.value.split('\n').filter(Boolean) }))} rows={3} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span>Initial diagnostic checks</span>
          <textarea value={draft.initialDiagnosticChecks.join('\n')} onChange={(event) => setDraft((current) => ({ ...current, initialDiagnosticChecks: event.target.value.split('\n').filter(Boolean) }))} rows={3} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          <span>Recurring warning</span>
          <textarea value={draft.recurringWarning ?? ''} onChange={(event) => setDraft((current) => ({ ...current, recurringWarning: event.target.value || null }))} rows={2} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={() => onSave(draft)}>
          <Save className="mr-2 h-4 w-4" /> Save triage
        </Button>
      </div>
    </div>
  )
}
