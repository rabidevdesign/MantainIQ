import dotenv from 'dotenv'
import { parseDuration } from '../helpers/time'

dotenv.config()

const getEnv = (key: string, fallback = ''): string => process.env[key] ?? fallback

function requireEnv(key: string, fallback = '') {
  const value = getEnv(key, fallback)
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const env = {
  NODE_ENV: getEnv('NODE_ENV', 'development'),
  PORT: Number(getEnv('PORT', '5000')),
  MONGO_URI: requireEnv('MONGO_URI', 'mongodb://127.0.0.1:27017/maintainiq'),
  JWT_SECRET: requireEnv('JWT_SECRET', 'development-secret'),
  JWT_EXPIRES_IN: getEnv('JWT_EXPIRES_IN', '15m'),
  REFRESH_TOKEN_EXPIRES_IN: getEnv('REFRESH_TOKEN_EXPIRES_IN', '30d'),
  REFRESH_TOKEN_EXPIRES_IN_MS: parseDuration(getEnv('REFRESH_TOKEN_EXPIRES_IN', '30d')),
  PASSWORD_RESET_EXPIRES_IN: getEnv('PASSWORD_RESET_EXPIRES_IN', '1h'),
  PASSWORD_RESET_EXPIRES_IN_MS: parseDuration(getEnv('PASSWORD_RESET_EXPIRES_IN', '1h')),
  COOKIE_SECURE: getEnv('COOKIE_SECURE', 'false') === 'true',
  COOKIE_DOMAIN: getEnv('COOKIE_DOMAIN', ''),
  CORS_ORIGIN: getEnv('CORS_ORIGIN', 'http://localhost:5173'),
  CLOUDINARY_CLOUD_NAME: getEnv('CLOUDINARY_CLOUD_NAME', ''),
  CLOUDINARY_API_KEY: getEnv('CLOUDINARY_API_KEY', ''),
  CLOUDINARY_API_SECRET: getEnv('CLOUDINARY_API_SECRET', ''),
  SMTP_HOST: getEnv('SMTP_HOST', ''),
  SMTP_PORT: Number(getEnv('SMTP_PORT', '587')),
  SMTP_USER: getEnv('SMTP_USER', ''),
  SMTP_PASS: getEnv('SMTP_PASS', ''),
  SMTP_FROM: getEnv('SMTP_FROM', 'no-reply@maintainiq.local'),
  PUBLIC_BASE_URL: getEnv('PUBLIC_BASE_URL', 'http://localhost:5173'),
} as const
