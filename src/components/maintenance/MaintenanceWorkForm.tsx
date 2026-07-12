import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, ClipboardList, DollarSign, Wrench } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '../ui/button'
import type { IssueMaintenanceData, IssueReport } from '../../types/issue'

const maintenanceSchema = z
  .object({
    technicianName: z.string().min(2, 'Technician name is required'),
    notes: z.string().trim().min(1, 'Notes are required before resolution'),
    parts: z.string().min(1, 'Add at least one part used'),
    cost: z.number().min(0, 'Cost cannot be negative'),
    images: z.string().trim().min(1, 'Add at least one image reference'),
    completionDate: z.string().min(1, 'Completion date is required'),
    nextServiceDate: z.string().min(1, 'Next service date is required'),
  })
  .superRefine((values, context) => {
    if (values.completionDate && values.nextServiceDate) {
      const completionDate = new Date(values.completionDate)
      const nextServiceDate = new Date(values.nextServiceDate)
      if (nextServiceDate < completionDate) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Next service cannot be before completion date',
          path: ['nextServiceDate'],
        })
      }
    }
  })

type MaintenanceFormValues = z.infer<typeof maintenanceSchema>

interface MaintenanceWorkFormProps {
  issue: IssueReport
  onStartInspection: (issueId: string) => void
  onSaveMaintenance: (issueId: string, values: IssueMaintenanceData) => void
  onResolveIssue: (issueId: string, values: IssueMaintenanceData) => void
}

export function MaintenanceWorkForm({ issue, onStartInspection, onSaveMaintenance, onResolveIssue }: MaintenanceWorkFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      technicianName: issue.maintenance?.technicianName ?? 'Alex Rivera',
      notes: issue.maintenance?.notes ?? '',
      parts: issue.maintenance?.parts.join(', ') ?? '',
      cost: issue.maintenance?.cost ?? 0,
      images: issue.maintenance?.images.join(', ') ?? '',
      completionDate: issue.maintenance?.completionDate ?? '',
      nextServiceDate: issue.maintenance?.nextServiceDate ?? '',
    },
  })

  useEffect(() => {
    reset({
      technicianName: issue.maintenance?.technicianName ?? 'Alex Rivera',
      notes: issue.maintenance?.notes ?? '',
      parts: issue.maintenance?.parts.join(', ') ?? '',
      cost: issue.maintenance?.cost ?? 0,
      images: issue.maintenance?.images.join(', ') ?? '',
      completionDate: issue.maintenance?.completionDate ?? '',
      nextServiceDate: issue.maintenance?.nextServiceDate ?? '',
    })
  }, [issue, reset])

  const buildMaintenanceData = (values: MaintenanceFormValues): IssueMaintenanceData => ({
    technicianName: values.technicianName,
    notes: values.notes,
    parts: values.parts.split(',').map((part) => part.trim()).filter(Boolean),
    cost: values.cost,
    images: values.images.split(',').map((image) => image.trim()).filter(Boolean),
    completionDate: values.completionDate,
    nextServiceDate: values.nextServiceDate,
  })

  const handleSave = (values: MaintenanceFormValues) => {
    onSaveMaintenance(issue.id, buildMaintenanceData(values))
  }

  const handleResolve = (values: MaintenanceFormValues) => {
    onResolveIssue(issue.id, buildMaintenanceData(values))
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleSave)}>
      <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/70">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Maintenance work</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">{issue.issueNumber}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{issue.complaint}</p>
          </div>
          <div className="rounded-2xl bg-emerald-100 px-3 py-2 text-sm font-semibold text-emerald-700">{issue.status}</div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Technician</span>
            <input {...register('technicianName')} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none" />
            {errors.technicianName ? <p className="mt-1 text-sm text-rose-600">{errors.technicianName.message}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Completion date</span>
            <input type="date" {...register('completionDate')} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none" />
            {errors.completionDate ? <p className="mt-1 text-sm text-rose-600">{errors.completionDate.message}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Next service date</span>
            <input type="date" {...register('nextServiceDate')} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none" />
            {errors.nextServiceDate ? <p className="mt-1 text-sm text-rose-600">{errors.nextServiceDate.message}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Cost</span>
            <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <DollarSign className="h-4 w-4 text-slate-400" />
              <input type="number" min="0" step="0.01" {...register('cost')} className="w-full bg-transparent outline-none" />
            </div>
            {errors.cost ? <p className="mt-1 text-sm text-rose-600">{errors.cost.message}</p> : null}
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Notes</span>
            <textarea rows={4} {...register('notes')} className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
            {errors.notes ? <p className="mt-1 text-sm text-rose-600">{errors.notes.message}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Parts</span>
            <textarea rows={3} {...register('parts')} placeholder="Example: Filter, condenser fan belt" className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
            {errors.parts ? <p className="mt-1 text-sm text-rose-600">{errors.parts.message}</p> : null}
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Images</span>
            <textarea rows={3} {...register('images')} placeholder="Paste image URLs or references separated by commas" className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none" />
            {errors.images ? <p className="mt-1 text-sm text-rose-600">{errors.images.message}</p> : null}
          </label>
        </div>

        <div className="space-y-4 rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
            <p className="font-semibold">Validation rules</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Resolution requires notes.</li>
              <li>Cost cannot be negative.</li>
              <li>Next service date cannot be earlier than completion date.</li>
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => onStartInspection(issue.id)}>
              <Wrench className="mr-2 h-4 w-4" /> Start inspection
            </Button>
            <Button type="submit" variant="outline">
              <ClipboardList className="mr-2 h-4 w-4" /> Save maintenance details
            </Button>
            <Button type="button" onClick={handleSubmit(handleResolve)}>
              <Camera className="mr-2 h-4 w-4" /> Resolve issue
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
