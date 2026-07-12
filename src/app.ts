import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import swaggerUi from 'swagger-ui-express'
import { env } from './config/environment'
import { errorHandler, notFoundHandler } from './middlewares/error-handler'
import { requestLogger } from './middlewares/request-logger'
import { mongoSanitizeMiddleware, sanitizeInput } from './middlewares/security'
import { router as healthRouter } from './routes/health'
import { authRouter } from './routes/auth'
import { assetRouter } from './routes/asset'
import { issueRouter } from './routes/issue'
import { maintenanceRouter } from './routes/maintenance'
import { assetHistoryRouter } from './routes/asset-history'
import { aiTriageRouter } from './routes/ai-triage'
import { dashboardRouter } from './routes/dashboard'
import { cloudinaryRouter } from './routes/cloudinary'
import { swaggerSpec } from './docs/swagger'
import { assetService } from './services/asset.service'
import { asyncHandler } from './utils/async-handler'

const app = express()

app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", 'https://res.cloudinary.com'],
      objectSrc: ["'none'"],
    },
  },
}))
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}))
app.use(cookieParser())
app.use(morgan('combined'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(mongoSanitizeMiddleware)
app.use(sanitizeInput)
app.use(requestLogger)

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ success: false, message: 'Too many requests' })
  },
})
app.use(limiter)

app.get('/health', (_, res) => {
  res.status(200).json({ status: 'ok', service: 'maintainiq' })
})
app.get('/public/assets/:id', asyncHandler(async (req, res) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
  const asset = await assetService.getPublicAsset(id)
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.status(200).json(asset)
}))
app.use('/api/v1/health', healthRouter)
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/assets', assetRouter)
app.use('/api/v1/assets', assetHistoryRouter)
app.use('/api/v1/issues', issueRouter)
app.use('/api/v1/maintenance', maintenanceRouter)
app.use('/api/v1/ai', aiTriageRouter)
app.use('/api/v1', dashboardRouter)
app.use('/api/v1/media', cloudinaryRouter)
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec as object))

app.use(notFoundHandler)
app.use(errorHandler)

export default app
