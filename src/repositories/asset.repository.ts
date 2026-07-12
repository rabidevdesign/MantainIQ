import type { FilterQuery } from 'mongoose'
import { AssetModel } from '../models/asset.model'
import type { IAssetDocument, AssetStatus } from '../interfaces/asset'

export interface AssetFilter {
  query?: string
  category?: string
  location?: string
  status?: AssetStatus
  assignedTechnician?: string
}

export interface PaginationOptions {
  page: number
  perPage: number
}

export interface SortingOptions {
  sortBy: string
  sortOrder: 'asc' | 'desc'
}

export const assetRepository = {
  async create(input: Partial<IAssetDocument>): Promise<IAssetDocument> {
    return AssetModel.create(input)
  },

  async findById(id: string): Promise<IAssetDocument | null> {
    return AssetModel.findOne({ _id: id, deletedAt: null }).exec()
  },

  async findByAssetCode(assetCode: string): Promise<IAssetDocument | null> {
    return AssetModel.findOne({ assetCode }).exec()
  },

  async findByQrCode(qrCode: string): Promise<IAssetDocument | null> {
    return AssetModel.findOne({ qrCode, deletedAt: null }).exec()
  },

  async updateById(id: string, data: Partial<IAssetDocument>): Promise<IAssetDocument | null> {
    return AssetModel.findOneAndUpdate({ _id: id, deletedAt: null }, data, { new: true }).exec()
  },

  async softDelete(id: string): Promise<IAssetDocument | null> {
    return AssetModel.findOneAndUpdate({ _id: id, deletedAt: null }, { deletedAt: new Date() }, { new: true }).exec()
  },

  async list(filter: AssetFilter, pagination: PaginationOptions, sorting: SortingOptions) {
    const query: FilterQuery<IAssetDocument> = { deletedAt: null }

    if (filter.query) {
      query.$or = [
        { name: { $regex: filter.query, $options: 'i' } },
        { assetCode: { $regex: filter.query, $options: 'i' } },
        { category: { $regex: filter.query, $options: 'i' } },
        { location: { $regex: filter.query, $options: 'i' } },
        { assignedTechnician: { $regex: filter.query, $options: 'i' } },
      ]
    }

    if (filter.category) {
      query.category = filter.category
    }

    if (filter.location) {
      query.location = filter.location
    }

    if (filter.status) {
      query.status = filter.status
    }

    if (filter.assignedTechnician) {
      query.assignedTechnician = filter.assignedTechnician
    }

    const sort: Record<string, 1 | -1> = {
      [sorting.sortBy]: sorting.sortOrder === 'asc' ? 1 : -1,
    }

    const assets = await AssetModel.find(query)
      .sort(sort)
      .skip((pagination.page - 1) * pagination.perPage)
      .limit(pagination.perPage)
      .exec()

    const total = await AssetModel.countDocuments(query).exec()

    return {
      items: assets,
      total,
      page: pagination.page,
      perPage: pagination.perPage,
      totalPages: Math.ceil(total / pagination.perPage),
    }
  },
}
