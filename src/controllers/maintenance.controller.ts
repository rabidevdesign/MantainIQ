import type { Request, Response } from 'express'
import { maintenanceService } from '../services/maintenance.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

function getIssueId(req: Request) {
  return Array.isArray(req.params.issueId) ? req.params.issueId[0] : req.params.issueId
}

export const maintenanceController = {
  startInspection: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.startInspection(getIssueId(req))
    sendSuccess(res, record, 201)
  }),

  addNotes: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.addNotes(getIssueId(req), req.body.notes)
    sendSuccess(res, record)
  }),

  replaceParts: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.replaceParts(getIssueId(req), req.body.parts)
    sendSuccess(res, record)
  }),

  setCost: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.setCost(getIssueId(req), req.body.cost)
    sendSuccess(res, record)
  }),

  uploadEvidence: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.uploadEvidence(getIssueId(req), req.body.evidence)
    sendSuccess(res, record)
  }),

  completeMaintenance: asyncHandler(async (req: Request, res: Response) => {
    const record = await maintenanceService.completeMaintenance(getIssueId(req), req.body)
    sendSuccess(res, record)
  }),
}
