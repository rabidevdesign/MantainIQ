export const sidebarLinks = [
  { label: 'Overview', path: '/', icon: 'LayoutDashboard' },
  { label: 'Assets', path: '/assets', icon: 'Package2' },
  { label: 'Global Search', path: '/global-search', icon: 'Package2' },
  { label: 'Maintenance', path: '/maintenance', icon: 'Wrench' },
  { label: 'QR Scans', path: '/qr-codes', icon: 'QrCode' },
  { label: 'AI Triage', path: '/ai-triage', icon: 'Sparkles' },
  { label: 'Issue Workflow', path: '/issues-workflow', icon: 'ClipboardList' },
  { label: 'Settings', path: '/settings', icon: 'Settings' },
]

export const statusClasses: Record<string, string> = {
  Healthy: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'Needs Attention': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  Critical: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
}
