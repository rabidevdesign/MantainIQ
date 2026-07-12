import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/environment'
import { UnauthorizedError } from '../utils/errors'
import { asyncHandler } from '../utils/async-handler'

interface JwtPayload {
  sub: string
  role: string
  email: string
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    throw new UnauthorizedError('Authentication token is missing')
  }

  const token = header.split(' ')[1]
  const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload
  req.user = payload
  next()
})

export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new UnauthorizedError('Insufficient permissions'))
      return
    }
    next()
  }
}
