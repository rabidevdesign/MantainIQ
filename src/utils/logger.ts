import { env } from '../config/environment'

function formatMessage(message: string, meta?: unknown) {
  if (!meta) return message
  return `${message} ${JSON.stringify(meta)}`
}

export const logger = {
  info(message: string, meta?: unknown) {
    if (env.NODE_ENV !== 'test') console.info(formatMessage(message, meta))
  },
  warn(message: string, meta?: unknown) {
    if (env.NODE_ENV !== 'test') console.warn(formatMessage(message, meta))
  },
  error(message: string, meta?: unknown) {
    if (env.NODE_ENV !== 'test') console.error(formatMessage(message, meta))
  },
}
