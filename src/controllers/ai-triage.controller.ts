import type { Request, Response } from 'express'
import { aiTriageService } from '../services/ai-triage.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

export const aiTriageController = {
  generate: asyncHandler(async (req: Request, res: Response) => {
    const result = await aiTriageService.generateTriage(req.body)
    sendSuccess(res, result, 200)
  }),
}
