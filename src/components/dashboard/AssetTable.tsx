import { Activity, MapPin, ShieldCheck } from 'lucide-react'
import { statusClasses } from '../../constants'
import type { Asset } from '../../types'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

interface AssetTableProps {
  assets: Asset[]
}

export function AssetTable({ assets }: AssetTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Asset health snapshot</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/60">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Asset</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Location</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950/40">
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-slate-100 p-2 dark:bg-slate-800">
                        <ShieldCheck size={16} className="text-slate-700 dark:text-slate-300" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-100">{asset.name}</p>
                        <p className="text-xs text-slate-500">{asset.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <MapPin size={14} />
                      {asset.location}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[asset.status]}`}>
                      {asset.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Activity size={14} />
                      {asset.healthScore}%
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
