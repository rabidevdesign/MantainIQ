export interface AssetHistoryEntryInput {
  assetId: string
  issueId?: string | null
  actor?: string | null
  action: string
  notes?: string | null
}

export function buildAssetHistoryPayload(input: AssetHistoryEntryInput) {
  return {
    date: new Date(),
    actor: input.actor ?? 'System',
    action: input.action,
    issueId: input.issueId ?? null,
    assetId: input.assetId,
    notes: input.notes ?? '',
  }
}
