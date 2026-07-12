import crypto from 'node:crypto'
import type { Buffer } from 'node:buffer'
import QRCode from 'qrcode'

export function buildPublicAssetUrl(assetId: string, baseUrl = process.env.PUBLIC_BASE_URL ?? 'http://localhost:5000') {
  const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  return `${normalizedBaseUrl}/public/assets/${assetId}`
}

export function generateQrPngBuffer(text: string): Promise<Buffer> {
  return QRCode.toBuffer(text, {
    type: 'png',
    width: 300,
    margin: 2,
    color: {
      dark: '#111827',
      light: '#ffffff',
    },
  })
}

export function generateQrToken(assetId: string) {
  return crypto.createHash('sha256').update(assetId).digest('hex').slice(0, 24)
}
