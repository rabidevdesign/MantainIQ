import { motion } from 'framer-motion'
import { Plus, Search, Trash2, PencilLine, Eye, Filter, ArrowRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AssetForm } from '../components/assets/AssetForm'
import { AssetHistoryTimeline } from '../components/assets/AssetHistoryTimeline'
import { Button } from '../components/ui/button'
import { createAssetHistory, getMockAssets } from '../services/assetData'
import type { AssetRecord } from '../types/asset'

type AssetFormPayload = Omit<AssetRecord, 'id' | 'history'>

export function AssetsPage() {
  const [assets, setAssets] = useState<AssetRecord[]>(getMockAssets())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [technicianFilter, setTechnicianFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'name' | 'status' | 'location'>('name')
  const [page, setPage] = useState(1)
  const [viewingAsset, setViewingAsset] = useState<AssetRecord | null>(null)
  const [editingAsset, setEditingAsset] = useState<AssetRecord | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [duplicateError, setDuplicateError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const filteredAssets = useMemo(() => {
    const matches = assets.filter((asset) => {
      const matchesSearch = [asset.name, asset.code, asset.category, asset.location, asset.assignedTechnician].join(' ').toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'All' || asset.status === statusFilter
      const matchesCategory = categoryFilter === 'All' || asset.category === categoryFilter
      const matchesTechnician = technicianFilter === 'All' || asset.assignedTechnician === technicianFilter
      const matchesLocation = locationFilter === 'All' || asset.location === locationFilter
      return matchesSearch && matchesStatus && matchesCategory && matchesTechnician && matchesLocation
    })

    const sorted = [...matches].sort((left, right) => {
      if (sortBy === 'status') {
        return left.status.localeCompare(right.status)
      }
      if (sortBy === 'location') {
        return left.location.localeCompare(right.location)
      }
      return left.name.localeCompare(right.name)
    })

    return sorted
  }, [assets, categoryFilter, locationFilter, search, sortBy, statusFilter, technicianFilter])

  const pageSize = 4
  const totalPages = Math.max(1, Math.ceil(filteredAssets.length / pageSize))
  const visibleAssets = filteredAssets.slice((page - 1) * pageSize, page * pageSize)

  const handleCreate = async (data: AssetFormPayload) => {
    setSubmitting(true)
    setDuplicateError('')
    const duplicate = assets.some((asset) => asset.code.toLowerCase() === data.code.toLowerCase())
    if (duplicate) {
      setDuplicateError('Asset code already exists. Please choose a different code.')
      setSubmitting(false)
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 700))
    const newAsset: AssetRecord = { id: crypto.randomUUID(), ...data, history: createAssetHistory(data.code, data.name) }
    setAssets((current) => [newAsset, ...current])
    setShowForm(false)
    setSubmitting(false)
  }

  const handleEdit = async (data: AssetFormPayload) => {
    if (!editingAsset) return
    setSubmitting(true)
    setDuplicateError('')
    const duplicate = assets.some((asset) => asset.id !== editingAsset.id && asset.code.toLowerCase() === data.code.toLowerCase())
    if (duplicate) {
      setDuplicateError('Asset code already exists. Please choose a different code.')
      setSubmitting(false)
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 700))
    setAssets((current) => current.map((asset) => (asset.id === editingAsset.id ? { ...asset, ...data } : asset)))
    setEditingAsset(null)
    setSubmitting(false)
  }

  const handleDelete = (assetId: string) => {
    setAssets((current) => current.filter((asset) => asset.id !== assetId))
  }

  const resetFilters = () => {
    setSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setTechnicianFilter('All')
    setLocationFilter('All')
    setSortBy('name')
    setPage(1)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Asset management</p>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Asset inventory</h1>
        </div>
        <Button onClick={() => { setShowForm(true); setEditingAsset(null); setDuplicateError(''); }}>
          <Plus className="mr-2 h-4 w-4" /> Add asset
        </Button>
      </div>

      <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
          <label className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Search size={16} />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search by asset, code, category, or technician" className="w-full bg-transparent outline-none" />
          </label>
          <button onClick={resetFilters} className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Reset filters
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All status</option>
              <option value="Healthy">Healthy</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="Critical">Critical</option>
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All categories</option>
              {[...new Set(assets.map((asset) => asset.category))].map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={technicianFilter} onChange={(event) => { setTechnicianFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All technicians</option>
              {[...new Set(assets.map((asset) => asset.assignedTechnician))].map((technician) => (
                <option key={technician} value={technician}>{technician}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <Filter size={16} />
            <select value={locationFilter} onChange={(event) => { setLocationFilter(event.target.value); setPage(1) }} className="w-full bg-transparent outline-none">
              <option value="All">All locations</option>
              {[...new Set(assets.map((asset) => asset.location))].map((location) => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3 py-2 dark:border-slate-700 dark:bg-slate-800/70">
          <p className="text-sm text-slate-500 dark:text-slate-400">Sort by</p>
          <select value={sortBy} onChange={(event) => { setSortBy(event.target.value as 'name' | 'status' | 'location'); setPage(1) }} className="bg-transparent text-sm font-medium text-slate-700 outline-none dark:text-slate-200">
            <option value="name">Name</option>
            <option value="status">Status</option>
            <option value="location">Location</option>
          </select>
        </div>

        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          {visibleAssets.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-950/50">
              <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">No assets match this view</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Try broadening your filters or clearing the search text.</p>
            </div>
          ) : (
            visibleAssets.map((asset) => (
              <div key={asset.id} className="rounded-3xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">{asset.category}</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{asset.name}</h3>
                </div>
                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300">{asset.code}</span>
              </div>
              <div className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                <div>
                  <p className="text-slate-500">Location</p>
                  <p className="font-medium">{asset.location}</p>
                </div>
                <div>
                  <p className="text-slate-500">Technician</p>
                  <p className="font-medium">{asset.assignedTechnician}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setViewingAsset(asset)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <Eye size={14} /> View
                </button>
                <button onClick={() => setEditingAsset(asset)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <PencilLine size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(asset.id)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-600">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
              </div>
            ))
          )}
        </div>

        {filteredAssets.length > pageSize ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">Showing {Math.min(pageSize, visibleAssets.length)} of {filteredAssets.length} assets</p>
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

      {(showForm || editingAsset) ? (
        <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{editingAsset ? 'Edit asset' : 'Add new asset'}</h2>
          <div className="mt-4">
            <AssetForm
              initialData={editingAsset ?? undefined}
              onSubmit={editingAsset ? handleEdit : handleCreate}
              onCancel={() => { setShowForm(false); setEditingAsset(null); setDuplicateError(''); }}
              submitting={submitting}
              duplicateError={duplicateError}
            />
          </div>
        </div>
      ) : null}

      {viewingAsset ? (
        <div className="rounded-4xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Asset details</p>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{viewingAsset.name}</h2>
            </div>
            <Button variant="secondary" onClick={() => setViewingAsset(null)}>Close</Button>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[
              ['Asset Code', viewingAsset.code],
              ['Category', viewingAsset.category],
              ['Location', viewingAsset.location],
              ['Assigned Technician', viewingAsset.assignedTechnician],
              ['Status', viewingAsset.status],
              ['Condition', viewingAsset.condition],
              ['Purchase Date', viewingAsset.purchaseDate],
              ['Installation Date', viewingAsset.installationDate],
              ['Last Service', viewingAsset.lastService],
              ['Next Service', viewingAsset.nextService],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">{value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="text-sm text-slate-500">Description</p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{viewingAsset.description}</p>
          </div>

          <div className="mt-4">
            <AssetHistoryTimeline history={viewingAsset.history} />
          </div>
        </div>
      ) : null}
    </motion.div>
  )
}
