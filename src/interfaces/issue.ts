import type { Document, Types } from 'mongoose'

export type IssuePriority = 'Low' | 'Medium' | 'High' | 'Critical'
export type IssueCategory = 'Safety' | 'Maintenance' | 'Operational' | 'Compliance' | 'Other'
export type IssueStatus = 'Reported' | 'Assigned' | 'Inspection Started' | 'Maintenance In Progress' | 'Waiting for Parts' | 'Resolved' | 'Closed' | 'Reopened'
export type IssueHistoryEventType = 'Issue Reported' | 'Issue Updated' | 'Issue Assigned' | 'Issue Deleted'

export interface IssueHistoryEvent {
  type: IssueHistoryEventType
  title: string
  description: string
  timestamp: Date
}

export interface IIssue {
  issueNumber: string
  title: string
  description: string
  priority: IssuePriority
  category: IssueCategory
  reporter: string
  evidence?: string[] | null
  asset: Types.ObjectId | string
  status: IssueStatus
  assignedTo?: string | null
  history: IssueHistoryEvent[]
  deletedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface IIssueDocument extends IIssue, Document {
  _id: Types.ObjectId
}
