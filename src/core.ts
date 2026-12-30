/** 시각은 전부 '자정부터 지난 분'(0–1439)으로 다룬다. 날짜는 'YYYY-MM-DD'. */
export interface Rec {
  date: string
  in?: number
  out?: number
}

export interface Schedule {
  in: number
  out: number
}

/** 이 날수 이상 기록이 쌓이면 정해둔 시각 대신 평균을 쓴다 */
export const LEARN_DAYS = 7
/** 평균은 최근 기록만 본다 — 오래전 습관이 지금을 끌고 가지 않게 */
const WINDOW = 30

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const minuteOf = (d: Date) => d.getHours() * 60 + d.getMinutes()

export const fmt = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

export const parse = (hhmm: string): number | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm)
  return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null
}

/**
 * 최근 기록의 평균 시각(분). 기록이 LEARN_DAYS 보다 적으면 null.
 * shortcut: 자정을 넘기는 근무(야간)는 평균이 틀어진다 — 야간 근무자가 쓰면 날짜 경계를 따로 다룬다.
 */
export function average(recs: Rec[], key: 'in' | 'out'): number | null {
  const xs = recs
    .filter((r) => r[key] !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-WINDOW)
    .map((r) => r[key]!)
  if (xs.length < LEARN_DAYS) return null
  return Math.round(xs.reduce((a, b) => a + b, 0) / xs.length)
}

/** 오늘 기준으로 삼을 퇴근 시각. 평균이 있으면 평균, 없으면 정해둔 시각. */
export function expectedOut(schedule: Schedule, recs: Rec[]): { at: number; learned: boolean } {
  const avg = average(recs, 'out')
  return avg === null ? { at: schedule.out, learned: false } : { at: avg, learned: true }
}

/** 오늘 그 시각까지 남은 분(초는 올림). 지났으면 0 이하. */
export const minutesUntil = (at: number, now: Date) => Math.ceil(at - minuteOf(now) - now.getSeconds() / 60)

/** 오늘 출근·퇴근 시각을 지금으로 남긴 새 기록 목록 */
export function punched(recs: Rec[], kind: 'in' | 'out', now: Date): Rec[] {
  const key = dayKey(now)
  const today = recs.find((r) => r.date === key)
  return [...recs.filter((r) => r.date !== key), { ...today, date: key, [kind]: minuteOf(now) }]
}

/** 자동 출근 기록: 평일, 오늘 기록이 없고, 정해둔 출근 3시간 전부터 퇴근 시각 전까지 */
export function shouldAutoIn(schedule: Schedule, recs: Rec[], now: Date): boolean {
  const m = minuteOf(now)
  const day = now.getDay()
  return day > 0 && day < 6 && !recs.some((r) => r.date === dayKey(now)) && m >= schedule.in - 180 && m < expectedOut(schedule, recs).at
}

export interface Lunch {
  from: number
  to: number
}
export const LUNCH: Lunch = { from: 12 * 60, to: 13 * 60 }

/** 지금 점심이면 그 점심 시간, 아니면 null. 오늘 버튼으로 정한 점심이 있으면 정해둔 시간 대신 그걸 쓴다 */
export function lunchNow(lunch: Lunch, today: (Lunch & { date: string }) | undefined, now: Date): Lunch | null {
  const l = today?.date === dayKey(now) ? today : lunch
  const m = minuteOf(now)
  return m >= l.from && m < l.to ? l : null
}

/** 점심 버튼을 누른 뒤의 오늘 점심: 점심 중이면 지금 끝내고, 아니면 지금부터 정해둔 점심 길이만큼 */
export function toggledLunch(lunch: Lunch, today: (Lunch & { date: string }) | undefined, now: Date): (Lunch & { date: string }) | undefined {
  const m = minuteOf(now)
  const cur = lunchNow(lunch, today, now)
  if (!cur) return { date: dayKey(now), from: m, to: m + (lunch.to > lunch.from ? lunch.to - lunch.from : 60) }
  // 5분 안에 끝내면 잘못 누른 것 — 정해둔 점심이 아직 남아 있게 없던 일로 한다
  if (cur === today && m - cur.from < 5 && !lunchNow(lunch, undefined, now)) return undefined
  return { date: dayKey(now), from: cur.from, to: m }
}

export type Phase ='before' | 'working' | 'overtime' | 'done'

/** 펫과 대시보드가 같은 말을 하도록 상태를 한 곳에서 정한다 */
export function status(schedule: Schedule, recs: Rec[], now: Date): { phase: Phase; left: number; at: number; learned: boolean } {
  const today = recs.find((r) => r.date === dayKey(now))
  const { at, learned } = expectedOut(schedule, recs)
  const left = minutesUntil(at, now)
  const phase: Phase = today?.out !== undefined ? 'done' : today?.in === undefined ? 'before' : left > 0 ? 'working' : 'overtime'
  return { phase, left, at, learned }
}

export const leftText = (left: number) =>
  left >= 60 ? `${Math.floor(left / 60)}시간 ${left % 60}분` : `${left}분`

/** 펫 말풍선 문구 */
export function bubble(s: ReturnType<typeof status>): string {
  switch (s.phase) {
    case 'before':
      return '출근 버튼 눌러줘!'
    case 'working':
      return `퇴근까지 ${leftText(s.left)}`
    case 'overtime':
      return `퇴근 시간 ${leftText(-s.left || 0)} 지났어!`
    case 'done':
      return '퇴근 완료! 수고했어'
  }
}

/** 월 소정근로시간(주휴 포함). 월급 ÷ 209 = 시급 — 한국에서 흔히 쓰는 기준 */
export const MONTH_HOURS = 209
/** 1초에 버는 돈(원) */
export const perSecond = (salary: number) => salary / MONTH_HOURS / 3600

/** 일한 분(소수): 출근부터 지금까지, 퇴근했으면 퇴근 시각까지. 출근 기록이 없으면 0 */
export function workedMin(rec: Rec | undefined, now: Date): number {
  if (rec?.in === undefined) return 0
  return Math.max(0, (rec.out ?? minuteOf(now) + now.getSeconds() / 60) - rec.in)
}

/** 오늘 번 돈. 초과 근무도 같은 시급으로 센다 */
export const earnedToday = (salary: number, rec: Rec | undefined, now: Date) => workedMin(rec, now) * 60 * perSecond(salary)

export const won = (n: number) => `${Math.floor(n).toLocaleString('ko-KR')}원`
