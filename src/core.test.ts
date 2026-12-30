import { expect, it } from 'vitest'
import { average, bubble, earnedToday, workedMin, expectedOut, LUNCH, lunchNow, toggledLunch, parse, perSecond, punched, shouldAutoIn, status, won, type Rec } from './core'

it('점심: 정해둔 시간, 오늘 버튼으로 정한 시간이 있으면 그것만', () => {
  const at = (h: number, m: number) => new Date(2026, 11, 8, h, m)
  expect(lunchNow(LUNCH, undefined, at(12, 30))).toEqual(LUNCH)
  expect(lunchNow(LUNCH, undefined, at(13, 0))).toBeNull()
  // 11:30에 점심 가서 12:10에 끝냄 → 12:30은 점심 아님
  const today = { date: '2026-12-08', from: 690, to: 730 }
  expect(lunchNow(LUNCH, today, at(11, 40))).toBe(today)
  expect(lunchNow(LUNCH, today, at(12, 30))).toBeNull()
  // 어제 누른 건 오늘에 안 걸린다
  expect(lunchNow(LUNCH, { ...today, date: '2026-12-07' }, at(12, 30))).toEqual(LUNCH)
})

it('점심 버튼: 시작, 끝, 잘못 누름', () => {
  const at = (h: number, m: number) => new Date(2026, 11, 8, h, m)
  const date = '2026-12-08'
  const on = toggledLunch(LUNCH, undefined, at(11, 0))
  expect(on).toEqual({ date, from: 660, to: 720 })
  expect(toggledLunch(LUNCH, on, at(11, 40))).toEqual({ date, from: 660, to: 700 })
  // 바로 끝내면 없던 일 → 12시 점심이 그대로 온다
  expect(toggledLunch(LUNCH, on, at(11, 1))).toBeUndefined()
  // 정해둔 점심을 일찍 끝내면 다시 점심이 되지 않는다
  expect(lunchNow(LUNCH, toggledLunch(LUNCH, undefined, at(12, 2)), at(12, 3))).toBeNull()
  // 점심 시각이 뒤집혀 있으면 1시간
  expect(toggledLunch({ from: 840, to: 780 }, undefined, at(11, 0))).toEqual({ date, from: 660, to: 720 })
})

it('출퇴근 기록 남기기: 오늘 줄만 바뀐다', () => {
  const recs: Rec[] = [{ date: '2026-12-07', in: 540, out: 1080 }]
  const a = punched(recs, 'in', new Date(2026, 11, 8, 9, 5))
  expect(a).toEqual([recs[0], { date: '2026-12-08', in: 545 }])
  expect(punched(a, 'out', new Date(2026, 11, 8, 18, 0))[1]).toEqual({ date: '2026-12-08', in: 545, out: 1080 })
})

it('자동 출근은 평일, 기록 없음, 출근 3시간 전~퇴근 전에만', () => {
  const sch = { in: 540, out: 1080 }
  expect(shouldAutoIn(sch, [], new Date(2026, 11, 8, 8, 50))).toBe(true) // 화요일
  expect(shouldAutoIn(sch, [], new Date(2026, 11, 6, 8, 50))).toBe(false) // 일요일
  expect(shouldAutoIn(sch, [], new Date(2026, 11, 8, 5, 0))).toBe(false) // 너무 이름
  expect(shouldAutoIn(sch, [], new Date(2026, 11, 8, 18, 30))).toBe(false) // 퇴근 시각 지남
  expect(shouldAutoIn(sch, [{ date: '2026-12-08', in: 500 }], new Date(2026, 11, 8, 10, 0))).toBe(false)
})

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
