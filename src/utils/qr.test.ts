import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPublicAssetUrl, generateQrPngBuffer } from './qr'

test('buildPublicAssetUrl keeps a stable public asset URL based on asset id', () => {
  const url = buildPublicAssetUrl('asset-123', 'https://example.com/')
  assert.equal(url, 'https://example.com/public/assets/asset-123')
})

test('generateQrPngBuffer returns a PNG buffer', async () => {
  const buffer = await generateQrPngBuffer('https://example.com/public/assets/asset-123')
  assert.ok(buffer.length > 0)
  assert.equal(buffer.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
})
