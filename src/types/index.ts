export type AssetStatus = 'Healthy' | 'Needs Attention' | 'Critical'

export interface Asset {
  id: string
  name: string
  category: string
  location: string
  qrCode: string
  lastMaintained: string
  status: AssetStatus
  uptime: number
  healthScore: number
}

export interface MaintenanceEvent {
  id: string
  assetId: string
  summary: string
  technician: string
  date: string
  severity: 'Low' | 'Medium' | 'High'
  completed: boolean
}

export interface DashboardMetric {
  label: string
  value: string
  change: string
  trend: 'up' | 'down'
}
