import type { Request, Response } from 'express'
import { issueService } from '../services/issue.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

function getIssueId(req: Request) {
  return Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
}

export const issueController = {
  createIssue: asyncHandler(async (req: Request, res: Response) => {
    const issue = await issueService.createIssue(req.body)
    sendSuccess(res, issue, 201)
  }),

  updateIssue: asyncHandler(async (req: Request, res: Response) => {
    const issue = await issueService.updateIssue(getIssueId(req), { ...req.body, actor: req.body.actor ?? req.body.assignedTo })
    sendSuccess(res, issue)
  }),

  deleteIssue: asyncHandler(async (req: Request, res: Response) => {
    const issue = await issueService.deleteIssue(getIssueId(req))
    sendSuccess(res, issue)
  }),

  assignIssue: asyncHandler(async (req: Request, res: Response) => {
    const issue = await issueService.assignIssue(getIssueId(req), req.body.assignedTo)
    sendSuccess(res, issue)
  }),

  getIssue: asyncHandler(async (req: Request, res: Response) => {
    const issue = await issueService.getIssue(getIssueId(req))
    sendSuccess(res, issue)
  }),

  listIssues: asyncHandler(async (req: Request, res: Response) => {
    const result = await issueService.listIssues(req.query as Record<string, string>)
    sendSuccess(res, result)
  }),
}
