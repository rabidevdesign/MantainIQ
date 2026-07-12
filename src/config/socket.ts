import type { Server as HttpServer } from 'node:http'
import jwt from 'jsonwebtoken'
import { Server as SocketIOServer, type Namespace, type Socket } from 'socket.io'
import { env } from './environment'
import { logger } from '../utils/logger'

interface SocketUser {
  sub: string
  role: string
  email: string
}

type AuthenticatedSocket = Socket & {
  data: Socket['data'] & { user?: SocketUser }
}

interface SocketEventOptions {
  namespace?: string
  room?: string | string[]
  userId?: string
  role?: string
  event: string
  payload: unknown
}

let socketServer: SocketIOServer | null = null

function parseOrigins(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function authenticateSocket(socket: AuthenticatedSocket, next: (err?: Error) => void) {
  const authToken = socket.handshake.auth?.token
  const headerToken = socket.handshake.headers.authorization
  const queryToken = socket.handshake.query?.token
  const token = typeof authToken === 'string'
    ? authToken
    : typeof headerToken === 'string'
      ? headerToken.replace(/^Bearer\s+/i, '')
      : typeof queryToken === 'string'
        ? queryToken
        : ''

  if (!token) {
    next(new Error('Authentication token missing'))
    return
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as SocketUser
    socket.data.user = payload
    next()
  } catch (error) {
    logger.warn('Socket authentication failed', { error: error instanceof Error ? error.message : String(error) })
    next(new Error('Authentication failed'))
  }
}

function registerNamespace(io: SocketIOServer, namespacePath: string): Namespace {
  const namespace = io.of(namespacePath)

  namespace.use((socket, next) => authenticateSocket(socket as AuthenticatedSocket, next))

  namespace.on('connection', (socket) => {
    const user = socket.data.user
    socket.emit('connected', {
      status: 'connected',
      namespace: namespacePath,
      user: user ? { sub: user.sub, role: user.role, email: user.email } : null,
    })

    if (user) {
      void socket.join(`user:${user.sub}`)
      void socket.join(`role:${user.role}`)
    }

    socket.on('join-room', (room: unknown) => {
      if (typeof room === 'string' && room.trim()) {
        void socket.join(room)
      }
    })

    socket.on('leave-room', (room: unknown) => {
      if (typeof room === 'string' && room.trim()) {
        void socket.leave(room)
      }
    })

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected from ${namespacePath}`, { reason, userId: user?.sub })
    })
  })

  return namespace
}

export function initializeSocket(server: HttpServer) {
  socketServer = new SocketIOServer(server, {
    cors: {
      origin: parseOrigins(env.CORS_ORIGIN),
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true,
    pingTimeout: 20000,
    pingInterval: 25000,
  })

  registerNamespace(socketServer, '/')
  registerNamespace(socketServer, '/dashboard')
  registerNamespace(socketServer, '/issues')

  return socketServer
}

export function emitSocketEvent({ namespace = '/', room, userId, role, event, payload }: SocketEventOptions) {
  if (!socketServer) {
    return
  }

  const namespacePath = namespace.startsWith('/') ? namespace : `/${namespace}`
  const targetNamespace = socketServer.of(namespacePath)

  if (room) {
    const rooms = Array.isArray(room) ? room : [room]
    rooms.forEach((entry) => {
      targetNamespace.to(entry).emit(event, payload)
    })
  }

  if (userId) {
    targetNamespace.to(`user:${userId}`).emit(event, payload)
  }

  if (role) {
    targetNamespace.to(`role:${role}`).emit(event, payload)
  }

  if (!room && !userId && !role) {
    targetNamespace.emit(event, payload)
  }
}
