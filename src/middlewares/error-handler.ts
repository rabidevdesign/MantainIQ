import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express'
import { AppError } from '../utils/errors'
import { logger } from '../utils/logger'

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError('Resource not found', 404))
}

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  logger.error('Unhandled error', { path: req.originalUrl, error: error instanceof Error ? error.message : String(error) })
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ success: false, message: error.message })
    return
  }

  res.status(500).json({ success: false, message: 'Internal server error' })
}
