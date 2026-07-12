import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AIForm } from '../components/ai/AIForm'
import { AIResultCard } from '../components/ai/AIResultCard'
import type { AITriageResult } from '../types/ai'

export function AITriagePage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [result, setResult] = useState<AITriageResult | null>(null)
  const [saved, setSaved] = useState(false)

  const handleAnalyze = async (values: { assetContext: string; assetType: string; condition: string; location: string; history: string; complaint: string }) => {
    setSaved(false)
    setStatus('loading')

    try {
      const response = await fetch('/api/v1/ai/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      const payload = await response.json() as { success?: boolean; data?: AITriageResult; message?: string }
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message ?? 'Unable to triage issue')
      }

      setResult(payload.data)
      setStatus('success')
    } catch {
      setResult(null)
      setStatus('error')
    }
  }

  const handleRetry = () => {
    setStatus('idle')
    setResult(null)
    setSaved(false)
  }

  const handleSave = (triage: AITriageResult) => {
    setResult(triage)
    setSaved(true)
  }

  const helperText = useMemo(() => {
    if (status === 'loading') return 'Analyzing the issue with Gemini on the server side...'
    if (status === 'error') return 'The triage request could not be completed. Please retry or refine the complaint.'
    if (status === 'success') return 'Review and edit the suggested triage before saving it.'
    return 'Describe the issue and let the system suggest an initial triage.'
  }, [status])

  return (
    <div className="space-y-6">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-amber-100 p-3 text-amber-700">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">AI issue triage</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">Turn a complaint into a structured triage</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">{helperText}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <AIForm onSubmit={handleAnalyze} loading={status === 'loading'} />
        </div>

        <div>
          {status === 'error' ? (
            <div className="rounded-4xl border border-rose-200 bg-rose-50 p-6 text-rose-700 shadow-sm">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="h-5 w-5" /> Unable to triage issue
              </div>
              <p className="mt-3 text-sm">Try again with a complaint that mentions the equipment or symptom.</p>
            </div>
          ) : null}

          {status === 'success' && result ? (
            <AIResultCard result={result} onRetry={handleRetry} onSave={handleSave} />
          ) : null}

          {saved ? (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" /> Triage saved locally for preview.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
