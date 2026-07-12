import test from 'node:test'
import assert from 'node:assert/strict'
import { canTransitionIssueStatus } from './issue-workflow'

test('allows the standard issue progression flow', () => {
  assert.equal(canTransitionIssueStatus('Reported', 'Assigned'), true)
  assert.equal(canTransitionIssueStatus('Assigned', 'Inspection Started'), true)
  assert.equal(canTransitionIssueStatus('Inspection Started', 'Maintenance In Progress'), true)
  assert.equal(canTransitionIssueStatus('Maintenance In Progress', 'Waiting for Parts'), true)
  assert.equal(canTransitionIssueStatus('Maintenance In Progress', 'Resolved'), true)
  assert.equal(canTransitionIssueStatus('Resolved', 'Closed'), true)
  assert.equal(canTransitionIssueStatus('Resolved', 'Reopened'), true)
})

test('rejects invalid or unsafe transitions', () => {
  assert.equal(canTransitionIssueStatus('Reported', 'Resolved'), false)
  assert.equal(canTransitionIssueStatus('Closed', 'Reopened'), false)
  assert.equal(canTransitionIssueStatus('Assigned', 'Resolved'), false)
})
