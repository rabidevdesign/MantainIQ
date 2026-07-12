export type AssetStatus = 'Healthy' | 'Needs Attention' | 'Critical'
export type AssetCondition = 'Excellent' | 'Good' | 'Fair' | 'Poor'

export type AssetHistoryEventType = 'Asset Created' | 'Issue Reported' | 'Assigned' | 'Inspection Started' | 'Maintenance Started' | 'Maintenance Completed' | 'Issue Closed' | 'Reopened'

export interface AssetHistoryEvent {
  id: string
  type: AssetHistoryEventType
  title: string
  description: string
  timestamp: string
  actor: string
}

export interface AssetRecord {
  id: string
  name: string
  code: string
  category: string
  location: string
  assignedTechnician: string
  status: AssetStatus
  condition: AssetCondition
  purchaseDate: string
  installationDate: string
  lastService: string
  nextService: string
  description: string
  history: AssetHistoryEvent[]
}
