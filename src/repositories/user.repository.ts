import type { IUserDocument, UserRole } from '../interfaces/user'
import { UserModel } from '../models/user.model'

interface UserCreateInput {
  name: string
  email: string
  passwordHash: string
  role: UserRole
}

export const userRepository = {
  async create(input: UserCreateInput): Promise<IUserDocument> {
    return UserModel.create(input)
  },

  async findByEmail(email: string, includePasswordHash = false): Promise<IUserDocument | null> {
    const query = UserModel.findOne({ email })
    if (includePasswordHash) {
      query.select('+passwordHash')
    }
    return query.exec()
  },

  async findById(id: string): Promise<IUserDocument | null> {
    return UserModel.findById(id).exec()
  },

  async updatePassword(userId: string, passwordHash: string): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(
      userId,
      {
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpires: null,
        refreshTokens: [],
      },
      { new: true },
    ).select('+passwordHash')
  },

  async setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: expiresAt,
    }).exec()
  },

  async findByPasswordResetToken(tokenHash: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } }).select('+passwordHash').exec()
  },

  async addRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $push: {
        refreshTokens: { tokenHash, expiresAt },
      },
    }).exec()
  },

  async findByRefreshToken(tokenHash: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ 'refreshTokens.tokenHash': tokenHash, 'refreshTokens.expiresAt': { $gt: new Date() } }).exec()
  },

  async replaceRefreshToken(userId: string, oldTokenHash: string, newTokenHash: string, expiresAt: Date): Promise<void> {
    await UserModel.updateOne(
      { _id: userId, 'refreshTokens.tokenHash': oldTokenHash },
      {
        $set: {
          'refreshTokens.$.tokenHash': newTokenHash,
          'refreshTokens.$.expiresAt': expiresAt,
        },
      },
    ).exec()
  },

  async removeRefreshToken(userId: string, tokenHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: { tokenHash } },
    }).exec()
  },

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, { refreshTokens: [] }).exec()
  },
}
