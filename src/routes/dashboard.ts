import { Router } from 'express'
import { dashboardController } from '../controllers/dashboard.controller'
import { authenticate, authorize } from '../middlewares/auth'

export const dashboardRouter = Router()

/**
 * @openapi
 * /api/v1/analytics/overview:
 *   get:
 *     summary: Get dashboard overview analytics
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overview analytics returned
 */
dashboardRouter.get('/analytics/overview', authenticate, authorize('Admin', 'Supervisor'), dashboardController.overview)

/**
 * @openapi
 * /api/v1/analytics/problematic-assets:
 *   get:
 *     summary: List problematic assets
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Problematic assets returned
 */
dashboardRouter.get('/analytics/problematic-assets', authenticate, authorize('Admin', 'Supervisor'), dashboardController.problematicAssets)

/**
 * @openapi
 * /api/v1/analytics/monthly-reports:
 *   get:
 *     summary: Get monthly maintenance reports
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly reports returned
 */
dashboardRouter.get('/analytics/monthly-reports', authenticate, authorize('Admin', 'Supervisor'), dashboardController.monthlyReports)
