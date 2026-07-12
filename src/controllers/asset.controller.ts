import type { Request, Response } from 'express'
import { assetService } from '../services/asset.service'
import { asyncHandler } from '../utils/async-handler'
import { sendSuccess } from '../utils/response'

function getAssetId(req: Request) {
  return Array.isArray(req.params.id) ? req.params.id[0] : req.params.id
}

export const assetController = {
  createAsset: asyncHandler(async (req: Request, res: Response) => {
    const asset = await assetService.createAsset(req.body)
    sendSuccess(res, asset, 201)
  }),

  updateAsset: asyncHandler(async (req: Request, res: Response) => {
    const asset = await assetService.updateAsset(getAssetId(req), req.body)
    sendSuccess(res, asset)
  }),

  getAsset: asyncHandler(async (req: Request, res: Response) => {
    const asset = await assetService.getAsset(getAssetId(req))
    sendSuccess(res, asset)
  }),

  deleteAsset: asyncHandler(async (req: Request, res: Response) => {
    const asset = await assetService.deleteAsset(getAssetId(req))
    sendSuccess(res, asset)
  }),

  generateQr: asyncHandler(async (req: Request, res: Response) => {
    const { assetId, publicUrl, buffer } = await assetService.generateQrPng(getAssetId(req))
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', `inline; filename="${assetId}-qr.png"`)
    res.setHeader('X-Public-Asset-Url', publicUrl)
    res.send(buffer)
  }),

  downloadQr: asyncHandler(async (req: Request, res: Response) => {
    const { assetId, publicUrl, buffer } = await assetService.generateQrPng(getAssetId(req))
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', `attachment; filename="${assetId}-qr.png"`)
    res.setHeader('X-Public-Asset-Url', publicUrl)
    res.send(buffer)
  }),

  printLabel: asyncHandler(async (req: Request, res: Response) => {
    const { assetId, publicUrl, buffer } = await assetService.generateQrPng(getAssetId(req))
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', `inline; filename="${assetId}-label.png"`)
    res.setHeader('X-Public-Asset-Url', publicUrl)
    res.send(buffer)
  }),

  copyPublicUrl: asyncHandler(async (req: Request, res: Response) => {
    const publicAsset = await assetService.getPublicAsset(getAssetId(req))
    sendSuccess(res, { publicUrl: publicAsset.publicUrl })
  }),

  regenerateQr: asyncHandler(async (req: Request, res: Response) => {
    const { assetId, publicUrl, buffer } = await assetService.regenerateQrPng(getAssetId(req))
    res.setHeader('Content-Type', 'image/png')
    res.setHeader('Content-Disposition', `inline; filename="${assetId}-qr.png"`)
    res.setHeader('X-Public-Asset-Url', publicUrl)
    res.send(buffer)
  }),

  listAssets: asyncHandler(async (req: Request, res: Response) => {
    const result = await assetService.listAssets(req.query as Record<string, string>)
    sendSuccess(res, result)
  }),
}
