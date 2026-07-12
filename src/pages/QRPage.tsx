import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { QRCodeCard } from '../components/qr/QRCodeCard'
import { getMockAssets } from '../services/assetData'

export function QRPage() {
  const [search, setSearch] = useState('')
  const assets = useMemo(() => getMockAssets(), [])
  const filteredAssets = assets.filter((asset) => [asset.name, asset.code, asset.location].join(' ').toLowerCase().includes(search.toLowerCase()))

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">QR management</p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Asset QR labels</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Preview, download, copy, and print QR-enabled labels for your assets.</p>
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search asset or code" className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none sm:w-80" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {filteredAssets.map((asset) => (
          <QRCodeCard key={asset.id} asset={asset} />
        ))}
      </div>
    </motion.div>
  )
}
