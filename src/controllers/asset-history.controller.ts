import type { Request, Response } from 'express'
import { assetService } from '../services/asset.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

function getAssetId(req: Request) {
  return Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
}

export const assetHistoryController = {
  listHistory: asyncHandler(async (req: Request, res: Response) => {
    const history = await assetService.getHistory(getAssetId(req))
    sendSuccess(res, history)
  }),

  appendHistory: asyncHandler(async (req: Request, res: Response) => {
    const history = await assetService.recordHistory(getAssetId(req), req.body.action, {
      actor: req.body.actor,
      issueId: req.body.issueId,
      notes: req.body.notes,
    })
    sendSuccess(res, history, 201)
  }),
}
