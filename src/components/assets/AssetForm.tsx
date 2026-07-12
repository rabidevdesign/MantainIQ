import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../ui/button'
import type { AssetRecord } from '../../types/asset'

const assetSchema = z.object({
  name: z.string().min(2, 'Asset name is required'),
  code: z.string().min(2, 'Asset code is required'),
  category: z.string().min(2, 'Category is required'),
  location: z.string().min(2, 'Location is required'),
  assignedTechnician: z.string().min(2, 'Assigned technician is required'),
  status: z.enum(['Healthy', 'Needs Attention', 'Critical']),
  condition: z.enum(['Excellent', 'Good', 'Fair', 'Poor']),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  installationDate: z.string().min(1, 'Installation date is required'),
  lastService: z.string().min(1, 'Last service date is required'),
  nextService: z.string().min(1, 'Next service date is required'),
  description: z.string().min(8, 'Description should be at least 8 characters'),
})

type AssetFormValues = z.infer<typeof assetSchema>

interface AssetFormProps {
  initialData?: AssetRecord
  onSubmit: (data: AssetFormValues) => void
  onCancel: () => void
  submitting?: boolean
  duplicateError?: string
}

export function AssetForm({ initialData, onSubmit, onCancel, submitting = false, duplicateError }: AssetFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<AssetFormValues>({
    resolver: zodResolver(assetSchema),
    defaultValues: initialData ? { ...initialData } : undefined,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {duplicateError ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{duplicateError}</div> : null}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Asset name</span>
          <input {...register('name')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
          {errors.name ? <p className="text-sm text-rose-600">{errors.name.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Asset code</span>
          <input {...register('code')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
          {errors.code ? <p className="text-sm text-rose-600">{errors.code.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Category</span>
          <input {...register('category')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
          {errors.category ? <p className="text-sm text-rose-600">{errors.category.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Location</span>
          <input {...register('location')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
          {errors.location ? <p className="text-sm text-rose-600">{errors.location.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Assigned technician</span>
          <input {...register('assignedTechnician')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
          {errors.assignedTechnician ? <p className="text-sm text-rose-600">{errors.assignedTechnician.message}</p> : null}
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Status</span>
          <select {...register('status')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="Healthy">Healthy</option>
            <option value="Needs Attention">Needs Attention</option>
            <option value="Critical">Critical</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Condition</span>
          <select {...register('condition')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="Excellent">Excellent</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
            <option value="Poor">Poor</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Purchase date</span>
          <input type="date" {...register('purchaseDate')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Installation date</span>
          <input type="date" {...register('installationDate')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Last service</span>
          <input type="date" {...register('lastService')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
        <label className="space-y-2 text-sm font-medium text-slate-700">
          <span>Next service</span>
          <input type="date" {...register('nextService')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </label>
      </div>

      <label className="block space-y-2 text-sm font-medium text-slate-700">
        <span>Description</span>
        <textarea {...register('description')} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3" />
        {errors.description ? <p className="text-sm text-rose-600">{errors.description.message}</p> : null}
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {submitting ? 'Saving...' : initialData ? 'Save changes' : 'Add asset'}
        </Button>
      </div>
    </form>
  )
}
