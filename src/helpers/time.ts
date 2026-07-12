export function parseDuration(value: string): number {
  const normalized = value.trim().toLowerCase()
  const match = normalized.match(/^([0-9]+)(s|m|h|d)$/)

  if (!match) {
    throw new Error(`Invalid duration format: ${value}`)
  }

  const amount = Number(match[1])
  const unit = match[2]

  switch (unit) {
    case 's':
      return amount * 1000
    case 'm':
      return amount * 60 * 1000
    case 'h':
      return amount * 60 * 60 * 1000
    case 'd':
      return amount * 24 * 60 * 60 * 1000
    default:
      throw new Error(`Invalid duration unit: ${unit}`)
  }
}
