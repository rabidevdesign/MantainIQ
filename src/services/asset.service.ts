import type { AssetHistoryEvent, IAsset, IAssetDocument, AssetStatus } from '../interfaces/asset'
import { assetRepository } from '../repositories/asset.repository'
import { emitSocketEvent } from '../config/socket'
import { ConflictError, NotFoundError } from '../utils/errors'
import { buildPublicAssetUrl, generateQrPngBuffer } from '../utils/qr'
import { buildPublicAssetPayload } from '../utils/public-asset'
import { buildAssetHistoryPayload } from '../utils/asset-history'

function createHistoryEvent(type: AssetHistoryEvent['type'], title: string, description: string, extra?: Partial<AssetHistoryEvent>): AssetHistoryEvent {
  return {
    type,
    title,
    description,
    timestamp: new Date(),
    ...extra,
  }
}

export const assetService = {
  async createAsset(data: Omit<IAsset, 'history' | 'qrCode' | 'deletedAt'>): Promise<IAssetDocument> {
    const existing = await assetRepository.findByAssetCode(data.assetCode)
    if (existing) {
      throw new ConflictError('Asset code must be unique')
    }

    const asset = await assetRepository.create({
      ...data,
      qrCode: '',
      history: [
        createHistoryEvent('Asset Created', 'Asset created', `Asset ${data.name} was created with code ${data.assetCode}`, {
          actor: 'System',
          action: 'Asset Created',
          asset: '',
          issue: null,
          notes: 'Asset was created',
        }),
      ],
      deletedAt: null,
    })

    const publicUrl = buildPublicAssetUrl(asset._id.toString())
    const updatedAsset = await assetRepository.updateById(asset._id.toString(), { qrCode: publicUrl })

    if (!updatedAsset) {
      throw new NotFoundError('Asset not found after creation')
    }

    return updatedAsset
  },

  async updateAsset(id: string, data: Partial<IAsset>): Promise<IAssetDocument> {
    if (data.assetCode) {
      const existing = await assetRepository.findByAssetCode(data.assetCode)
      if (existing && existing._id.toString() !== id) {
        throw new ConflictError('Asset code must be unique')
      }
    }

    const updates: Partial<IAsset> = { ...data }
    delete updates.history
    delete updates.qrCode
    delete updates.deletedAt

    const asset = await assetRepository.updateById(id, updates)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    const historyEvent = createHistoryEvent('Asset Updated', 'Asset updated', `Asset ${asset.name} was updated`, {
      actor: 'System',
      action: 'Asset Updated',
      asset: asset._id.toString(),
      issue: null,
      notes: 'Asset details were updated',
    })
    await assetRepository.updateById(id, { history: [...asset.history, historyEvent] })

    if (data.status) {
      emitSocketEvent({
        namespace: '/issues',
        room: `asset:${id}`,
        event: 'asset:status-updated',
        payload: { assetId: id, status: data.status, message: `Asset ${asset.name} status updated to ${data.status}` },
      })
    }

    return asset
  },

  async getAsset(id: string): Promise<IAssetDocument> {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }
    return asset
  },

  async deleteAsset(id: string): Promise<IAssetDocument> {
    const asset = await assetRepository.softDelete(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }
    const historyEvent = createHistoryEvent('Asset Soft Deleted', 'Asset deleted', `Asset ${asset.name} was soft deleted`, {
      actor: 'System',
      action: 'Asset Soft Deleted',
      asset: asset._id.toString(),
      issue: null,
      notes: 'Asset was retired',
    })
    await assetRepository.updateById(asset._id.toString(), { history: [...asset.history, historyEvent] })
    return asset
  },

  async generateQrPng(id: string) {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    const publicUrl = asset.qrCode || buildPublicAssetUrl(asset._id.toString())
    const buffer = await generateQrPngBuffer(publicUrl)

    await assetRepository.updateById(asset._id.toString(), { qrCode: publicUrl })

    return {
      assetId: asset._id.toString(),
      publicUrl,
      buffer,
    }
  },

  async regenerateQrPng(id: string) {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    const publicUrl = buildPublicAssetUrl(asset._id.toString())
    const buffer = await generateQrPngBuffer(publicUrl)

    await assetRepository.updateById(asset._id.toString(), { qrCode: publicUrl })

    return {
      assetId: asset._id.toString(),
      publicUrl,
      buffer,
    }
  },

  async recordHistory(id: string, action: string, options?: { actor?: string; issueId?: string | null; notes?: string | null }) {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    const entry = buildAssetHistoryPayload({
      assetId: asset._id.toString(),
      issueId: options?.issueId ?? null,
      actor: options?.actor ?? 'System',
      action,
      notes: options?.notes ?? '',
    })

    const historyEvent = createHistoryEvent(action as AssetHistoryEvent['type'], action, entry.notes, {
      actor: entry.actor,
      action: entry.action,
      asset: entry.assetId,
      issue: entry.issueId,
      notes: entry.notes,
    })

    const updated = await assetRepository.updateById(id, { history: [...asset.history, historyEvent] })
    if (!updated) {
      throw new NotFoundError('Asset not found')
    }

    return updated.history
  },

  async getPublicAsset(id: string) {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    const baseUrl = process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000'
    return buildPublicAssetPayload(asset, baseUrl)
  },

  async getHistory(id: string) {
    const asset = await assetRepository.findById(id)
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    return asset.history.map((entry) => ({
      date: entry.timestamp,
      actor: entry.actor ?? 'System',
      action: entry.action ?? entry.type,
      issue: entry.issue ?? null,
      asset: entry.asset ?? asset._id.toString(),
      notes: entry.notes ?? '',
    }))
  },

  async listAssets(query: {
    page?: number
    perPage?: number
    search?: string
    category?: string
    location?: string
    status?: AssetStatus
    assignedTechnician?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }) {
    const page = Math.max(1, query.page ?? 1)
    const perPage = Math.min(100, Math.max(1, query.perPage ?? 20))

    return assetRepository.list(
      {
        query: query.search,
        category: query.category,
        location: query.location,
        status: query.status,
        assignedTechnician: query.assignedTechnician,
      },
      { page, perPage },
      { sortBy: query.sortBy ?? 'createdAt', sortOrder: query.sortOrder === 'asc' ? 'asc' : 'desc' },
    )
  },
}
