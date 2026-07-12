import { Router } from 'express'
import { issueController } from '../controllers/issue.controller'
import { validateRequest } from '../middlewares/validation'
import { authenticate, authorize } from '../middlewares/auth'
import { body, param } from 'express-validator'

export const issueRouter = Router()

const issueValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('priority').isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority'),
  body('category').isIn(['Safety', 'Maintenance', 'Operational', 'Compliance', 'Other']).withMessage('Invalid category'),
  body('reporter').trim().notEmpty().withMessage('Reporter is required'),
  body('asset').isMongoId().withMessage('Invalid asset id'),
  body('evidence').optional().isArray().withMessage('Evidence must be an array'),
  body('status').optional().isIn(['Reported', 'Assigned', 'Inspection Started', 'Maintenance In Progress', 'Waiting for Parts', 'Resolved', 'Closed', 'Reopened']).withMessage('Invalid status'),
]

/**
 * @openapi
 * /api/v1/issues:
 *   post:
 *     summary: Create a new issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Issue'
 *     responses:
 *       201:
 *         description: Issue created
 */
issueRouter.post('/', authenticate, authorize('Admin', 'Supervisor', 'Technician'), issueValidation, validateRequest, issueController.createIssue)

/**
 * @openapi
 * /api/v1/issues:
 *   get:
 *     summary: List issues
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Issue list returned
 */
issueRouter.get('/', authenticate, issueController.listIssues)

/**
 * @openapi
 * /api/v1/issues/{id}:
 *   get:
 *     summary: Fetch a single issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Issue returned
 */
issueRouter.get('/:id', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid issue id'), validateRequest], issueController.getIssue)

/**
 * @openapi
 * /api/v1/issues/{id}:
 *   put:
 *     summary: Update an issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Issue updated
 */
issueRouter.put('/:id', [authenticate, authorize('Admin', 'Supervisor'), param('id').isMongoId().withMessage('Invalid issue id'), validateRequest, ...issueValidation], issueController.updateIssue)

/**
 * @openapi
 * /api/v1/issues/{id}:
 *   delete:
 *     summary: Delete an issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Issue deleted
 */
issueRouter.delete('/:id', [authenticate, authorize('Admin'), param('id').isMongoId().withMessage('Invalid issue id'), validateRequest], issueController.deleteIssue)

/**
 * @openapi
 * /api/v1/issues/{id}/assign:
 *   post:
 *     summary: Assign an issue to a technician
 *     tags: [Issues]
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
 *             required: [assignedTo]
 *             properties:
 *               assignedTo: { type: string, example: 507f1f77bcf86cd799439011 }
 *     responses:
 *       200:
 *         description: Issue assigned
 */
issueRouter.post('/:id/assign', [authenticate, authorize('Admin', 'Supervisor'), param('id').isMongoId().withMessage('Invalid issue id'), body('assignedTo').trim().notEmpty().withMessage('Assigned user is required'), validateRequest], issueController.assignIssue)
