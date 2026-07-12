import { Schema, model } from 'mongoose'
import type { IAssetDocument } from '../interfaces/asset'

const historySchema = new Schema(
  {
    type: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    timestamp: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false },
)

const assetSchema = new Schema<IAssetDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    assetCode: { type: String, required: true, trim: true, unique: true, index: true },
    qrCode: { type: String, required: true, trim: true, unique: true, index: true },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    status: { type: String, required: true, enum: ['Healthy', 'Needs Attention', 'Critical'], default: 'Healthy' },
    condition: { type: String, required: true, enum: ['Excellent', 'Good', 'Fair', 'Poor'], default: 'Good' },
    purchaseDate: { type: Date, default: null },
    installationDate: { type: Date, default: null },
    lastService: { type: Date, default: null },
    nextService: { type: Date, default: null },
    assignedTechnician: { type: String, trim: true, default: null },
    description: { type: String, trim: true, default: null, maxlength: 1000 },
    history: { type: [historySchema], default: [] },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
)

assetSchema.virtual('isDeleted').get(function () {
  return !!this.deletedAt
})

assetSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const cleaned = ret as unknown as Record<string, unknown>
    delete cleaned.__v
    return cleaned
  },
})

export const AssetModel = model<IAssetDocument>('Asset', assetSchema)
