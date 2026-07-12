import type { Request, Response } from 'express'
import { env } from '../config/environment'
import { authService } from '../services/auth.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'
import { UnauthorizedError } from '../utils/errors'

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'strict' as const,
  maxAge: env.REFRESH_TOKEN_EXPIRES_IN_MS,
  domain: env.COOKIE_DOMAIN || undefined,
  path: '/api/v1/auth',
}

function setRefreshTokenCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, refreshCookieOptions)
}

function clearRefreshTokenCookie(res: Response) {
  res.clearCookie('refreshToken', { ...refreshCookieOptions, maxAge: 0 })
}

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body)
    setRefreshTokenCookie(res, result.refreshToken)
    sendSuccess(res, { accessToken: result.accessToken, user: result.user }, 201)
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body)
    setRefreshTokenCookie(res, result.refreshToken)
    sendSuccess(res, { accessToken: result.accessToken, user: result.user }, 200)
  }),

  refreshToken: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken
    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token cookie is missing')
    }

    const result = await authService.refreshSession(refreshToken)
    setRefreshTokenCookie(res, result.refreshToken)
    sendSuccess(res, { accessToken: result.accessToken, user: result.user })
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken
    if (refreshToken) {
      await authService.logout(refreshToken)
    }

    clearRefreshTokenCookie(res)
    sendSuccess(res, { message: 'Logged out successfully' })
  }),

  getCurrentUser: asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.sub ?? ''
    const user = await authService.getProfile(userId)
    sendSuccess(res, { user })
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const response = { message: 'If the account exists, a password reset link has been sent.' }
    const resetToken = await authService.initiatePasswordReset(req.body.email)
    if (resetToken && env.NODE_ENV !== 'production') {
      Object.assign(response, { resetToken })
    }
    sendSuccess(res, response)
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body
    const result = await authService.resetPassword(token, password)
    setRefreshTokenCookie(res, result.refreshToken)
    sendSuccess(res, { accessToken: result.accessToken, user: result.user })
  }),

  adminCheck: asyncHandler(async (_req: Request, res: Response) => {
    sendSuccess(res, { message: 'Admin access granted' })
  }),
}
