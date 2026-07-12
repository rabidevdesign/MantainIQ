import type { Request, Response } from 'express'
import { dashboardService } from '../services/dashboard.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

export const dashboardController = {
  overview: asyncHandler(async (req: Request, res: Response) => {
    const result = await dashboardService.getOverview(req.query as Record<string, string | undefined>)
    sendSuccess(res, result)
  }),

  problematicAssets: asyncHandler(async (req: Request, res: Response) => {
    const result = await dashboardService.getProblematicAssets(req.query as Record<string, string | undefined>)
    sendSuccess(res, result)
  }),

  monthlyReports: asyncHandler(async (req: Request, res: Response) => {
    const result = await dashboardService.getMonthlyReports(req.query as Record<string, string | undefined>)
    sendSuccess(res, result)
  }),
}
