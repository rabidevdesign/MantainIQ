import type { Asset, DashboardMetric, MaintenanceEvent } from '../types'

export const mockMetrics: DashboardMetric[] = [
  { label: 'Active assets', value: '248', change: '+12%', trend: 'up' },
  { label: 'Open tickets', value: '19', change: '-4%', trend: 'down' },
  { label: 'Uptime', value: '99.2%', change: '+0.4%', trend: 'up' },
  { label: 'QR scans today', value: '1,284', change: '+18%', trend: 'up' },
]

export const mockAssets: Asset[] = [
  {
    id: 'AS-101',
    name: 'HVAC Unit A-12',
    category: 'HVAC',
    location: 'North Wing',
    qrCode: 'QR-101',
    lastMaintained: '2 days ago',
    status: 'Healthy',
    uptime: 99.6,
    healthScore: 94,
  },
  {
    id: 'AS-205',
    name: 'Generator Pack 3',
    category: 'Power',
    location: 'Basement',
    qrCode: 'QR-205',
    lastMaintained: '5 days ago',
    status: 'Needs Attention',
    uptime: 96.1,
    healthScore: 82,
  },
  {
    id: 'AS-312',
    name: 'Elevator Controller',
    category: 'Safety',
    location: 'East Tower',
    qrCode: 'QR-312',
    lastMaintained: '1 day ago',
    status: 'Critical',
    uptime: 91.8,
    healthScore: 71,
  },
]

export const mockMaintenanceEvents: MaintenanceEvent[] = [
  {
    id: 'MT-01',
    assetId: 'AS-101',
    summary: 'Filter replacement completed',
    technician: 'Mina Chen',
    date: 'Today • 09:30',
    severity: 'Low',
    completed: true,
  },
  {
    id: 'MT-02',
    assetId: 'AS-205',
    summary: 'Voltage variance inspection pending',
    technician: 'Leo Ortiz',
    date: 'Today • 13:10',
    severity: 'High',
    completed: false,
  },
  {
    id: 'MT-03',
    assetId: 'AS-312',
    summary: 'Emergency diagnostics initiated',
    technician: 'Dara Singh',
    date: 'Yesterday',
    severity: 'High',
    completed: false,
  },
]

export async function getDashboardData() {
  return {
    metrics: mockMetrics,
    assets: mockAssets,
    maintenance: mockMaintenanceEvents,
  }
}
