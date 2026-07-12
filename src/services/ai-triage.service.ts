import type { AIssueTriageRequest, AIssueTriageResult } from '../interfaces/ai-triage'
import { parseAiTriageResponse } from '../utils/ai-triage'

const fallbackResult: AIssueTriageResult = {
  title: 'Needs manual triage',
  category: 'Maintenance',
  priority: 'Medium',
  possibleCauses: ['Unable to infer due to AI service failure'],
  initialDiagnosticChecks: ['Inspect the asset manually', 'Check recent maintenance history'],
  recurringWarning: 'Manual validation required',
}

function buildPrompt(input: AIssueTriageRequest) {
  return `You are MaintainIQ AI triage. Return STRICT JSON with this shape:\n{\n  \"title\": string,\n  \"category\": string,\n  \"priority\": \"Low\"|\"Medium\"|\"High\"|\"Critical\",\n  \"possibleCauses\": string[],\n  \"initialDiagnosticChecks\": string[],\n  \"recurringWarning\": string|null\n}\n\nAsset context: ${input.assetContext}\nAsset type: ${input.assetType}\nCondition: ${input.condition}\nLocation: ${input.location}\nHistory: ${input.history}\nComplaint: ${input.complaint}`
}

export const aiTriageService = {
  async generateTriage(input: AIssueTriageRequest): Promise<AIssueTriageResult> {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return fallbackResult
    }

    const attempts = 2
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 8000)

      try {
        const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + apiKey, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: buildPrompt(input) }] }],
          }),
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Gemini request failed with status ${response.status}`)
        }

        const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> }
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
        const parsed = parseAiTriageResponse(text)
        if (parsed) {
          return {
            title: parsed.title,
            category: parsed.category,
            priority: parsed.priority,
            possibleCauses: parsed.possibleCauses,
            initialDiagnosticChecks: parsed.initialDiagnosticChecks,
            recurringWarning: parsed.recurringWarning,
          }
        }

        if (attempt === attempts) {
          return fallbackResult
        }
      } catch {
        if (attempt === attempts) {
          return fallbackResult
        }
      } finally {
        clearTimeout(timeout)
      }
    }

    return fallbackResult
  },
}
