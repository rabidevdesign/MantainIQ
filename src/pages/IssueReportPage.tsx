import { motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { IssueReportForm } from '../components/issues/IssueReportForm'
import { createIssueReport, getMockIssues } from '../services/issueData'
import { getMockAssets } from '../services/assetData'
import type { IssueReport } from '../types/issue'

export function IssueReportPage() {
  const { assetCode } = useParams()
  const assets = useMemo(() => getMockAssets(), [])
  const [issues, setIssues] = useState<IssueReport[]>(getMockIssues())
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const asset = assets.find((entry) => entry.code.toLowerCase() === assetCode?.toLowerCase())

  if (!asset) {
    return <div className="rounded-[32px] border border-slate-200 bg-white p-8 text-slate-700">Asset not found.</div>
  }

  const handleSubmit = async (data: { complaint: string; description: string; priority: 'Low' | 'Medium' | 'High' | 'Critical'; category: string; reporterName: string; reporterEmail: string; evidence: string }) => {
    setSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 800))

    const now = new Date().toISOString()
    const issue: IssueReport = {
      id: crypto.randomUUID(),
      issueNumber: `ISS-${String(issues.length + 1).padStart(3, '0')}`,
      assetCode: asset.code,
      complaint: data.complaint,
      description: data.description,
      priority: data.priority,
      category: data.category,
      reporterName: data.reporterName,
      reporterEmail: data.reporterEmail,
      evidence: data.evidence,
      createdAt: now,
      updatedAt: now,
      status: 'Reported',
      assignee: 'Unassigned',
      timeline: [
        {
          id: crypto.randomUUID(),
          status: 'Reported',
          note: `${data.reporterName} reported the issue through the maintenance form.`,
          timestamp: now,
          changedBy: data.reporterName,
        },
      ],
    }

    createIssueReport(issue)
    setIssues((current) => [issue, ...current])
    setSuccessMessage(`Issue reported successfully. Your issue number is ${issue.issueNumber}.`)
    setSubmitting(false)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">Issue reporting</p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Report an issue</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Submit a maintenance issue for this asset. The asset status will be updated automatically to “Issue Reported”.</p>
      </div>

      <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {successMessage ? <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{successMessage}</div> : null}
        <IssueReportForm asset={asset} onSubmit={handleSubmit} submitting={submitting} />
      </div>
    </motion.div>
  )
}
