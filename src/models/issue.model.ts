import { Schema, model } from 'mongoose'
import type { IIssueDocument } from '../interfaces/issue'

const historySchema = new Schema(
  {
    type: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    timestamp: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false },
)

const issueSchema = new Schema<IIssueDocument>(
  {
    issueNumber: { type: String, required: true, trim: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    priority: { type: String, required: true, enum: ['Low', 'Medium', 'High', 'Critical'] },
    category: { type: String, required: true, enum: ['Safety', 'Maintenance', 'Operational', 'Compliance', 'Other'] },
    reporter: { type: String, required: true, trim: true, maxlength: 120 },
    evidence: { type: [String], default: [] },
    asset: { type: Schema.Types.ObjectId, ref: 'Asset', required: true, index: true },
    status: { type: String, required: true, enum: ['Reported', 'Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts', 'Resolved', 'Closed', 'Reopened'], default: 'Reported' },
    assignedTo: { type: String, trim: true, default: null },
    history: { type: [historySchema], default: [] },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
)

issueSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const cleaned = ret as unknown as Record<string, unknown>
    delete cleaned.__v
    return cleaned
  },
})

export const IssueModel = model<IIssueDocument>('Issue', issueSchema)
