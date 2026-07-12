export function buildPublicAssetPayload(asset: any, baseUrl: string) {
  const recentActivity = (asset.history ?? [])
    .slice(-3)
    .map((event: any) => ({
      type: event.type,
      title: event.title,
      timestamp: event.timestamp?.toISOString?.() ?? event.timestamp,
    }))

  const id = asset._id?.toString?.() ?? String(asset.id ?? '')
  const publicUrl = `${baseUrl.replace(/\/$/, '')}/public/assets/${id}`

  return {
    id,
    name: asset.name,
    assetCode: asset.assetCode,
    category: asset.category,
    location: asset.location,
    status: asset.status,
    condition: asset.condition,
    lastService: asset.lastService?.toISOString?.() ?? asset.lastService ?? null,
    nextService: asset.nextService?.toISOString?.() ?? asset.nextService ?? null,
    recentActivity,
    publicUrl,
    retired: Boolean(asset.deletedAt),
    retiredBadge: Boolean(asset.deletedAt) ? 'Retired' : null,
  }
}
