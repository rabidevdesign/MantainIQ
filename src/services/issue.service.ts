import type { IIssue, IIssueDocument, IssuePriority, IssueStatus } from '../interfaces/issue'
import { assetRepository } from '../repositories/asset.repository'
import { issueRepository } from '../repositories/issue.repository'
import { emitSocketEvent } from '../config/socket'
import { emailService } from './email.service'
import { NotFoundError, BadRequestError } from '../utils/errors'
import { canTransitionIssueStatus, canUpdateIssue, isClosedIssue } from '../utils/issue-workflow'

function createHistoryEvent(type: IIssueDocument['history'][number]['type'], title: string, description: string) {
  return {
    type,
    title,
    description,
    timestamp: new Date(),
  }
}

function generateIssueNumber() {
  const prefix = 'ISS'
  const date = new Date()
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const random = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${stamp}-${random}`
}

function serializeIssue(issue: IIssueDocument) {
  const payload = issue.toObject ? issue.toObject() : issue
  return {
    ...payload,
    highlighted: payload.priority === 'Critical',
  }
}

export const issueService = {
  async createIssue(data: Omit<IIssue, 'history' | 'issueNumber' | 'deletedAt' | 'status'> & { status?: IssueStatus }) {
    const asset = await assetRepository.findById(data.asset.toString())
    if (!asset) {
      throw new NotFoundError('Asset not found')
    }

    let issueNumber = generateIssueNumber()
    while (await issueRepository.findByIssueNumber(issueNumber)) {
      issueNumber = generateIssueNumber()
    }

    const issue = await issueRepository.create({
      ...data,
      issueNumber,
      status: data.status ?? 'Reported',
      history: [
        createHistoryEvent('Issue Reported', 'Issue reported', `Issue ${issueNumber} was reported for ${asset.name}`),
      ],
      deletedAt: null,
    })

    await assetRepository.updateById(asset._id.toString(), { status: 'Issue Reported' as any })

    emitSocketEvent({
      namespace: '/issues',
      room: `issue:${issue._id.toString()}`,
      event: 'issue:created',
      payload: { issue: serializeIssue(issue), message: `Issue ${issue.issueNumber} reported` },
    })

    emitSocketEvent({
      namespace: '/dashboard',
      event: 'dashboard:notification',
      payload: {
        type: 'issue-created',
        title: 'New issue reported',
        message: `${issue.issueNumber} was reported for ${asset.name}`,
        issueId: issue._id.toString(),
      },
    })

    if (data.reporter) {
      await emailService.sendTemplated('issue-assigned', data.reporter, {
        recipientName: data.reporter,
        issueNumber: issue.issueNumber,
        issueTitle: issue.title,
        actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/issues/${issue._id.toString()}`,
      })
    }

    return serializeIssue(issue)
  },

  async updateIssue(id: string, data: Partial<IIssue> & { actor?: string }) {
    const issue = await issueRepository.findById(id)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }

    if (isClosedIssue(issue.status)) {
      throw new BadRequestError('Closed issues cannot be edited')
    }

    if (!canUpdateIssue(issue.status, issue.assignedTo, data.actor)) {
      throw new BadRequestError('Only the assigned technician can update this issue')
    }

    const updates: Partial<IIssue> & { actor?: string } = { ...data }
    delete updates.history
    delete updates.issueNumber
    delete updates.deletedAt
    delete updates.actor

    if (data.status && data.status !== issue.status) {
      if (!canTransitionIssueStatus(issue.status, data.status)) {
        throw new BadRequestError(`Invalid status transition from ${issue.status} to ${data.status}`)
      }
      updates.status = data.status
    }

    const updatedIssue = await issueRepository.updateById(id, updates)
    if (!updatedIssue) {
      throw new NotFoundError('Issue not found')
    }

    const historyEvent = createHistoryEvent('Issue Updated', 'Issue updated', `Issue ${updatedIssue.issueNumber} was updated`)
    await issueRepository.updateById(id, { history: [...updatedIssue.history, historyEvent] })

    const serializedIssue = serializeIssue(updatedIssue)

    emitSocketEvent({
      namespace: '/issues',
      room: `issue:${id}`,
      event: 'issue:updated',
      payload: { issue: serializedIssue, message: `Issue ${updatedIssue.issueNumber} updated` },
    })

    emitSocketEvent({
      namespace: '/dashboard',
      event: 'dashboard:notification',
      payload: {
        type: 'issue-updated',
        title: 'Issue updated',
        message: `${updatedIssue.issueNumber} changed status to ${updatedIssue.status}`,
        issueId: id,
      },
    })

    if (updatedIssue.reporter && updates.status === 'Resolved') {
      await emailService.sendTemplated('issue-resolved', updatedIssue.reporter, {
        recipientName: updatedIssue.reporter,
        issueNumber: updatedIssue.issueNumber,
        actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/issues/${id}`,
      })
    }

    return serializedIssue
  },

  async deleteIssue(id: string) {
    const issue = await issueRepository.softDelete(id)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }

    const historyEvent = createHistoryEvent('Issue Deleted', 'Issue deleted', `Issue ${issue.issueNumber} was deleted`)
    await issueRepository.updateById(issue._id.toString(), { history: [...issue.history, historyEvent] })
    return serializeIssue(issue)
  },

  async assignIssue(id: string, assignedTo: string) {
    const issue = await issueRepository.findById(id)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }

    const updatedIssue = await issueRepository.updateById(id, { assignedTo, status: 'Assigned' as IssueStatus })
    if (!updatedIssue) {
      throw new NotFoundError('Issue not found')
    }

    const historyEvent = createHistoryEvent('Issue Assigned', 'Issue assigned', `Issue ${updatedIssue.issueNumber} was assigned to ${assignedTo}`)
    await issueRepository.updateById(id, { history: [...updatedIssue.history, historyEvent] })

    const serializedIssue = serializeIssue(updatedIssue)

    emitSocketEvent({
      namespace: '/issues',
      room: `issue:${id}`,
      event: 'issue:assigned',
      payload: { issue: serializedIssue, assignedTo, message: `Issue ${updatedIssue.issueNumber} assigned` },
    })

    emitSocketEvent({
      namespace: '/dashboard',
      event: 'dashboard:notification',
      payload: {
        type: 'issue-assigned',
        title: 'Issue assigned',
        message: `${updatedIssue.issueNumber} assigned to ${assignedTo}`,
        issueId: id,
      },
      userId: assignedTo,
    })

    if (updatedIssue.reporter) {
      await emailService.sendTemplated('issue-assigned', updatedIssue.reporter, {
        recipientName: updatedIssue.reporter,
        issueNumber: updatedIssue.issueNumber,
        issueTitle: updatedIssue.title,
        actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/issues/${id}`,
      })
    }

    return serializedIssue
  },

  async getIssue(id: string) {
    const issue = await issueRepository.findById(id)
    if (!issue) {
      throw new NotFoundError('Issue not found')
    }
    return serializeIssue(issue)
  },

  async listIssues(query: {
    page?: number
    perPage?: number
    search?: string
    priority?: IssuePriority
    status?: IssueStatus
    asset?: string
    reporter?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
  }) {
    const page = Math.max(1, query.page ?? 1)
    const perPage = Math.min(100, Math.max(1, query.perPage ?? 20))

    const result = await issueRepository.list(
      {
        query: query.search,
        priority: query.priority,
        status: query.status,
        asset: query.asset,
        reporter: query.reporter,
      },
      { page, perPage },
      { sortBy: query.sortBy ?? 'createdAt', sortOrder: query.sortOrder === 'asc' ? 'asc' : 'desc' },
    )

    return {
      ...result,
      items: result.items.map((issue) => serializeIssue(issue)),
    }
  },
}
