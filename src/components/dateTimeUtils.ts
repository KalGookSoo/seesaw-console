export function isoWeeks(year: number) {
  const day = new Date(Date.UTC(year, 0, 1)).getUTCDay()
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  return day === 4 || (day === 3 && leap) ? 53 : 52
}
