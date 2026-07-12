import test from 'node:test'
import assert from 'node:assert/strict'
import { parseAiTriageResponse } from './ai-triage'

test('parses valid structured JSON and rejects invalid payloads', () => {
  const valid = parseAiTriageResponse('{"title":"Leak","category":"Maintenance","priority":"High","possibleCauses":["Seal issue"],"initialDiagnosticChecks":["Inspect seal"],"recurringWarning":"Watch seal"}')
  assert.equal(valid?.title, 'Leak')
  assert.equal(valid?.priority, 'High')

  const invalid = parseAiTriageResponse('{bad json}')
  assert.equal(invalid, null)
})
