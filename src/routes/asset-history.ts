import { Router } from 'express'
import { assetHistoryController } from '../controllers/asset-history.controller'
import { validateRequest } from '../middlewares/validation'
import { authenticate, authorize } from '../middlewares/auth'
import { body, param } from 'express-validator'

export const assetHistoryRouter = Router()

/**
 * @openapi
 * /api/v1/assets/{id}/history:
 *   get:
 *     summary: Retrieve immutable asset history
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Asset history returned
 */
assetHistoryRouter.get('/:id/history', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetHistoryController.listHistory)

/**
 * @openapi
 * /api/v1/assets/{id}/history:
 *   post:
 *     summary: Append a new history event to an asset
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action: { type: string, example: Inspection completed }
 *     responses:
 *       200:
 *         description: History event appended
 */
assetHistoryRouter.post('/:id/history', [authenticate, authorize('Admin', 'Supervisor'), param('id').isMongoId().withMessage('Invalid asset id'), body('action').trim().notEmpty().withMessage('Action is required'), validateRequest], assetHistoryController.appendHistory)
