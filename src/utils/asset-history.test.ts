import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAssetHistoryPayload } from './asset-history'

test('buildAssetHistoryPayload normalizes immutable history data', () => {
  const payload = buildAssetHistoryPayload({
    assetId: 'asset-1',
    issueId: 'issue-1',
    actor: 'Technician',
    action: 'Maintenance Started',
    notes: 'Inspection started',
  })

  assert.equal(payload.assetId, 'asset-1')
  assert.equal(payload.issueId, 'issue-1')
  assert.equal(payload.actor, 'Technician')
  assert.equal(payload.action, 'Maintenance Started')
  assert.equal(payload.notes, 'Inspection started')
  assert.ok(payload.date instanceof Date)
})
