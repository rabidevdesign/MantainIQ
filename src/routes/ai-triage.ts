import { Router } from 'express'
import { aiTriageController } from '../controllers/ai-triage.controller'
import { validateRequest } from '../middlewares/validation'
import { authenticate } from '../middlewares/auth'
import { body } from 'express-validator'

export const aiTriageRouter = Router()

const aiTriageValidation = [
  body('assetContext').trim().notEmpty().withMessage('Asset context is required'),
  body('assetType').trim().notEmpty().withMessage('Asset type is required'),
  body('condition').trim().notEmpty().withMessage('Condition is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('history').trim().notEmpty().withMessage('History is required'),
  body('complaint').trim().notEmpty().withMessage('Complaint is required'),
]

/**
 * @openapi
 * /api/v1/ai/triage:
 *   post:
 *     summary: Generate AI issue triage recommendations
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [assetContext, assetType, condition, location, history, complaint]
 *             properties:
 *               assetContext: { type: string, example: Boiler room asset with recurring noise }
 *               assetType: { type: string, example: Boiler }
 *               condition: { type: string, example: Poor }
 *               location: { type: string, example: Plant A }
 *               history: { type: string, example: Serviced three months ago }
 *               complaint: { type: string, example: Excessive vibration and heat }
 *     responses:
 *       200:
 *         description: Triage generated
 */
aiTriageRouter.post('/triage', authenticate, aiTriageValidation, validateRequest, aiTriageController.generate)
