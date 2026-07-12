import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { MaintenanceWorkForm } from '../components/maintenance/MaintenanceWorkForm'
import { getMockIssues, updateIssueStatus } from '../services/issueData'
import type { IssueMaintenanceData, IssueReport, IssueStatus } from '../types/issue'

export function MaintenanceModulePage() {
  const [issues, setIssues] = useState<IssueReport[]>(getMockIssues())
  const [message, setMessage] = useState('')

  const activeIssue = useMemo(() => issues[0], [issues])

  const refreshIssues = (updatedIssue: IssueReport) => {
    setIssues((current) => current.map((issue) => (issue.id === updatedIssue.id ? updatedIssue : issue)))
  }

  const handleStartInspection = (issueId: string) => {
    const issue = issues.find((entry) => entry.id === issueId)
    if (!issue) return
    updateIssueStatus(issueId, 'Inspection Started', 'Technician started inspection and collected initial observations.', 'Technician')
    refreshIssues({ ...issue, status: 'Inspection Started', updatedAt: new Date().toISOString() })
    setMessage('Inspection started.')
  }

  const handleSaveMaintenance = (issueId: string, values: IssueMaintenanceData) => {
    const issue = issues.find((entry) => entry.id === issueId)
    if (!issue) return
    const nextIssue = { ...issue, maintenance: values, updatedAt: new Date().toISOString() }
    refreshIssues(nextIssue)
    setMessage('Maintenance details saved successfully.')
  }

  const handleResolveIssue = (issueId: string, values: IssueMaintenanceData) => {
    const issue = issues.find((entry) => entry.id === issueId)
    if (!issue) return
    if (!values.notes.trim()) {
      setMessage('Notes are required before resolution.')
      return
    }
    if (values.cost < 0) {
      setMessage('Cost cannot be negative.')
      return
    }

    const completionDate = values.completionDate ? new Date(values.completionDate) : null
    const nextServiceDate = values.nextServiceDate ? new Date(values.nextServiceDate) : null
    if (completionDate && nextServiceDate && nextServiceDate < completionDate) {
      setMessage('Next service cannot be before completion date.')
      return
    }

    const nextIssue = { ...issue, maintenance: values, status: 'Resolved' as IssueStatus, updatedAt: new Date().toISOString() }
    updateIssueStatus(issueId, 'Resolved', 'Issue resolved and maintenance details finalized.', 'Technician')
    refreshIssues(nextIssue)
    setMessage('Issue resolved successfully.')
  }

  if (!activeIssue) return null

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500">Maintenance module</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-900 dark:text-slate-100">Maintain and close work orders with validation</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Technicians can start inspections, log notes, parts, costs, images, and completion data, and resolve issues safely.</p>
      </div>

      {message ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

      <MaintenanceWorkForm issue={activeIssue} onStartInspection={handleStartInspection} onSaveMaintenance={handleSaveMaintenance} onResolveIssue={handleResolveIssue} />
    </motion.div>
  )
}
