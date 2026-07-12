export function canCompleteMaintenance(notes: string, cost: number, completionDate: string, nextServiceDate: string) {
  if (!notes?.trim()) return false
  if (cost < 0) return false

  const completion = new Date(completionDate)
  const next = new Date(nextServiceDate)
  if (Number.isNaN(completion.getTime()) || Number.isNaN(next.getTime())) return false
  if (next < completion) return false

  return true
}
