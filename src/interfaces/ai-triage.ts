export interface AIssueTriageResult {
  title: string
  category: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  possibleCauses: string[]
  initialDiagnosticChecks: string[]
  recurringWarning: string | null
}

export interface AIssueTriageRequest {
  assetContext: string
  assetType: string
  condition: string
  location: string
  history: string
  complaint: string
}
