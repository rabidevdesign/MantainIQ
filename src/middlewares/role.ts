import type { NextFunction, Request, Response } from 'express'
import { ForbiddenError } from '../utils/errors'

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new ForbiddenError('Role access denied'))
      return
    }
    next()
  }
}
