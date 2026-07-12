export interface AITriageResult {
  title: string
  category: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  possibleCauses: string[]
  initialDiagnosticChecks: string[]
  recurringWarning: string | null
}
