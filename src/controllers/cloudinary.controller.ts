import type { Request, Response } from 'express'
import multer from 'multer'
import { cloudinaryService } from '../services/cloudinary.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })

export const cloudinaryController = {
  uploadSingle: asyncHandler(async (req: Request, res: Response) => {
    const file = req.file
    if (!file) {
      return res.status(400).json({ success: false, message: 'File is required' })
    }

    const result = await cloudinaryService.upload(file, { folder: req.body?.folder ?? 'maintainiq/media' })
    sendSuccess(res, result, 201)
  }),

  uploadMany: asyncHandler(async (req: Request, res: Response) => {
    const files = req.files as Express.Multer.File[] | undefined
    if (!files?.length) {
      return res.status(400).json({ success: false, message: 'At least one file is required' })
    }

    const results = await Promise.all(files.map((file) => cloudinaryService.upload(file, { folder: req.body?.folder ?? 'maintainiq/media' })))
    sendSuccess(res, results, 201)
  }),

  delete: asyncHandler(async (req: Request, res: Response) => {
    const publicId = Array.isArray(req.params.publicId) ? req.params.publicId[0] : req.params.publicId
    const resourceType = (req.query.resourceType === 'video' ? 'video' : 'image') as 'image' | 'video'
    const deleted = await cloudinaryService.delete(publicId, resourceType)
    sendSuccess(res, { deleted })
  }),

  uploadMiddleware: upload.single('file'),
  uploadManyMiddleware: upload.array('files', 10),
}
