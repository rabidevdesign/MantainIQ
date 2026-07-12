import http from 'node:http'
import dotenv from 'dotenv'
import app from './app'
import { connectDatabase } from './config/database'
import { env } from './config/environment'
import { logger } from './utils/logger'
import { initializeSocket } from './config/socket'

dotenv.config()

const server = http.createServer(app)

void (async () => {
  await connectDatabase()
  const io = initializeSocket(server)
  server.listen(env.PORT, () => {
    logger.info(`MaintainIQ API running on port ${env.PORT}`)
    const transports = io.engine.opts.transports ?? ['polling', 'websocket']
    logger.info(`Socket.IO ready: ${transports.join(', ')}`)
  })
})()
