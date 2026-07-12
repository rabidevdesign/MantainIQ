import { motion } from 'framer-motion'
import { AlertTriangle, Package2, ShieldCheck, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ActivityFeed } from '../components/dashboard/widgets/ActivityFeed'
import { HealthChart } from '../components/dashboard/widgets/HealthChart'
import { ServiceTimeline } from '../components/dashboard/widgets/ServiceTimeline'
import { StatCard } from '../components/dashboard/widgets/StatCard'
import { TopNavbar } from '../components/layout/TopNavbar'
import { getDashboardData } from '../services/mockData'
import type { Asset, DashboardMetric, MaintenanceEvent } from '../types'

export function DashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetric[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [maintenance, setMaintenance] = useState<MaintenanceEvent[]>([])

  useEffect(() => {
    getDashboardData().then((data) => {
      setMetrics(data.metrics)
      setAssets(data.assets)
      setMaintenance(data.maintenance)
    })
  }, [])

  const statCards = [
    { title: 'Total assets', value: assets.length.toString(), detail: 'Across 4 locations', trend: 'up' as const, icon: <Package2 size={18} />, tone: 'default' as const },
    { title: 'Open issues', value: '19', detail: 'Needs attention this week', trend: 'down' as const, icon: <AlertTriangle size={18} />, tone: 'danger' as const },
    { title: 'Critical issues', value: '3', detail: 'Escalated for urgent review', trend: 'up' as const, icon: <ShieldCheck size={18} />, tone: 'danger' as const },
    { title: 'Resolved today', value: '12', detail: 'Maintenance completed', trend: 'up' as const, icon: <Wrench size={18} />, tone: 'success' as const },
  ]

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <TopNavbar />

      <div className="rounded-[32px] border border-slate-200 bg-gradient-to-br from-cyan-600 via-slate-900 to-slate-800 p-6 text-white shadow-xl dark:border-slate-700 sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-cyan-100">Operations Command Center</p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">A clear view of your maintenance health.</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-200 sm:text-base">
              Track assets, monitor issues, and stay ahead of service needs with a clean, real-time overview.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-sm text-cyan-100">Next check-in</p>
            <p className="mt-1 font-semibold">Generator Pack 3 • 12:30 PM</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <HealthChart />
        <ServiceTimeline />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <ActivityFeed items={maintenance} />
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">Maintenance summary</p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">Service coverage</h3>
          <div className="mt-5 space-y-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-2xl border border-slate-100 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-900 dark:text-slate-100">{metric.label}</p>
                  <span className="text-sm font-semibold text-cyan-700">{metric.value}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{metric.change}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
