import { motion } from 'framer-motion'
import { ShieldCheck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle: string
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_35%),linear-gradient(135deg,#020617_0%,#0f172a_45%,#111827_100%)] px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/70 shadow-2xl shadow-black/50 backdrop-blur-xl lg:flex-row">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-1 flex-col justify-between bg-slate-900/70 p-8 sm:p-10 lg:p-12"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-sm text-cyan-200">
              <Sparkles size={16} />
              AI-assisted operations
            </div>
            <h1 className="mt-6 text-3xl font-semibold sm:text-4xl">MaintainIQ access portal</h1>
            <p className="mt-3 max-w-md text-sm text-slate-300 sm:text-base">
              Securely manage maintenance operations, asset histories, and technician workflows from one modern workspace.
            </p>
          </div>

          <div className="mt-10 space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-400/15 p-2 text-emerald-300">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="font-medium">Protected by role-aware access</p>
                <p className="text-sm text-slate-400">Admin and technician accounts stay separated by intent and permissions.</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex w-full max-w-xl flex-col justify-center bg-white p-6 text-slate-900 sm:p-8 lg:p-10"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  )
}
