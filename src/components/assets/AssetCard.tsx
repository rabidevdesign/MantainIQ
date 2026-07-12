import { ArrowRight, BadgeCheck, Wrench } from 'lucide-react'
import type { AssetRecord } from '../../types/asset'
import { cn } from '../../utils/cn'

interface AssetCardProps {
  asset: AssetRecord
  onView: (asset: AssetRecord) => void
}

export function AssetCard({ asset, onView }: AssetCardProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{asset.category}</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{asset.name}</h3>
        </div>
        <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', asset.status === 'Critical' ? 'bg-rose-500/10 text-rose-600' : asset.status === 'Needs Attention' ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600')}>
          {asset.status}
        </span>
      </div>

      <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <p className="flex items-center gap-2"><BadgeCheck size={14} /> Code: {asset.code}</p>
        <p className="flex items-center gap-2"><Wrench size={14} /> Next service: {asset.nextService}</p>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm text-slate-500">{asset.location}</span>
        <button onClick={() => onView(asset)} className="inline-flex items-center gap-2 text-sm font-medium text-cyan-700">
          View <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
