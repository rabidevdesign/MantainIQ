import type { Document, Types } from 'mongoose'

export type AssetStatus = 'Healthy' | 'Needs Attention' | 'Critical'
export type AssetCondition = 'Excellent' | 'Good' | 'Fair' | 'Poor'
export type AssetHistoryEventType = 'Asset Created' | 'Asset Updated' | 'Asset Soft Deleted' | 'Asset Restored' | 'Issue Reported' | 'Issue Assigned' | 'Inspection Started' | 'Maintenance Started' | 'Maintenance Completed' | 'Resolved' | 'Closed' | 'Reopened'

export interface AssetHistoryEvent {
  type: AssetHistoryEventType
  title: string
  description: string
  timestamp: Date
  actor?: string
  action?: string
  issue?: string | null
  asset?: string | null
  notes?: string | null
}

export interface IAsset {
  name: string
  assetCode: string
  qrCode: string
  category: string
  location: string
  status: AssetStatus
  condition: AssetCondition
  purchaseDate?: Date | null
  installationDate?: Date | null
  lastService?: Date | null
  nextService?: Date | null
  assignedTechnician?: string | null
  description?: string | null
  history: AssetHistoryEvent[]
  deletedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface IAssetDocument extends IAsset, Document {
  _id: Types.ObjectId
}
