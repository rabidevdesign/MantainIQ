import type { FilterQuery } from 'mongoose'
import { IssueModel } from '../models/issue.model'
import type { IIssueDocument, IssuePriority, IssueStatus } from '../interfaces/issue'

export interface IssueFilter {
  query?: string
  priority?: IssuePriority
  status?: IssueStatus
  asset?: string
  reporter?: string
}

export interface PaginationOptions {
  page: number
  perPage: number
}

export interface SortingOptions {
  sortBy: string
  sortOrder: 'asc' | 'desc'
}

export const issueRepository = {
  async create(input: Partial<IIssueDocument>): Promise<IIssueDocument> {
    return IssueModel.create(input)
  },

  async findById(id: string): Promise<IIssueDocument | null> {
    return IssueModel.findOne({ _id: id, deletedAt: null }).exec()
  },

  async findByIssueNumber(issueNumber: string): Promise<IIssueDocument | null> {
    return IssueModel.findOne({ issueNumber }).exec()
  },

  async updateById(id: string, data: Partial<IIssueDocument>): Promise<IIssueDocument | null> {
    return IssueModel.findOneAndUpdate({ _id: id, deletedAt: null }, data, { new: true }).exec()
  },

  async softDelete(id: string): Promise<IIssueDocument | null> {
    return IssueModel.findOneAndUpdate({ _id: id, deletedAt: null }, { deletedAt: new Date() }, { new: true }).exec()
  },

  async list(filter: IssueFilter, pagination: PaginationOptions, sorting: SortingOptions) {
    const query: FilterQuery<IIssueDocument> = { deletedAt: null }

    if (filter.query) {
      query.$or = [
        { title: { $regex: filter.query, $options: 'i' } },
        { description: { $regex: filter.query, $options: 'i' } },
        { issueNumber: { $regex: filter.query, $options: 'i' } },
        { reporter: { $regex: filter.query, $options: 'i' } },
      ]
    }

    if (filter.priority) {
      query.priority = filter.priority
    }

    if (filter.status) {
      query.status = filter.status
    }

    if (filter.asset) {
      query.asset = filter.asset
    }

    if (filter.reporter) {
      query.reporter = filter.reporter
    }

    const sort: Record<string, 1 | -1> = {
      [sorting.sortBy]: sorting.sortOrder === 'asc' ? 1 : -1,
    }

    const issues = await IssueModel.find(query)
      .sort(sort)
      .skip((pagination.page - 1) * pagination.perPage)
      .limit(pagination.perPage)
      .exec()

    const total = await IssueModel.countDocuments(query).exec()

    return {
      items: issues,
      total,
      page: pagination.page,
      perPage: pagination.perPage,
      totalPages: Math.ceil(total / pagination.perPage),
    }
  },
}
