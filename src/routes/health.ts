import { Router } from 'express'
import { sendSuccess } from '../utils/response'

export const router = Router()

/**
 * @openapi
 * /api/v1/health:
 *   get:
 *     summary: Check API health
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: healthy
 */
router.get('/', (_req, res) => {
  sendSuccess(res, { status: 'healthy' })
})
