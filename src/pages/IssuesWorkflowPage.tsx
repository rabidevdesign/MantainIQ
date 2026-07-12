import { motion } from 'framer-motion'
import { ArrowRight, LayoutGrid, List, Search, Timeline, Filter } from 'lucide-react'
import { useMemo, useState } from 'react'
import { IssueTimeline } from '../components/issues/IssueTimeline'
import { IssueWorkflowBoard } from '../components/issues/IssueWorkflowBoard'
import { IssueWorkflowTable } from '../components/issues/IssueWorkflowTable'
import { getMockIssues, updateIssueStatus } from '../services/issueData'
import type { IssueReport, IssueStatus } from '../types/issue'

type ViewMode = 'board' | 'table' | 'timeline'

export function IssuesWorkflowPage() {
  const [issues, setIssues] = useState<IssueReport[]>(getMockIssues())
  const [viewMode, setViewMode] = useState<ViewMode>('board')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [assigneeFilter, setAssigneeFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'updated' | 'priority' | 'alpha'>('updated')
  const [page, setPage] = useState(1)

  const handleStatusChange = (issueId: string, nextStatus: IssueStatus, note: string, changedBy: string) => {
    updateIssueStatus(issueId, nextStatus, note, changedBy)
    setIssues((current) => current.map((issue) => (issue.id === issueId ? { ...issue } : issue)))
  }

  const criticalIssues = useMemo(() => issues.filter((issue) => issue.priority === 'Critical'), [issues])

  const filteredIssues = useMemo(() => {
    const matches = issues.filter((issue) => {
      const haystack = [issue.issueNumber, issue.complaint, issue.category, issue.assignee, issue.assetCode, issue.status].join(' ').toLowerCase()
      const matchesSearch = haystack.includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'All' || issue.status === statusFilter
      const matchesPriority = priorityFilter === 'All' || issue.priority === priorityFilter
      const matchesCategory = categoryFilter === 'All' || issue.category === categoryFilter
      const matchesAssignee = assigneeFilter === 'All' || issue.assignee === assigneeFilter
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAssignee
    })

    const sorted = [...matches].sort((left, right) => {
      if (sortBy === 'priority') {
        const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 } as const
        return priorityOrder[left.priority] - priorityOrder[right.priority]
      }
      if (sortBy === 'alpha') {
        return left.complaint.localeCompare(right.complaint)
      }
      return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
    })

    return sorted
  }, [assigneeFilter, categoryFilter, issues, priorityFilter, search, sortBy, statusFilter])

  const pageSize = 5
  const totalPages = Math.max(1, Math.ceil(filteredIssues.length / pageSize))
  const visibleIssues = filteredIssues.slice((page - 1) * pageSize, page * pageSize)

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setCategoryFilter('All')
    setAssigneeFilter('All')
    setSortBy('updated')
    setPage(1)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Issue workflow</p>
            <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">Manage every issue from intake to closure</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">Prevent invalid transitions, highlight critical work, and review progress in board, table, or timeline views.</p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {criticalIssues.length} critical issue{criticalIssues.length === 1 ? '' : 's'} requiring attention
          </div>
        </div>
      </div>

      <div className="rounded-4xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'board', label: 'Kanban', icon: LayoutGrid },
            { id: 'table', label: 'Table', icon: List },
            { id: 'timeline', label: 'Timeline', icon: Timeline },
          ].map((option) => {
            const Icon = option.icon
            return (
              <button
                key={option.id}
                onClick={() => setViewMode(option.id as ViewMode)}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium ${viewMode === option.id ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}
              >
                <Icon className="h-4 w-4" /> {option.label}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Search size={16} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search issues, number, assignee, or category" className="w-full bg-transparent outline-none" />
          </label>
          <button onClick={resetFilters} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Reset filters
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All status</option>
              {Array.from(new Set(issues.map((issue) => issue.status))).map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All priority</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All categories</option>
              {Array.from(new Set(issues.map((issue) => issue.category))).map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={assigneeFilter} onChange={(event) => { setAssigneeFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All assignees</option>
              {Array.from(new Set(issues.map((issue) => issue.assignee))).map((assignee) => (
                <option key={assignee} value={assignee}>{assignee}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Timeline size={16} />
            <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as 'updated' | 'priority' | 'alpha'); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="updated">Recently updated</option>
              <option value="priority">Priority</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </label>
        </div>

        <div className="mt-5">
          {viewMode === 'board' ? <IssueWorkflowBoard issues={visibleIssues} onStatusChange={handleStatusChange} /> : null}
          {viewMode === 'table' ? <IssueWorkflowTable issues={visibleIssues} onStatusChange={handleStatusChange} /> : null}
          {viewMode === 'timeline' ? <IssueTimeline issues={visibleIssues} /> : null}
        </div>

        {filteredIssues.length > pageSize ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">Showing {Math.min(pageSize, visibleIssues.length)} of {filteredIssues.length} issues</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">
                Previous
              </button>
              <span className="text-sm text-slate-600 dark:text-slate-300">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300">
                Next <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </motion.div>
  )
}
