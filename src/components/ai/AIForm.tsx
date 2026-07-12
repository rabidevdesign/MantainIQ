import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Sparkles } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../ui/button'

const aiSchema = z.object({
  assetContext: z.string().min(3, 'Asset context is required'),
  assetType: z.string().min(3, 'Asset type is required'),
  condition: z.string().min(3, 'Condition is required'),
  location: z.string().min(3, 'Location is required'),
  history: z.string().min(3, 'History is required'),
  complaint: z.string().min(5, 'Please enter a complaint to triage'),
})

type AIFormValues = z.infer<typeof aiSchema>

interface AIFormProps {
  onSubmit: (values: AIFormValues) => void
  loading: boolean
}

export function AIForm({ onSubmit, loading }: AIFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<AIFormValues>({ resolver: zodResolver(aiSchema) })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Asset context</span>
          <textarea {...register('assetContext')} rows={3} placeholder="Describe the operating context" aria-invalid={Boolean(errors.assetContext)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
          {errors.assetContext ? <p className="text-sm text-rose-600">{errors.assetContext.message}</p> : null}
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Asset type</span>
          <input {...register('assetType')} placeholder="e.g. HVAC unit" aria-invalid={Boolean(errors.assetType)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
          {errors.assetType ? <p className="text-sm text-rose-600">{errors.assetType.message}</p> : null}
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Condition</span>
          <input {...register('condition')} placeholder="Current condition" aria-invalid={Boolean(errors.condition)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
          {errors.condition ? <p className="text-sm text-rose-600">{errors.condition.message}</p> : null}
        </label>
        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Location</span>
          <input {...register('location')} placeholder="Where the asset is located" aria-invalid={Boolean(errors.location)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
          {errors.location ? <p className="text-sm text-rose-600">{errors.location.message}</p> : null}
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        <span>History</span>
        <textarea {...register('history')} rows={3} placeholder="Recent maintenance and past issues" aria-invalid={Boolean(errors.history)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
        {errors.history ? <p className="text-sm text-rose-600">{errors.history.message}</p> : null}
      </label>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        <span>Complaint</span>
        <textarea {...register('complaint')} rows={4} placeholder="Describe the issue you want triaged" aria-invalid={Boolean(errors.complaint)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
        {errors.complaint ? <p className="text-sm text-rose-600">{errors.complaint.message}</p> : null}
      </label>

      <Button type="submit" disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        {loading ? 'Analyzing issue...' : 'Run AI triage'}
      </Button>
    </form>
  )
}
