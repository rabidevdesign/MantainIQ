import { Schema, model } from 'mongoose'
import type { IUserDocument } from '../interfaces/user'

const refreshTokenSchema = new Schema(
  {
    tokenHash: { type: String, required: true, select: false },
    expiresAt: { type: Date, required: true },
  },
  { _id: false },
)

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['Admin', 'Technician', 'Supervisor'], default: 'Technician' },
    isActive: { type: Boolean, default: true },
    refreshTokens: { type: [refreshTokenSchema], default: [] },
    passwordResetTokenHash: { type: String, select: false, default: null },
    passwordResetExpires: { type: Date, default: null },
  },
  { timestamps: true },
)

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const cleaned = ret as unknown as Record<string, unknown>
    delete cleaned.passwordHash
    delete cleaned.passwordResetTokenHash
    delete cleaned.passwordResetExpires
    delete cleaned.refreshTokens
    return cleaned
  },
})

export const UserModel = model<IUserDocument>('User', userSchema)
