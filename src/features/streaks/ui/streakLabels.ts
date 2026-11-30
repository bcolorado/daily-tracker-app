export function daysLabel(days: number): string {
  return days === 1 ? '1 día' : `${days} días`
}

export function streakAriaLabel(days: number): string {
  return `Racha de ${daysLabel(days)}`
}
