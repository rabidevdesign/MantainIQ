import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary'
import { env } from '../config/environment'
import { BadRequestError, AppError } from '../utils/errors'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm']
const ALLOWED_TYPES = [...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES]
const BLOCKED_EXTENSIONS = ['.exe', '.bat', '.cmd', '.com', '.dll', '.sh', '.ps1', '.jar', '.msi', '.scr']

function ensureCloudinaryConfigured() {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    throw new AppError('Cloudinary is not configured', 500)
  }
}

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
})

function getFileExtension(name: string) {
  const lower = name.toLowerCase()
  const match = lower.match(/\.([a-z0-9]+)$/i)
  return match?.[1] ?? ''
}

function validateFile(file: Express.Multer.File) {
  if (!file?.buffer?.length) {
    throw new BadRequestError('File is empty')
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new BadRequestError('File exceeds 10MB limit')
  }

  const extension = getFileExtension(file.originalname)
  if (BLOCKED_EXTENSIONS.includes(`.${extension}`)) {
    throw new BadRequestError('Executable files are not allowed')
  }

  const mime = file.mimetype?.toLowerCase() ?? ''
  if (!ALLOWED_TYPES.includes(mime)) {
    throw new BadRequestError('Unsupported file type')
  }

  if (mime.startsWith('image/')) {
    return 'image'
  }

  if (mime.startsWith('video/')) {
    return 'video'
  }

  throw new BadRequestError('Unsupported file type')
}

function toOptimizedUrl(publicId: string, resourceType: 'image' | 'video') {
  const transformation = resourceType === 'video'
    ? 'q_auto,f_auto,vc_auto'
    : 'q_auto,f_auto'
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    secure: true,
    transformation,
  })
}

export const cloudinaryService = {
  async upload(file: Express.Multer.File, options: { folder?: string; resourceType?: 'image' | 'video' } = {}) {
    ensureCloudinaryConfigured()
    const resourceType = validateFile(file)

    const uploadOptions: UploadApiOptions = {
      folder: options.folder ?? 'maintainiq/media',
      resource_type: resourceType as 'image' | 'video',
      overwrite: false,
      use_filename: true,
      unique_filename: true,
      access_mode: 'public',
      type: 'upload',
    }

    const result = await cloudinary.uploader.upload(`data:${file.mimetype};base64,${file.buffer.toString('base64')}`, uploadOptions)

    return {
      publicId: result.public_id,
      secureUrl: result.secure_url,
      optimizedUrl: toOptimizedUrl(result.public_id, resourceType),
      resourceType,
      bytes: result.bytes,
      format: result.format,
      width: result.width,
      height: result.height,
    }
  },

  async delete(publicId: string, resourceType: 'image' | 'video' = 'image') {
    ensureCloudinaryConfigured()
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType })
    return result.result === 'ok'
  },

  async deleteMany(publicIds: string[], resourceType: 'image' | 'video' = 'image') {
    ensureCloudinaryConfigured()
    if (!publicIds.length) return []
    const result = await cloudinary.api.delete_resources(publicIds, { resource_type: resourceType })
    return Object.entries(result.deleted ?? {}).map(([publicId, status]) => ({ publicId, deleted: status === 'deleted' }))
  },

  buildOptimizedUrl(publicId: string, resourceType: 'image' | 'video' = 'image') {
    return toOptimizedUrl(publicId, resourceType)
  },
}
