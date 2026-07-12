import { motion } from 'framer-motion'
import { AlertTriangle, Building2, CalendarClock, CircleAlert, MapPin, ShieldCheck, Wrench } from 'lucide-react'
import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { getMockAssets } from '../services/assetData'

export function PublicAssetPage() {
  const { assetCode } = useParams()
  const assets = useMemo(() => getMockAssets(), [])
  const asset = assets.find((item) => item.code.toLowerCase() === assetCode?.toLowerCase())

  if (!asset) {
    return (
      <div className="min-h-screen bg-slate-950 px-4 py-10 text-white">
        <div className="mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-white/10 p-8 text-center backdrop-blur">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Public asset view</p>
          <h1 className="mt-3 text-3xl font-semibold">Asset not found</h1>
          <p className="mt-3 text-sm text-slate-300">The requested public asset page could not be located.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_35%),linear-gradient(135deg,#020617_0%,#0f172a_50%,#111827_100%)] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="rounded-[32px] border border-white/10 bg-white/10 p-6 shadow-2xl shadow-black/20 backdrop-blur xl:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">Public Asset Record</p>
              <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{asset.name}</h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                This page exposes safe, public asset information for maintenance visibility and issue reporting.
              </p>
            </div>
            <button className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-medium text-slate-900">
              <AlertTriangle size={16} /> Report issue
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[32px] border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-black/20 backdrop-blur">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { label: 'Asset Code', value: asset.code, icon: <ShieldCheck size={16} /> },
                { label: 'Category', value: asset.category, icon: <Building2 size={16} /> },
                { label: 'Location', value: asset.location, icon: <MapPin size={16} /> },
                { label: 'Status', value: asset.status, icon: <CircleAlert size={16} /> },
                { label: 'Condition', value: asset.condition, icon: <Wrench size={16} /> },
                { label: 'Last Service', value: asset.lastService, icon: <CalendarClock size={16} /> },
                { label: 'Next Service', value: asset.nextService, icon: <CalendarClock size={16} /> },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    {item.icon}
                    {item.label}
                  </div>
                  <p className="mt-2 font-medium text-slate-100">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white p-6 text-slate-900 shadow-xl shadow-black/20">
            <p className="text-sm text-slate-500">Recent activity</p>
            <h2 className="mt-2 text-xl font-semibold">Maintenance updates</h2>
            <div className="mt-5 space-y-3">
              {[
                'Routine service completed successfully.',
                'Inspection flagged the unit for review.',
                'Health score remains stable this week.',
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
