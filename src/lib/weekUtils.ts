export type ISOWeekInfo = {
  year: number
  week: number
  key: string
}

export function getISOWeekInfo(date = new Date()): ISOWeekInfo {
  const tmp = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = tmp.getDay() || 7
  tmp.setDate(tmp.getDate() + 4 - day)

  const year = tmp.getFullYear()
  const yearStart = new Date(year, 0, 1)
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)

  return {
    year,
    week,
    key: `${year}-W${String(week).padStart(2, '0')}`,
  }
}

export function getISOWeek(date = new Date()): number {
  return getISOWeekInfo(date).week
}
