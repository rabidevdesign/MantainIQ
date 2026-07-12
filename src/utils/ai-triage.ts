export interface ParsedAiTriageResult {
  title: string
  category: string
  priority: 'Low' | 'Medium' | 'High' | 'Critical'
  possibleCauses: string[]
  initialDiagnosticChecks: string[]
  recurringWarning: string | null
}

const fallbackPriority = 'Medium' as const

function normalizeArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

export function parseAiTriageResponse(text: string): ParsedAiTriageResult | null {
  const cleaned = text.trim()
  if (!cleaned) return null

  const payload = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim()

  try {
    const parsed = JSON.parse(payload)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null

    const title = typeof parsed.title === 'string' && parsed.title.trim().length > 0 ? parsed.title.trim() : null
    const category = typeof parsed.category === 'string' && parsed.category.trim().length > 0 ? parsed.category.trim() : null
    const priority = typeof parsed.priority === 'string' && ['Low', 'Medium', 'High', 'Critical'].includes(parsed.priority) ? parsed.priority : fallbackPriority
    const possibleCauses = normalizeArray(parsed.possibleCauses)
    const initialDiagnosticChecks = normalizeArray(parsed.initialDiagnosticChecks)
    const recurringWarning = typeof parsed.recurringWarning === 'string' && parsed.recurringWarning.trim().length > 0 ? parsed.recurringWarning.trim() : null

    if (!title || !category || possibleCauses.length === 0 || initialDiagnosticChecks.length === 0) {
      return null
    }

    return {
      title,
      category,
      priority: priority as ParsedAiTriageResult['priority'],
      possibleCauses,
      initialDiagnosticChecks,
      recurringWarning,
    }
  } catch {
    return null
  }
}
