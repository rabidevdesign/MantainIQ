import { Bell, Search, Menu } from 'lucide-react'
import { useTheme } from '../../contexts/theme-context'
import { useAuth } from '../../contexts/auth-context'

export function TopNavbar() {
  const { toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <header className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white/80 px-4 py-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
      <div className="flex items-center gap-3">
        <button className="rounded-2xl border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300">
          <Menu size={18} />
        </button>
        <label className="hidden items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 md:flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
          <Search size={16} />
          <input className="w-40 bg-transparent outline-none" placeholder="Search assets" />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative rounded-2xl border border-slate-200 p-2 text-slate-600 dark:border-slate-700 dark:text-slate-300">
          <Bell size={18} />
          <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-rose-500" />
        </button>
        <button onClick={toggleTheme} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
          Toggle theme
        </button>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
            {user?.avatar ?? 'U'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{user?.name ?? 'Guest'}</p>
            <p className="text-xs text-slate-500">{user?.role ?? 'Viewer'}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
