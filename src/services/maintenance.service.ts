import type { IMaintenanceDocument } from '../interfaces/maintenance'
import { issueRepository } from '../repositories/issue.repository'
import { maintenanceRepository } from '../repositories/maintenance.repository'
import { assetRepository } from '../repositories/asset.repository'
import { emitSocketEvent } from '../config/socket'
import { emailService } from './email.service'
import { BadRequestError, NotFoundError } from '../utils/errors'

function createHistoryEvent(type: string, title: string, description: string) {
  return {
    type,
    title,
    description,
    timestamp: new Date(),
  }
}

function serializeMaintenance(record: IMaintenanceDocument) {
  const payload = record.toObject ? record.toObject() : record
  return payload
}

export const maintenanceService = {
  async startInspection(issueId: string) {
    const issue = await issueRepository.findById(issueId)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }

    const existing = await maintenanceRepository.findByIssueId(issueId)
    if (existing) {
      return serializeMaintenance(existing)
    }

    const record = await maintenanceRepository.create({
      issueId,
      assetId: issue.asset,
      status: 'Inspection Started',
      history: [createHistoryEvent('Inspection Started', 'Inspection started', `Inspection started for issue ${issue.issueNumber}`)],
      deletedAt: null,
    })

    emitSocketEvent({
      namespace: '/issues',
      room: `issue:${issueId}`,
      event: 'maintenance:started',
      payload: { issueId, maintenance: serializeMaintenance(record), message: `Maintenance started for ${issue.issueNumber}` },
    })

    emitSocketEvent({
      namespace: '/dashboard',
      event: 'dashboard:notification',
      payload: {
        type: 'maintenance-started',
        title: 'Maintenance started',
        message: `${issue.issueNumber} inspection has begun`,
        issueId,
      },
    })

    if (issue.reporter) {
      await emailService.sendTemplated('maintenance-reminder', issue.reporter, {
        recipientName: issue.reporter,
        assetName: issue.asset?.toString() ?? 'your asset',
        actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/maintenance/${issueId}`,
      })
    }

    return serializeMaintenance(record)
  },

  async addNotes(issueId: string, notes: string) {
    const record = await this.getOrCreateRecord(issueId)
    if (!notes || !notes.trim()) {
      throw new BadRequestError('Maintenance notes are required')
    }

    const updated = await maintenanceRepository.updateById(record._id.toString(), {
      inspectionNotes: notes.trim(),
      history: [...record.history, createHistoryEvent('Notes Added', 'Notes added', 'Inspection notes were recorded')],
    })

    if (!updated) {
      throw new NotFoundError('Maintenance record not found')
    }

    return serializeMaintenance(updated)
  },

  async replaceParts(issueId: string, parts: string[]) {
    const record = await this.getOrCreateRecord(issueId)

    const updated = await maintenanceRepository.updateById(record._id.toString(), {
      parts,
      history: [...record.history, createHistoryEvent('Parts Replaced', 'Parts updated', 'Replacement parts were recorded')],
    })

    if (!updated) {
      throw new NotFoundError('Maintenance record not found')
    }

    return serializeMaintenance(updated)
  },

  async setCost(issueId: string, cost: number) {
    const record = await this.getOrCreateRecord(issueId)
    if (cost < 0) {
      throw new BadRequestError('Cost cannot be negative')
    }

    const updated = await maintenanceRepository.updateById(record._id.toString(), {
      cost,
      history: [...record.history, createHistoryEvent('Cost Updated', 'Cost updated', 'Maintenance cost was recorded')],
    })

    if (!updated) {
      throw new NotFoundError('Maintenance record not found')
    }

    return serializeMaintenance(updated)
  },

  async uploadEvidence(issueId: string, evidence: string[]) {
    const record = await this.getOrCreateRecord(issueId)

    const updated = await maintenanceRepository.updateById(record._id.toString(), {
      evidence,
      history: [...record.history, createHistoryEvent('Evidence Uploaded', 'Evidence uploaded', 'Evidence files were attached')],
    })

    if (!updated) {
      throw new NotFoundError('Maintenance record not found')
    }

    return serializeMaintenance(updated)
  },

  async completeMaintenance(issueId: string, payload: { completionDate: string; nextServiceDate: string; notes?: string }) {
    const record = await this.getOrCreateRecord(issueId)
    if (!record.inspectionNotes?.trim()) {
      throw new BadRequestError('Cannot resolve without maintenance notes')
    }

    const completionDate = new Date(payload.completionDate)
    const nextServiceDate = new Date(payload.nextServiceDate)

    if (Number.isNaN(completionDate.getTime()) || Number.isNaN(nextServiceDate.getTime())) {
      throw new BadRequestError('Completion date and next service date must be valid dates')
    }

    if (nextServiceDate < completionDate) {
      throw new BadRequestError('Next service date cannot be before completion date')
    }

    const updated = await maintenanceRepository.updateById(record._id.toString(), {
      completionDate,
      nextServiceDate,
      status: 'Resolved',
      history: [...record.history, createHistoryEvent('Maintenance Completed', 'Maintenance completed', 'Maintenance work was completed')],
    })

    if (!updated) {
      throw new NotFoundError('Maintenance record not found')
    }

    const issue = await issueRepository.findById(issueId)
    if (issue) {
      await issueRepository.updateById(issueId, { status: 'Resolved' })
    }

    const asset = await assetRepository.findById(record.assetId.toString())
    if (asset) {
      await assetRepository.updateById(asset._id.toString(), { status: 'Healthy' as any })
      emitSocketEvent({
        namespace: '/issues',
        room: `asset:${asset._id.toString()}`,
        event: 'asset:status-updated',
        payload: { assetId: asset._id.toString(), status: 'Healthy', message: `Asset ${asset.name} is healthy` },
      })
    }

    emitSocketEvent({
      namespace: '/issues',
      room: `issue:${issueId}`,
      event: 'maintenance:completed',
      payload: { issueId, maintenance: serializeMaintenance(updated), message: `Maintenance completed for ${issue?.issueNumber ?? issueId}` },
    })

    emitSocketEvent({
      namespace: '/dashboard',
      event: 'dashboard:notification',
      payload: {
        type: 'maintenance-completed',
        title: 'Maintenance completed',
        message: `${issue?.issueNumber ?? issueId} has been resolved`,
        issueId,
      },
    })

    if (issue?.reporter) {
      await emailService.sendTemplated('issue-resolved', issue.reporter, {
        recipientName: issue.reporter,
        issueNumber: issue.issueNumber,
        actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/issues/${issueId}`,
      })
    }

    return serializeMaintenance(updated)
  },

  async getOrCreateRecord(issueId: string) {
    const issue = await issueRepository.findById(issueId)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }

    const existing = await maintenanceRepository.findByIssueId(issueId)
    if (existing) {
      return existing
    }

    return maintenanceRepository.create({
      issueId,
      assetId: issue.asset,
      status: 'Inspection Started',
      history: [createHistoryEvent('Inspection Started', 'Inspection started', `Inspection started for issue ${issue.issueNumber}`)],
      deletedAt: null,
    })
  },
}
