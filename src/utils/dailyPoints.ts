/**
 * Daily Points logic per prompt:
 * - Season starts: Winter Dec 1, Spring Mar 1, Summer Jun 1, Autumn Sep 1
 * - Day 1 => 2 points, Day 2 => 3 points
 * - Day 3+ => points[i] = points[i-2] + 0.6 * points[i-1]
 * - Round total using Math.round
 * - If points exceed 1000, format in K (e.g. 28745 => 29K)
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000

function utcMidnight(d: Date) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
}

function getSeasonStart(now: Date) {
  const year = now.getFullYear()
  const month = now.getMonth() // 0-11

  // Autumn: Sep 1 - Nov 30
  if (month >= 8 && month <= 10) return new Date(year, 8, 1) // Sep 1

  // Winter: Dec 1 - Feb end
  if (month === 11) return new Date(year, 11, 1) // Dec 1
  if (month === 0 || month === 1) return new Date(year - 1, 11, 1) // Dec 1 prev year

  // Spring: Mar 1 - May end
  if (month >= 2 && month <= 4) return new Date(year, 2, 1) // Mar 1

  // Summer: Jun 1 - Aug end
  return new Date(year, 5, 1) // Jun 1
}

export function getDayOfSeason(now: Date) {
  const seasonStart = getSeasonStart(now)
  const diffDays = (utcMidnight(now) - utcMidnight(seasonStart)) / MS_PER_DAY
  // Day 1 is the season start date
  return Math.floor(diffDays) + 1
}

export function getDailyPoints(now: Date = new Date()): number {
  const day = getDayOfSeason(now)

  const points: number[] = []
  points[1] = 2
  points[2] = 3

  for (let i = 3; i <= day; i++) {
    points[i] = points[i - 2] + 0.6 * points[i - 1]
  }

  return Math.round(points[day] ?? 0)
}

export function formatPointsK(points: number): string {
  if (points > 1000) return `${Math.round(points / 1000)}K`
  return `${points}`
}

