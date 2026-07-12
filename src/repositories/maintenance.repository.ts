import { MaintenanceModel } from '../models/maintenance.model'
import type { IMaintenanceDocument } from '../interfaces/maintenance'

export const maintenanceRepository = {
  async create(input: Partial<IMaintenanceDocument>): Promise<IMaintenanceDocument> {
    return MaintenanceModel.create(input)
  },

  async findByIssueId(issueId: string): Promise<IMaintenanceDocument | null> {
    return MaintenanceModel.findOne({ issueId, deletedAt: null }).exec()
  },

  async findById(id: string): Promise<IMaintenanceDocument | null> {
    return MaintenanceModel.findOne({ _id: id, deletedAt: null }).exec()
  },

  async updateById(id: string, data: Partial<IMaintenanceDocument>): Promise<IMaintenanceDocument | null> {
    return MaintenanceModel.findOneAndUpdate({ _id: id, deletedAt: null }, data, { new: true }).exec()
  },

  async listByAsset(assetId: string) {
    return MaintenanceModel.find({ assetId, deletedAt: null }).sort({ createdAt: -1 }).exec()
  },
}
