import test from 'node:test'
import assert from 'node:assert/strict'
import { dashboardService } from './dashboard.service'

test('dashboard service returns safe default metrics when data is unavailable', async () => {
  const result = await dashboardService.getOverview()

  assert.equal(result.cards.totalAssets, 0)
  assert.equal(result.cards.operationalAssets, 0)
  assert.equal(result.cards.issuesToday, 0)
  assert.equal(result.cards.criticalIssues, 0)
  assert.equal(result.cards.maintenanceToday, 0)
  assert.equal(result.cards.upcomingServices, 0)
  assert.equal(result.cards.technicianWorkload.assignedOpenIssues, 0)
  assert.equal(result.cards.assetHealth.healthScore, 0)
  assert.equal(result.problematicAssets.items.length, 0)
  assert.equal(result.monthlyReports.items.length, 0)
})
