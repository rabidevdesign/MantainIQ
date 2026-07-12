import type { Document, Types } from 'mongoose'

export type UserRole = 'Admin' | 'Technician' | 'Supervisor'

export interface IRefreshToken {
  tokenHash: string
  expiresAt: Date
}

export interface IUser {
  name: string
  email: string
  passwordHash: string
  role: UserRole
  isActive?: boolean
  refreshTokens?: IRefreshToken[]
  passwordResetTokenHash?: string | null
  passwordResetExpires?: Date | null
  createdAt?: Date
  updatedAt?: Date
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId
}
