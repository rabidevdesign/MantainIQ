import type { AssetRecord } from '../types/asset'
import type { IssueReport, IssueStatus } from '../types/issue'
import { getMockAssets } from './assetData'

export const issueStatuses: IssueStatus[] = [
  'Reported',
  'Assigned',
  'Inspection Started',
  'Maintenance In Progress',
  'Waiting Parts',
  'Resolved',
  'Closed',
  'Reopened',
]

export const allowedTransitions: Record<IssueStatus, IssueStatus[]> = {
  Reported: ['Assigned'],
  Assigned: ['Inspection Started', 'Waiting Parts'],
  'Inspection Started': ['Maintenance In Progress', 'Waiting Parts'],
  'Maintenance In Progress': ['Waiting Parts', 'Resolved'],
  'Waiting Parts': ['Maintenance In Progress', 'Resolved'],
  Resolved: ['Closed', 'Reopened'],
  Closed: ['Reopened'],
  Reopened: ['Assigned', 'Inspection Started'],
}

function createTimelineEntry(status: IssueStatus, note: string, changedBy: string) {
  return {
    id: crypto.randomUUID(),
    status,
    note,
    timestamp: new Date().toISOString(),
    changedBy,
  }
}

const now = new Date().toISOString()

export const mockIssues: IssueReport[] = [
  {
    id: 'issue-1',
    issueNumber: 'ISS-001',
    assetCode: 'AST-104',
    complaint: 'HVAC unit is producing warm air and tripping the breaker',
    description: 'The AC system is underperforming and has a repeated shutdown pattern during peak load.',
    priority: 'Critical',
    category: 'Mechanical',
    reporterName: 'Olivia Chen',
    reporterEmail: 'olivia@maintainiq.io',
    evidence: 'Power draw spikes at 10:15 and 14:30; temperature differential dropped below target.',
    createdAt: now,
    updatedAt: now,
    status: 'Maintenance In Progress',
    assignee: 'Rafael',
    timeline: [
      createTimelineEntry('Reported', 'Issue reported by Olivia Chen.', 'Olivia Chen'),
      createTimelineEntry('Assigned', 'Assigned to Rafael for urgent inspection.', 'Operations'),
      createTimelineEntry('Inspection Started', 'Inspection initiated and diagnostic readings collected.', 'Rafael'),
      createTimelineEntry('Maintenance In Progress', 'Technician started compressor checks and airflow diagnostics.', 'Rafael'),
    ],
  },
  {
    id: 'issue-2',
    issueNumber: 'ISS-002',
    assetCode: 'AST-208',
    complaint: 'Garage door sensor intermittently fails at night',
    description: 'The sensor sometimes reports an obstruction even when the path is clear.',
    priority: 'High',
    category: 'Electrical',
    reporterName: 'Mina Patel',
    reporterEmail: 'mina@maintainiq.io',
    evidence: 'Night shift logs show repeated false obstruction events.',
    createdAt: now,
    updatedAt: now,
    status: 'Waiting Parts',
    assignee: 'Darius',
    timeline: [
      createTimelineEntry('Reported', 'Issue reported by Mina Patel.', 'Mina Patel'),
      createTimelineEntry('Assigned', 'Assigned to Darius for follow-up.', 'Operations'),
      createTimelineEntry('Inspection Started', 'Hardware diagnostics confirmed a failing sensor.', 'Darius'),
      createTimelineEntry('Waiting Parts', 'Replacement sensor is awaiting shipment.', 'Darius'),
    ],
  },
  {
    id: 'issue-3',
    issueNumber: 'ISS-003',
    assetCode: 'AST-311',
    complaint: 'Water leak at the utility sink has stopped but the area is still damp',
    description: 'The leak appears resolved but moisture remains in the cabinet and requires follow-up.',
    priority: 'Medium',
    category: 'Plumbing',
    reporterName: 'Theo Brooks',
    reporterEmail: 'theo@maintainiq.io',
    evidence: 'Moisture readings remain elevated after the repair attempt.',
    createdAt: now,
    updatedAt: now,
    status: 'Resolved',
    assignee: 'Nadia',
    timeline: [
      createTimelineEntry('Reported', 'Issue reported by Theo Brooks.', 'Theo Brooks'),
      createTimelineEntry('Assigned', 'Assigned to Nadia for validation.', 'Operations'),
      createTimelineEntry('Maintenance In Progress', 'Technician completed plumbing repair and verified the leak.', 'Nadia'),
      createTimelineEntry('Resolved', 'Issue closed for verification pending final inspection.', 'Nadia'),
    ],
  },
]

export function getMockIssues() {
  return mockIssues
}

export function createIssueReport(issue: IssueReport) {
  mockIssues.unshift(issue)
  const assets = getMockAssets() as AssetRecord[]
  const asset = assets.find((entry) => entry.code === issue.assetCode)
  if (asset) {
    asset.status = 'Needs Attention'
  }
}

export function getAllowedTransitions(status: IssueStatus) {
  return allowedTransitions[status]
}

export function updateIssueStatus(issueId: string, nextStatus: IssueStatus, note: string, changedBy: string) {
  const issue = mockIssues.find((entry) => entry.id === issueId)
  if (!issue) {
    return
  }

  if (!allowedTransitions[issue.status].includes(nextStatus)) {
    return
  }

  issue.status = nextStatus
  issue.updatedAt = new Date().toISOString()
  issue.timeline.push(createTimelineEntry(nextStatus, note, changedBy))

  if (nextStatus === 'Resolved' || nextStatus === 'Closed') {
    const assets = getMockAssets() as AssetRecord[]
    const asset = assets.find((entry) => entry.code === issue.assetCode)
    if (asset) {
      asset.status = nextStatus === 'Closed' ? 'Healthy' : 'Needs Attention'
    }
  }
}
