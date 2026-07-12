import mongoose from 'mongoose'
import { AssetModel } from '../models/asset.model'
import { IssueModel } from '../models/issue.model'
import { MaintenanceModel } from '../models/maintenance.model'
import { buildCacheMeta, buildPaginationMeta, normalizePagination } from '../utils/dashboard-analytics'

function buildDefaultOverview() {
  return {
    cards: {
      totalAssets: 0,
      operationalAssets: 0,
      issuesToday: 0,
      criticalIssues: 0,
      maintenanceToday: 0,
      upcomingServices: 0,
      technicianWorkload: {
        assignedOpenIssues: 0,
        topTechnicians: [],
      },
      assetHealth: {
        healthScore: 0,
        healthyCount: 0,
        needsAttentionCount: 0,
        criticalCount: 0,
      },
    },
    problematicAssets: {
      items: [],
      pagination: { page: 1, perPage: 5, total: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    },
    monthlyReports: {
      items: [],
      pagination: { page: 1, perPage: 10, total: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    },
  }
}

async function safeCount<T>(operation: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await operation()
  } catch {
    return fallback
  }
}

export const dashboardService = {
  async getOverview(query: Record<string, string | undefined> = {}) {
    if (mongoose.connection.readyState !== 1) {
      return { ...buildDefaultOverview(), meta: buildCacheMeta(`dashboard-overview:${query.range ?? 'month'}`) }
    }

    const today = new Date()
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)

    const [totalAssets, operationalAssets, issuesToday, criticalIssues, maintenanceToday, upcomingServices, technicianWorkload, assetHealth, problematicAssets, monthlyReports] = await Promise.all([
      safeCount(() => AssetModel.countDocuments({ deletedAt: null }), 0),
      safeCount(() => AssetModel.countDocuments({ deletedAt: null, status: { $in: ['Healthy', 'Needs Attention'] } }), 0),
      safeCount(() => IssueModel.countDocuments({ deletedAt: null, createdAt: { $gte: startOfToday, $lt: endOfToday } }), 0),
      safeCount(() => IssueModel.countDocuments({ deletedAt: null, priority: 'Critical' }), 0),
      safeCount(() => MaintenanceModel.countDocuments({ deletedAt: null, createdAt: { $gte: startOfToday, $lt: endOfToday } }), 0),
      safeCount(() => MaintenanceModel.countDocuments({ deletedAt: null, nextServiceDate: { $gte: startOfToday, $lt: endOfToday } }), 0),
      safeCount(() => IssueModel.aggregate([
        { $match: { deletedAt: null, status: { $in: ['Reported', 'Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts'] } } },
        { $group: { _id: '$assignedTo', assignedOpenIssues: { $sum: 1 } } },
        { $sort: { assignedOpenIssues: -1 } },
        { $limit: 10 },
      ]), [] as Array<{ _id: string | null; assignedOpenIssues: number }>),
      safeCount(() => AssetModel.aggregate([
        { $match: { deletedAt: null } },
        { $group: { _id: null, healthyCount: { $sum: { $cond: [{ $eq: ['$status', 'Healthy'] }, 1, 0] } }, needsAttentionCount: { $sum: { $cond: [{ $eq: ['$status', 'Needs Attention'] }, 1, 0] } }, criticalCount: { $sum: { $cond: [{ $eq: ['$status', 'Critical'] }, 1, 0] } } } },
      ]), [] as Array<{ healthyCount: number; needsAttentionCount: number; criticalCount: number }>),
      safeCount(() => AssetModel.aggregate([
        { $match: { deletedAt: null } },
        { $project: { name: 1, status: 1, condition: 1, location: 1, issueCount: { $literal: 0 } } },
        { $sort: { status: 1, condition: 1 } },
        { $limit: 5 },
      ]), []),
      safeCount(() => IssueModel.aggregate([
        { $match: { deletedAt: null, createdAt: { $gte: new Date(today.getFullYear(), today.getMonth(), 1), $lt: new Date(today.getFullYear(), today.getMonth() + 1, 1) } } },
        { $group: { _id: { month: { $month: '$createdAt' } }, totalIssues: { $sum: 1 }, criticalIssues: { $sum: { $cond: [{ $eq: ['$priority', 'Critical'] }, 1, 0] } } } },
        { $sort: { '_id.month': 1 } },
      ]), []),
    ])

    const healthSummary = assetHealth[0] ?? { healthyCount: 0, needsAttentionCount: 0, criticalCount: 0 }
    const totalAssetsCount = totalAssets || 1
    const healthScore = Math.round(((healthSummary.healthyCount ?? 0) / totalAssetsCount) * 100)

    const cards = {
      totalAssets,
      operationalAssets,
      issuesToday,
      criticalIssues,
      maintenanceToday,
      upcomingServices,
      technicianWorkload: {
        assignedOpenIssues: technicianWorkload.reduce((sum, item) => sum + (item.assignedOpenIssues ?? 0), 0),
        topTechnicians: technicianWorkload.map((item) => ({ name: item._id ?? 'Unassigned', assignedOpenIssues: item.assignedOpenIssues ?? 0 })),
      },
      assetHealth: {
        healthScore,
        healthyCount: healthSummary.healthyCount ?? 0,
        needsAttentionCount: healthSummary.needsAttentionCount ?? 0,
        criticalCount: healthSummary.criticalCount ?? 0,
      },
    }

    return {
      cards,
      problematicAssets: {
        items: problematicAssets,
        pagination: { page: 1, perPage: 5, total: problematicAssets.length, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
      },
      monthlyReports: {
        items: monthlyReports,
        pagination: { page: 1, perPage: 10, total: monthlyReports.length, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
      },
      meta: buildCacheMeta(`dashboard-overview:${query.range ?? 'month'}`),
    }
  },

  async getProblematicAssets(query: Record<string, string | undefined> = {}) {
    if (mongoose.connection.readyState !== 1) {
      return {
        items: [],
        pagination: buildPaginationMeta(1, 10, 0),
        meta: buildCacheMeta(`dashboard-problematic-assets:default`),
      }
    }

    const { page, perPage } = normalizePagination(query.page, query.perPage)

    const items = await safeCount(() => AssetModel.aggregate([
      { $match: { deletedAt: null, status: { $in: ['Needs Attention', 'Critical'] } } },
      { $sort: { updatedAt: -1 } },
      { $skip: (page - 1) * perPage },
      { $limit: perPage },
      { $project: { _id: 1, name: 1, status: 1, condition: 1, location: 1, assignedTechnician: 1, updatedAt: 1 } },
    ]), [])

    const total = await safeCount(() => AssetModel.countDocuments({ deletedAt: null, status: { $in: ['Needs Attention', 'Critical'] } }), 0)

    return {
      items,
      pagination: buildPaginationMeta(page, perPage, total),
      meta: buildCacheMeta(`dashboard-problematic-assets:${page}:${perPage}`),
    }
  },

  async getMonthlyReports(query: Record<string, string | undefined> = {}) {
    if (mongoose.connection.readyState !== 1) {
      return {
        items: [],
        pagination: buildPaginationMeta(1, 10, 0),
        meta: buildCacheMeta(`dashboard-monthly-reports:default`),
      }
    }

    const { page, perPage } = normalizePagination(query.page, query.perPage)
    const year = Number.parseInt(query.year ?? new Date().getFullYear().toString(), 10)

    const items = await safeCount(() => IssueModel.aggregate([
      { $match: { deletedAt: null, createdAt: { $gte: new Date(year, 0, 1), $lt: new Date(year + 1, 0, 1) } } },
      { $group: { _id: { month: { $month: '$createdAt' } }, totalIssues: { $sum: 1 }, criticalIssues: { $sum: { $cond: [{ $eq: ['$priority', 'Critical'] }, 1, 0] } } } },
      { $sort: { '_id.month': 1 } },
      { $skip: (page - 1) * perPage },
      { $limit: perPage },
      { $project: { _id: 0, month: '$_id.month', totalIssues: 1, criticalIssues: 1 } },
    ]), [])

    const total = await safeCount(() => IssueModel.countDocuments({ deletedAt: null, createdAt: { $gte: new Date(year, 0, 1), $lt: new Date(year + 1, 0, 1) } }), 0)

    return {
      items,
      pagination: buildPaginationMeta(page, perPage, total),
      meta: buildCacheMeta(`dashboard-monthly-reports:${year}:${page}:${perPage}`),
    }
  },
}
