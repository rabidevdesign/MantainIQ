import { Schema, model } from 'mongoose'
import type { IMaintenanceDocument } from '../interfaces/maintenance'

const historySchema = new Schema(
  {
    type: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    timestamp: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false },
)

const maintenanceSchema = new Schema<IMaintenanceDocument>(
  {
    issueId: { type: Schema.Types.ObjectId, ref: 'Issue', required: true, index: true },
    assetId: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    inspectionNotes: { type: String, trim: true, default: null, maxlength: 4000 },
    parts: { type: [String], default: [] },
    cost: { type: Number, default: 0, min: 0 },
    completionDate: { type: Date, default: null },
    nextServiceDate: { type: Date, default: null },
    evidence: { type: [String], default: [] },
    status: { type: String, required: true, enum: ['Inspection Started', 'Maintenance In Progress', 'Waiting for Parts', 'Resolved', 'Closed'], default: 'Inspection Started' },
    history: { type: [historySchema], default: [] },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
)

maintenanceSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const cleaned = ret as unknown as Record<string, unknown>
    delete cleaned.__v
    return cleaned
  },
})

export const MaintenanceModel = model<IMaintenanceDocument>('Maintenance', maintenanceSchema)
