import type { NextFunction, Request, Response } from 'express'
import { body, param, query } from 'express-validator'
import mongoSanitize from 'express-mongo-sanitize'
import xss from 'xss'

export function sanitizeInput(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === 'object') {
    req.body = JSON.parse(JSON.stringify(req.body))
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'string') {
        req.body[key] = xss(value)
      }
    }
  }

  if (req.query && typeof req.query === 'object') {
    for (const [key, value] of Object.entries(req.query)) {
      if (typeof value === 'string') {
        req.query[key] = xss(value)
      }
    }
  }

  next()
}

export const mongoSanitizeMiddleware = mongoSanitize()

export const idParamValidator = [param('id').isMongoId().withMessage('Invalid id')]
export const paginationQueryValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('perPage').optional().isInt({ min: 1, max: 100 }).withMessage('Per page must be between 1 and 100'),
]
export const safeStringBodyValidator = (field: string) => body(field).trim().isString().isLength({ max: 2000 }).withMessage(`${field} is invalid`)
