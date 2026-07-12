import type { NextFunction, Request, Response } from 'express'
import { validationResult } from 'express-validator'
import { BadRequestError } from '../utils/errors'

export function validateRequest(req: Request, _res: Response, next: NextFunction) {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    const firstError = errors.array({ onlyFirstError: true })[0]
    next(new BadRequestError(firstError?.msg ?? 'Validation failed'))
    return
  }
  next()
}
