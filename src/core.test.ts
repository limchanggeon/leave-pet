import { expect, it } from 'vitest'
import { average, bubble, earnedToday, workedMin, expectedOut, parse, perSecond, status, won, type Rec } from './core'

const sched = { in: 9 * 60, out: 18 * 60 }
const days = (outs: number[]): Rec[] =>
  outs.map((out, i) => ({ date: `2026-11-${String(i + 1).padStart(2, '0')}`, in: 540, out }))

it('기록이 7일 미만이면 정해둔 퇴근 시각을 쓴다', () => {
  expect(expectedOut(sched, days([1083, 1083, 1083]))).toEqual({ at: 1080, learned: false })
})

it('7일 이상이면 평균 퇴근 시각(18:03)을 쓴다', () => {
  const recs = days([1080, 1085, 1083, 1081, 1084, 1082, 1086])
  expect(average(recs, 'out')).toBe(1083)
  expect(expectedOut(sched, recs)).toEqual({ at: 1083, learned: true })
})

it('출근 전·근무 중·초과·퇴근 상태와 말풍선', () => {
  const now = new Date(2026, 11, 3, 16, 30, 0)
  expect(bubble(status(sched, [], now))).toBe('출근 버튼 눌러줘!')
  const working = [{ date: '2026-12-03', in: 540 }]
  expect(bubble(status(sched, working, now))).toBe('퇴근까지 1시간 30분')
  expect(bubble(status(sched, working, new Date(2026, 11, 3, 18, 10)))).toBe('퇴근 시간 10분 지났어!')
  expect(bubble(status(sched, [{ date: '2026-12-03', in: 540, out: 1090 }], now))).toBe('퇴근 완료! 수고했어')
})

it('시각 입력 형식 검사', () => {
  expect(parse('18:03')).toBe(1083)
  expect(parse('24:00')).toBeNull()
})

it('월급으로 초당·오늘 번 돈 계산(월급 ÷ 209시간)', () => {
  const salary = 2_090_000 // 시급 1만 원
  expect(perSecond(salary) * 3600).toBeCloseTo(10_000)
  const now = new Date(2026, 11, 4, 12, 0, 0)
  expect(earnedToday(salary, { date: '2026-12-04', in: 540 }, now)).toBeCloseTo(30_000)
  expect(earnedToday(salary, { date: '2026-12-04', in: 540, out: 600 }, now)).toBeCloseTo(10_000)
  expect(earnedToday(salary, undefined, now)).toBe(0)
  expect(won(30000.9)).toBe('30,000원')
})

it('일한 시간: 지금까지, 퇴근했으면 퇴근 시각까지', () => {
  const now = new Date(2026, 11, 4, 12, 30, 0)
  expect(workedMin({ date: '2026-12-04', in: 540 }, now)).toBe(210)
  expect(workedMin({ date: '2026-12-04', in: 540, out: 1083 }, now)).toBe(543)
  expect(workedMin(undefined, now)).toBe(0)
})
