import { motion } from 'framer-motion'
import { ArrowRight, ClipboardList, Filter, Package2, Search, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { getMockAssets } from '../services/assetData'
import { getMockIssues } from '../services/issueData'

type SearchResultType = 'Asset' | 'Issue'

type SearchResult = {
  id: string
  type: SearchResultType
  title: string
  subtitle: string
  category: string
  status: string
  priority?: string
  technician: string
  location: string
  updatedAt: string
  badge: string
}

const pageSize = 6

export function GlobalSearchPage() {
  const assets = useMemo(() => getMockAssets(), [])
  const issues = useMemo(() => getMockIssues(), [])

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [technicianFilter, setTechnicianFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'relevance' | 'updated' | 'alpha'>('relevance')
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 700)
    return () => window.clearTimeout(timer)
  }, [])

  const activeFilterCount = [query, statusFilter, categoryFilter, priorityFilter, technicianFilter, locationFilter, sortBy].filter(Boolean).length

  useEffect(() => {
    if (page !== 1) {
      setPage(1)
    }
  }, [activeFilterCount, page])

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const candidates: SearchResult[] = [
      ...assets.map((asset) => ({
        id: asset.id,
        type: 'Asset' as const,
        title: asset.name,
        subtitle: asset.code,
        category: asset.category,
        status: asset.status,
        technician: asset.assignedTechnician,
        location: asset.location,
        updatedAt: asset.lastService,
        badge: 'Asset',
      })),
      ...issues.map((issue) => ({
        id: issue.id,
        type: 'Issue' as const,
        title: issue.complaint,
        subtitle: issue.issueNumber,
        category: issue.category,
        status: issue.status,
        priority: issue.priority,
        technician: issue.assignee,
        location: 'Operational queue',
        updatedAt: issue.updatedAt,
        badge: 'Issue',
      })),
    ]

    const filtered = candidates.filter((item) => {
      const haystack = [
        item.title,
        item.subtitle,
        item.category,
        item.status,
        item.technician,
        item.location,
        item.priority ?? '',
      ]
        .join(' ')
        .toLowerCase()

      const matchesQuery = normalizedQuery.length === 0 || haystack.includes(normalizedQuery)
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter
      const matchesPriority = priorityFilter === 'All' || (item.type === 'Issue' && item.priority === priorityFilter)
      const matchesTechnician = technicianFilter === 'All' || item.technician === technicianFilter
      const matchesLocation = locationFilter === 'All' || item.location === locationFilter

      return matchesQuery && matchesStatus && matchesCategory && matchesPriority && matchesTechnician && matchesLocation
    })

    const sorted = [...filtered].sort((left, right) => {
      if (sortBy === 'updated') {
        return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
      }
      if (sortBy === 'alpha') {
        return left.title.localeCompare(right.title)
      }
      const leftScore = left.title.toLowerCase().includes(normalizedQuery) ? 1 : 0
      const rightScore = right.title.toLowerCase().includes(normalizedQuery) ? 1 : 0
      return rightScore - leftScore
    })

    return sorted
  }, [assets, categoryFilter, issues, locationFilter, priorityFilter, query, sortBy, statusFilter, technicianFilter])

  const statusOptions = ['All', ...Array.from(new Set([...assets.map((asset) => asset.status), ...issues.map((issue) => issue.status)]))]
  const categoryOptions = ['All', ...Array.from(new Set([...assets.map((asset) => asset.category), ...issues.map((issue) => issue.category)]))]
  const priorityOptions = ['All', 'Low', 'Medium', 'High', 'Critical']
  const technicianOptions = ['All', ...Array.from(new Set([...assets.map((asset) => asset.assignedTechnician), ...issues.map((issue) => issue.assignee)]))]
  const locationOptions = ['All', ...Array.from(new Set([...assets.map((asset) => asset.location), 'Operational queue']))]

  const totalPages = Math.max(1, Math.ceil(results.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageResults = results.slice((safePage - 1) * pageSize, safePage * pageSize)

  const clearFilters = () => {
    setQuery('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setPriorityFilter('All')
    setTechnicianFilter('All')
    setLocationFilter('All')
    setSortBy('relevance')
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Global search</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">Search assets, issues, and technicians in one place</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Use one workspace to scan live operating context, filter by field, and jump to the relevant records.</p>
          </div>
          <div className="rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-700 dark:border-cyan-950 dark:bg-cyan-950/60 dark:text-cyan-300">
            {results.length} result{results.length === 1 ? '' : 's'} across the operation
          </div>
        </div>
      </div>

      <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by asset, issue, technician, or category"
              className="w-full bg-transparent outline-none"
            />
          </label>
          <button onClick={clearFilters} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Reset filters
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full bg-transparent outline-none">
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All status' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="w-full bg-transparent outline-none">
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All categories' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} className="w-full bg-transparent outline-none">
              {priorityOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All priority' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={technicianFilter} onChange={(event) => setTechnicianFilter(event.target.value)} className="w-full bg-transparent outline-none">
              {technicianOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All technicians' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)} className="w-full bg-transparent outline-none">
              {locationOptions.map((option) => (
                <option key={option} value={option}>
                  {option === 'All' ? 'All locations' : option}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Sparkles size={16} />
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value as 'relevance' | 'updated' | 'alpha')} className="w-full bg-transparent outline-none">
              <option value="relevance">Relevance</option>
              <option value="updated">Recently updated</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </label>
        </div>
      </div>

      <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-4 h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-2 h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-slate-950/50">
            <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">No items matched your current search</p>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Adjust the filters or broaden the search terms to see more inventory and workflow results.</p>
            <button onClick={clearFilters} className="mt-4 rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900">
              Clear search
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {pageResults.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-500">{item.badge}</p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{item.title}</h3>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.type === 'Issue' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300'}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <p>
                      <span className="font-medium text-slate-900 dark:text-slate-100">Ref:</span> {item.subtitle}
                    </p>
                    <p>
                      <span className="font-medium text-slate-900 dark:text-slate-100">Category:</span> {item.category}
                    </p>
                    <p>
                      <span className="font-medium text-slate-900 dark:text-slate-100">Technician:</span> {item.technician}
                    </p>
                    <p>
                      <span className="font-medium text-slate-900 dark:text-slate-100">Location:</span> {item.location}
                    </p>
                    {item.priority ? (
                      <p>
                        <span className="font-medium text-slate-900 dark:text-slate-100">Priority:</span> {item.priority}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {item.category}
                    </span>
                    {item.type === 'Asset' ? <Package2 size={14} className="text-slate-500" /> : <ClipboardList size={14} className="text-slate-500" />}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing {Math.min(pageSize, pageResults.length)} of {results.length} records
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage === 1}
                  className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600 dark:text-slate-300">Page {safePage} of {totalPages}</span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={safePage === totalPages}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  )
}
