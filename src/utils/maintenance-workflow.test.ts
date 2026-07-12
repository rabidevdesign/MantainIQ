import test from 'node:test'
import assert from 'node:assert/strict'
import { canCompleteMaintenance } from './maintenance-workflow'

test('allows completion when notes exist and dates are valid', () => {
  assert.equal(canCompleteMaintenance('Maintenance notes', 120, '2024-02-02', '2024-02-03'), true)
})

test('rejects completion without notes, negative cost, or invalid dates', () => {
  assert.equal(canCompleteMaintenance('', 120, '2024-02-02', '2024-02-03'), false)
  assert.equal(canCompleteMaintenance('Notes', -5, '2024-02-02', '2024-02-03'), false)
  assert.equal(canCompleteMaintenance('Notes', 120, '2024-02-03', '2024-02-02'), false)
})
