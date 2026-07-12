import { Router } from 'express'
import { assetController } from '../controllers/asset.controller'
import { validateRequest } from '../middlewares/validation'
import { authenticate, authorize } from '../middlewares/auth'
import { body, param } from 'express-validator'

export const assetRouter = Router()

const assetValidation = [
  body('name').trim().notEmpty().withMessage('Asset name is required'),
  body('assetCode').trim().notEmpty().withMessage('Asset code is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('status').isIn(['Healthy', 'Needs Attention', 'Critical']).withMessage('Invalid status'),
  body('condition').isIn(['Excellent', 'Good', 'Fair', 'Poor']).withMessage('Invalid condition'),
  body('purchaseDate').optional().isISO8601().toDate().withMessage('Purchase date must be a valid date'),
  body('installationDate').optional().isISO8601().toDate().withMessage('Installation date must be a valid date'),
  body('lastService').optional().isISO8601().toDate().withMessage('Last service must be a valid date'),
  body('nextService').optional().isISO8601().toDate().withMessage('Next service must be a valid date'),
  body('assignedTechnician').optional().trim().notEmpty().withMessage('Assigned technician cannot be empty'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
]

/**
 * @openapi
 * /api/v1/assets:
 *   post:
 *     summary: Create a new asset
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Asset'
 *     responses:
 *       201:
 *         description: Asset created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Validation error
 */
assetRouter.post('/', authenticate, authorize('Admin', 'Supervisor'), assetValidation, validateRequest, assetController.createAsset)

/**
 * @openapi
 * /api/v1/assets:
 *   get:
 *     summary: List assets
 *     tags: [Assets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Assets returned
 */
assetRouter.get('/', authenticate, assetController.listAssets)

/**
 * @openapi
 * /api/v1/assets/{id}/qr/generate:
 *   post:
 *     summary: Generate a QR code for an asset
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
 *         description: QR generated
 */
assetRouter.post('/:id/qr/generate', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.generateQr)

/**
 * @openapi
 * /api/v1/assets/{id}/qr/download:
 *   get:
 *     summary: Download the asset QR label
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
 *         description: QR file returned
 */
assetRouter.get('/:id/qr/download', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.downloadQr)

/**
 * @openapi
 * /api/v1/assets/{id}/qr/print:
 *   get:
 *     summary: Print a printable QR label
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
 *         description: Printable label returned
 */
assetRouter.get('/:id/qr/print', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.printLabel)

/**
 * @openapi
 * /api/v1/assets/{id}/qr/public-url:
 *   post:
 *     summary: Copy or create a public asset URL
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
 *         description: Public URL returned
 */
assetRouter.post('/:id/qr/public-url', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.copyPublicUrl)

/**
 * @openapi
 * /api/v1/assets/{id}/qr/regenerate:
 *   post:
 *     summary: Regenerate the QR code for an asset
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
 *         description: QR regenerated
 */
assetRouter.post('/:id/qr/regenerate', [authenticate, authorize('Admin', 'Supervisor'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.regenerateQr)

/**
 * @openapi
 * /api/v1/assets/{id}:
 *   get:
 *     summary: Fetch a single asset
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
 *         description: Asset returned
 */
assetRouter.get('/:id', [authenticate, authorize('Admin', 'Supervisor', 'Technician'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.getAsset)

/**
 * @openapi
 * /api/v1/assets/{id}:
 *   put:
 *     summary: Update an asset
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
 *             $ref: '#/components/schemas/Asset'
 *     responses:
 *       200:
 *         description: Asset updated
 */
assetRouter.put('/:id', [authenticate, authorize('Admin', 'Supervisor'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest, ...assetValidation], assetController.updateAsset)

/**
 * @openapi
 * /api/v1/assets/{id}:
 *   delete:
 *     summary: Delete an asset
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
 *         description: Asset deleted
 */
assetRouter.delete('/:id', [authenticate, authorize('Admin'), param('id').isMongoId().withMessage('Invalid asset id'), validateRequest], assetController.deleteAsset)
