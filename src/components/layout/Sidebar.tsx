import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package2,
  QrCode,
  Settings,
  Wrench,
  Sparkles,
  ClipboardList,
  MoonStar,
  SunMedium,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { sidebarLinks } from '../../constants'
import { useTheme } from '../../contexts/theme-context'
import { cn } from '../../utils/cn'

const icons = {
  LayoutDashboard,
  Package2,
  Wrench,
  QrCode,
  Sparkles,
  ClipboardList,
  Settings,
}

export function Sidebar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-slate-200 bg-white/80 px-5 py-6 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center gap-3 px-2">
        <div className="rounded-2xl bg-slate-900 p-2 text-white dark:bg-slate-100 dark:text-slate-900">
          <Sparkles size={18} />
        </div>
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">MaintainIQ</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Asset Intelligence</p>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        {sidebarLinks.map((link) => {
          const Icon = icons[link.icon as keyof typeof icons]
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
                )
              }
            >
              <Icon size={18} />
              {link.label}
            </NavLink>
          )
        })}
      </nav>

      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={toggleTheme}
        className="mt-auto flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {theme === 'dark' ? <SunMedium size={16} /> : <MoonStar size={16} />}
        {theme === 'dark' ? 'Light mode' : 'Dark mode'}
      </motion.button>
    </aside>
  )
}
