import test from 'node:test'
import assert from 'node:assert/strict'
import { buildEmailTemplate, getEmailTemplateId } from './email.service'

test('buildEmailTemplate renders issue assigned content', () => {
  const html = buildEmailTemplate('issue-assigned', {
    recipientName: 'Alex',
    issueNumber: 'ISS-20260712-1234',
    issueTitle: 'Pump overheating',
    actionUrl: 'https://maintainiq.example/issues/1234',
  })

  assert.match(html, /Issue Assigned/i)
  assert.match(html, /ISS-20260712-1234/)
  assert.match(html, /Pump overheating/)
})

test('getEmailTemplateId supports the requested email types', () => {
  for (const type of ['issue-assigned', 'issue-resolved', 'maintenance-reminder', 'forgot-password', 'reset-password'] as const) {
    assert.ok(getEmailTemplateId(type))
  }
})
