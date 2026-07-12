export type IssueStatus = 'Reported' | 'Assigned' | 'Inspection Started' | 'Maintenance In Progress' | 'Waiting Parts' | 'Resolved' | 'Closed' | 'Reopened'

export interface IssueTimelineEntry {
  id: string
  status: IssueStatus
  note: string
  timestamp: string
  changedBy: string
}

export interface IssueMaintenanceData {
  technicianName: string
  notes: string
  parts: string[]
  cost: number
  images: string[]
  completionDate: string
  nextServiceDate: string
}

export interface IssueReport {
  id: string
  issueNumber: string
  assetCode: string
  complaint: string
  description: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  category: string
  reporterName: string
  reporterEmail: string
  evidence: string
  createdAt: string
  updatedAt: string
  status: IssueStatus
  assignee: string
  timeline: IssueTimelineEntry[]
  maintenance?: IssueMaintenanceData
}
