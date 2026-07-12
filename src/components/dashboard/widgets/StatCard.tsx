import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../../utils/cn'

interface StatCardProps {
  title: string
  value: string
  detail: string
  trend: 'up' | 'down'
  icon: ReactNode
  tone?: 'default' | 'danger' | 'success'
}

export function StatCard({ title, value, detail, trend, icon, tone = 'default' }: StatCardProps) {
  const toneClasses = {
    default: 'bg-slate-900 text-white dark:bg-slate-800',
    danger: 'bg-rose-500 text-white',
    success: 'bg-emerald-500 text-white',
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
        <div className={cn('rounded-2xl p-3', toneClasses[tone])}>{icon}</div>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">{detail}</span>
        <span className={cn('flex items-center gap-1 font-medium', trend === 'up' ? 'text-emerald-600' : 'text-rose-600')}>
          {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend === 'up' ? 'Up' : 'Down'}
        </span>
      </div>
    </div>
  )
}
