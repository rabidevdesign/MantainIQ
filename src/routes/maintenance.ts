import { Router } from 'express'
import { maintenanceController } from '../controllers/maintenance.controller'
import { validateRequest } from '../middlewares/validation'
import { authenticate, authorize } from '../middlewares/auth'
import { body, param } from 'express-validator'

export const maintenanceRouter = Router()

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/inspection/start:
 *   post:
 *     summary: Start a maintenance inspection for an issue
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Inspection started
 */
maintenanceRouter.post('/issues/:issueId/inspection/start', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('issueId').isMongoId().withMessage('Invalid issue id'), validateRequest], maintenanceController.startInspection)

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/notes:
 *   post:
 *     summary: Add maintenance notes
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [notes]
 *             properties:
 *               notes: { type: string, example: Replaced the gasket }
 *     responses:
 *       200:
 *         description: Notes added
 */
maintenanceRouter.post('/issues/:issueId/notes', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('issueId').isMongoId().withMessage('Invalid issue id'), body('notes').trim().notEmpty().withMessage('Maintenance notes are required'), validateRequest], maintenanceController.addNotes)

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/parts:
 *   post:
 *     summary: Record replacement parts used during maintenance
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [parts]
 *             properties:
 *               parts:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Gasket, Seal]
 *     responses:
 *       200:
 *         description: Parts recorded
 */
maintenanceRouter.post('/issues/:issueId/parts', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('issueId').isMongoId().withMessage('Invalid issue id'), body('parts').isArray({ min: 1 }).withMessage('At least one part is required'), validateRequest], maintenanceController.replaceParts)

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/cost:
 *   post:
 *     summary: Set maintenance cost
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [cost]
 *             properties:
 *               cost: { type: number, example: 125.5 }
 *     responses:
 *       200:
 *         description: Cost recorded
 */
maintenanceRouter.post('/issues/:issueId/cost', [authenticate, authorize('Admin', 'Supervisor'), param('issueId').isMongoId().withMessage('Invalid issue id'), body('cost').isFloat({ min: 0 }).withMessage('Cost must be a non-negative number'), validateRequest], maintenanceController.setCost)

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/evidence:
 *   post:
 *     summary: Upload evidence for maintenance
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [evidence]
 *             properties:
 *               evidence:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [photo-1, photo-2]
 *     responses:
 *       200:
 *         description: Evidence recorded
 */
maintenanceRouter.post('/issues/:issueId/evidence', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('issueId').isMongoId().withMessage('Invalid issue id'), body('evidence').isArray({ min: 1 }).withMessage('Evidence must be an array'), validateRequest], maintenanceController.uploadEvidence)

/**
 * @openapi
 * /api/v1/maintenance/issues/{issueId}/complete:
 *   post:
 *     summary: Complete maintenance for an issue
 *     tags: [Maintenance]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: issueId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [completionDate, nextServiceDate]
 *             properties:
 *               completionDate: { type: string, format: date-time, example: 2025-01-12T10:00:00.000Z }
 *               nextServiceDate: { type: string, format: date-time, example: 2025-02-12T10:00:00.000Z }
 *     responses:
 *       200:
 *         description: Maintenance completed
 */
maintenanceRouter.post('/issues/:issueId/complete', [authenticate, authorize('Admin', 'Supervisor'), param('issueId').isMongoId().withMessage('Invalid issue id'), body('completionDate').isISO8601().withMessage('Completion date must be valid'), body('nextServiceDate').isISO8601().withMessage('Next service date must be valid'), validateRequest], maintenanceController.completeMaintenance)
