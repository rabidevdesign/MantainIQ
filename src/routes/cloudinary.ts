import { Router } from 'express'
import { cloudinaryController } from '../controllers/cloudinary.controller'
import { authenticate, authorize } from '../middlewares/auth'

export const cloudinaryRouter = Router()

/**
 * @openapi
 * /api/v1/media/upload:
 *   post:
 *     summary: Upload a single media file
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: File uploaded
 */
cloudinaryRouter.post('/upload', authenticate, authorize('Admin', 'Supervisor', 'Technician'), cloudinaryController.uploadMiddleware, cloudinaryController.uploadSingle)

/**
 * @openapi
 * /api/v1/media/upload-many:
 *   post:
 *     summary: Upload multiple media files
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Files uploaded
 */
cloudinaryRouter.post('/upload-many', authenticate, authorize('Admin', 'Supervisor', 'Technician'), cloudinaryController.uploadManyMiddleware, cloudinaryController.uploadMany)

/**
 * @openapi
 * /api/v1/media/media/{publicId}:
 *   delete:
 *     summary: Delete a media file from Cloudinary
 *     tags: [Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: publicId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: File deleted
 */
cloudinaryRouter.delete('/media/:publicId', authenticate, authorize('Admin', 'Supervisor'), cloudinaryController.delete)
