import type { Document, Types } from 'mongoose'

export interface IMaintenanceRecord {
  issueId: Types.ObjectId | string
  assetId: Types.ObjectId | string
  inspectionNotes?: string | null
  parts?: string[]
  cost?: number | null
  completionDate?: Date | null
  nextServiceDate?: Date | null
  evidence?: string[]
  status: 'Inspection Started' | 'Maintenance In Progress' | 'Waiting for Parts' | 'Resolved' | 'Closed'
  history: Array<{
    type: string
    title: string
    description: string
    timestamp: Date
  }>
  createdAt?: Date
  updatedAt?: Date
  deletedAt?: Date | null
}

export interface IMaintenanceDocument extends IMaintenanceRecord, Document {
  _id: Types.ObjectId
}
