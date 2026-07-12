import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/environment'
import type { ITokenPayload } from '../interfaces/token'

export function createAccessToken(payload: ITokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  })
}

export function verifyAccessToken(token: string): ITokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as ITokenPayload
}

export function createRefreshToken() {
  return crypto.randomBytes(64).toString('hex')
}

export function createPasswordResetToken() {
  return crypto.randomBytes(32).toString('hex')
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex')
}
