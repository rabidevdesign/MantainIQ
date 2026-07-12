import { Router } from 'express'
import { authenticate, authorize } from '../middlewares/auth'
import { validateRequest } from '../middlewares/validation'
import { emailValidator, nameValidator, passwordValidator, resetTokenValidator, roleValidator } from '../validators/common'
import { authController } from '../controllers/auth.controller'

export const authRouter = Router()

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name: { type: string, example: Ada Lovelace }
 *               email: { type: string, format: email, example: ada@example.com }
 *               password: { type: string, format: password, example: Password123! }
 *               role: { type: string, enum: [Admin, Supervisor, Technician], example: Technician }
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
authRouter.post(
  '/register',
  nameValidator,
  emailValidator,
  passwordValidator,
  roleValidator,
  validateRequest,
  authController.register,
)

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: Sign in to the API
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: ada@example.com }
 *               password: { type: string, format: password, example: Password123! }
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
authRouter.post(
  '/login',
  emailValidator,
  passwordValidator,
  validateRequest,
  authController.login,
)

/**
 * @openapi
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: New access token issued
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 */
authRouter.post('/refresh', authController.refreshToken)

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout the current session
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Logout successful
 */
authRouter.post('/logout', authController.logout)

/**
 * @openapi
 * /api/v1/auth/forgot-password:
 *   post:
 *     summary: Send a password reset email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email, example: ada@example.com }
 *     responses:
 *       200:
 *         description: Reset instructions sent
 */
authRouter.post('/forgot-password', emailValidator, validateRequest, authController.forgotPassword)

/**
 * @openapi
 * /api/v1/auth/reset-password:
 *   post:
 *     summary: Reset a password using a reset token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token: { type: string, example: reset-token }
 *               password: { type: string, format: password, example: Password123! }
 *     responses:
 *       200:
 *         description: Password reset successful
 */
authRouter.post(
  '/reset-password',
  resetTokenValidator,
  passwordValidator,
  validateRequest,
  authController.resetPassword,
)

/**
 * @openapi
 * /api/v1/auth/me:
 *   get:
 *     summary: Get the current authenticated user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Unauthorized
 */
authRouter.get('/me', authenticate, authController.getCurrentUser)

/**
 * @openapi
 * /api/v1/auth/admin-check:
 *   get:
 *     summary: Verify admin access
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Access granted
 *       403:
 *         description: Forbidden
 */
authRouter.get('/admin-check', authenticate, authorize('Admin'), authController.adminCheck)
