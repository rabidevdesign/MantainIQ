import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Panel({ children, className, ...props }: PanelProps) {
  return (
    <div
      className={cn('rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900', className)}
      {...props}
    >
      {children}
    </div>
  )
}
