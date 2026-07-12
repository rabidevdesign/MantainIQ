import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPublicAssetPayload } from './public-asset'

test('buildPublicAssetPayload exposes only safe public fields and a retired badge', () => {
  const payload = buildPublicAssetPayload({
    _id: { toString: () => 'asset-123' } as any,
    name: 'Pump A',
    assetCode: 'ASSET-001',
    category: 'Mechanical',
    location: 'Floor 2',
    status: 'Healthy',
    condition: 'Good',
    lastService: new Date('2024-01-01T00:00:00.000Z'),
    nextService: new Date('2024-07-01T00:00:00.000Z'),
    history: [
      { type: 'Asset Created', title: 'Created', description: 'Created', timestamp: new Date('2024-01-01T00:00:00.000Z') },
    ],
    deletedAt: new Date('2024-02-01T00:00:00.000Z'),
    assignedTechnician: 'Jane',
    description: 'Internal notes',
    qrCode: 'public-url',
  } as any, 'https://example.com')

  assert.equal(payload.name, 'Pump A')
  assert.equal(payload.assetCode, 'ASSET-001')
  assert.equal(payload.retiredBadge, 'Retired')
  assert.equal(payload.retired, true)
  assert.equal(payload.publicUrl, 'https://example.com/public/assets/asset-123')
  assert.ok(!('assignedTechnician' in payload))
  assert.ok(!('description' in payload))
  assert.deepEqual(payload.recentActivity, [{ type: 'Asset Created', title: 'Created', timestamp: '2024-01-01T00:00:00.000Z' }])
})
