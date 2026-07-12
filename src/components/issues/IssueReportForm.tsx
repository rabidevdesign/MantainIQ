import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Upload } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../ui/button'
import type { AssetRecord } from '../../types/asset'

const issueSchema = z.object({
  complaint: z.string().min(3, 'Complaint is required'),
  description: z.string().min(10, 'Please provide a bit more detail'),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']),
  category: z.string().min(2, 'Category is required'),
  reporterName: z.string().min(2, 'Reporter name is required'),
  reporterEmail: z.string().email('Please enter a valid email'),
  evidence: z.string().min(3, 'Please add evidence details'),
})

type IssueFormValues = z.infer<typeof issueSchema>

interface IssueReportFormProps {
  asset: AssetRecord
  onSubmit: (data: IssueFormValues) => void
  submitting?: boolean
}

export function IssueReportForm({ asset, onSubmit, submitting = false }: IssueReportFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<IssueFormValues>({ resolver: zodResolver(issueSchema) })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900">
        Reporting issue for <span className="font-semibold">{asset.name}</span> ({asset.code})
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Complaint</span>
          <input {...register('complaint')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Vibration noise" />
          {errors.complaint ? <p className="text-sm text-rose-600">{errors.complaint.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Priority</span>
          <select {...register('priority')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Category</span>
          <input {...register('category')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Mechanical" />
          {errors.category ? <p className="text-sm text-rose-600">{errors.category.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Reporter name</span>
          <input {...register('reporterName')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Jordan Lee" />
          {errors.reporterName ? <p className="text-sm text-rose-600">{errors.reporterName.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Reporter email</span>
          <input type="email" {...register('reporterEmail')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="jordan@maintainiq.com" />
          {errors.reporterEmail ? <p className="text-sm text-rose-600">{errors.reporterEmail.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Evidence upload</span>
          <div className="flex items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500">
            <Upload size={16} />
            <input {...register('evidence')} className="w-full bg-transparent outline-none" placeholder="Photo, audio, or notes" />
          </div>
          {errors.evidence ? <p className="text-sm text-rose-600">{errors.evidence.message}</p> : null}
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        <span>Description</span>
        <textarea {...register('description')} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Describe the issue in detail" />
        {errors.description ? <p className="text-sm text-rose-600">{errors.description.message}</p> : null}
      </label>

      <Button type="submit" disabled={submitting}>
        {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {submitting ? 'Submitting issue...' : 'Submit issue'}
      </Button>
    </form>
  )
}
