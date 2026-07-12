import type { IssueStatus } from '../interfaces/issue'

const allowedTransitions: Record<IssueStatus, IssueStatus[]> = {
  Reported: ['Assigned'],
  Assigned: ['Inspection Started', 'Reopened'],
  'Inspection Started': ['Maintenance In Progress', 'Waiting for Parts', 'Reopened'],
  'Maintenance In Progress': ['Waiting for Parts', 'Resolved', 'Reopened'],
  'Waiting for Parts': ['Maintenance In Progress', 'Resolved', 'Reopened'],
  Resolved: ['Closed', 'Reopened'],
  Closed: [],
  Reopened: ['Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts'],
}

export function canTransitionIssueStatus(from: IssueStatus, to: IssueStatus) {
  return allowedTransitions[from]?.includes(to) ?? false
}

export function isClosedIssue(status: IssueStatus) {
  return status === 'Closed'
}

export function canUpdateIssue(currentStatus: IssueStatus, assignedTo: string | null | undefined, actor: string | null | undefined) {
  if (isClosedIssue(currentStatus)) {
    return false
  }

  if (!assignedTo || !actor) {
    return false
  }

  return assignedTo === actor
}
