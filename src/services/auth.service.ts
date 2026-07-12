import bcrypt from 'bcryptjs'
import { env } from '../config/environment'
import type { IUserDocument, UserRole } from '../interfaces/user'
import { userRepository } from '../repositories/user.repository'
import { ConflictError, NotFoundError, UnauthorizedError } from '../utils/errors'
import {
  createAccessToken,
  createPasswordResetToken,
  createRefreshToken,
  hashToken,
} from './token.service'
import { emailService } from './email.service'

export interface RegisterInput {
  name: string
  email: string
  password: string
  role?: UserRole
}

export interface LoginInput {
  email: string
  password: string
}

export interface AuthUserSummary {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  user: AuthUserSummary
}

function toAuthUserSummary(user: IUserDocument): AuthUserSummary {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive ?? true,
  }
}

function buildAuthTokens(user: IUserDocument): Promise<AuthTokens> {
  const accessToken = createAccessToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  })

  const refreshToken = createRefreshToken()
  const refreshTokenHash = hashToken(refreshToken)
  const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_IN_MS)

  return userRepository
    .addRefreshToken(user._id.toString(), refreshTokenHash, expiresAt)
    .then(() => ({ accessToken, refreshToken, user: toAuthUserSummary(user) }))
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthTokens> {
    const normalizedEmail = input.email.trim().toLowerCase()
    const existingUser = await userRepository.findByEmail(normalizedEmail)

    if (existingUser) {
      throw new ConflictError('An account already exists for that email')
    }

    const passwordHash = await bcrypt.hash(input.password, 12)
    const user = await userRepository.create({
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: input.role ?? 'Technician',
    })

    return buildAuthTokens(user)
  },

  async login(input: LoginInput): Promise<AuthTokens> {
    const normalizedEmail = input.email.trim().toLowerCase()
    const user = await userRepository.findByEmail(normalizedEmail, true)

    if (!user) {
      throw new UnauthorizedError('Invalid credentials')
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash)
    if (!passwordMatches || !user.isActive) {
      throw new UnauthorizedError('Invalid credentials')
    }

    return buildAuthTokens(user)
  },

  async refreshSession(refreshToken: string): Promise<AuthTokens> {
    const hashedToken = hashToken(refreshToken)
    const user = await userRepository.findByRefreshToken(hashedToken)
    if (!user) {
      throw new UnauthorizedError('Invalid refresh token')
    }

    const accessToken = createAccessToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    })

    const nextRefreshToken = createRefreshToken()
    const nextTokenHash = hashToken(nextRefreshToken)
    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_IN_MS)
    await userRepository.replaceRefreshToken(user._id.toString(), hashedToken, nextTokenHash, expiresAt)

    return {
      accessToken,
      refreshToken: nextRefreshToken,
      user: toAuthUserSummary(user),
    }
  },

  async logout(refreshToken: string): Promise<void> {
    const hashedToken = hashToken(refreshToken)
    const user = await userRepository.findByRefreshToken(hashedToken)
    if (user) {
      await userRepository.removeRefreshToken(user._id.toString(), hashedToken)
    }
  },

  async getProfile(userId: string): Promise<AuthUserSummary> {
    const user = await userRepository.findById(userId)
    if (!user) {
      throw new NotFoundError('User not found')
    }
    return toAuthUserSummary(user)
  },

  async initiatePasswordReset(email: string): Promise<string | null> {
    const normalizedEmail = email.trim().toLowerCase()
    const user = await userRepository.findByEmail(normalizedEmail)
    if (!user || !user.isActive) {
      return null
    }

    const resetToken = createPasswordResetToken()
    const resetTokenHash = hashToken(resetToken)
    const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_EXPIRES_IN_MS)
    await userRepository.setPasswordResetToken(user._id.toString(), resetTokenHash, expiresAt)

    await emailService.sendTemplated('forgot-password', user.email, {
      recipientName: user.name,
      actionUrl: `${process.env.PUBLIC_BASE_URL ?? 'http://localhost:5173'}/reset-password?token=${resetToken}`,
    })

    return resetToken
  },

  async resetPassword(token: string, newPassword: string): Promise<AuthTokens> {
    const tokenHash = hashToken(token)
    const user = await userRepository.findByPasswordResetToken(tokenHash)
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid or expired reset token')
    }

    const passwordHash = await bcrypt.hash(newPassword, 12)
    await userRepository.updatePassword(user._id.toString(), passwordHash)
    await userRepository.revokeAllRefreshTokens(user._id.toString())

    const accessToken = createAccessToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    })

    const refreshToken = createRefreshToken()
    const refreshTokenHash = hashToken(refreshToken)
    const refreshExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_IN_MS)
    await userRepository.addRefreshToken(user._id.toString(), refreshTokenHash, refreshExpiresAt)

    await emailService.sendTemplated('reset-password', user.email, {
      recipientName: user.name,
    })

    return {
      accessToken,
      refreshToken,
      user: toAuthUserSummary(user),
    }
  },
}
