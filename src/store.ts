import { useEffect, useState } from 'react'
import { type Lunch, type Rec, type Schedule, LUNCH } from './core'

/*
 * 기기 안(localStorage)에만 둔다. 펫 창과 대시보드 창은 같은 출처라 같은 저장소를 보고,
 * 한쪽이 바꾸면 'storage' 이벤트로 다른 쪽이 따라온다.
 */
const KEY = 'leavepet:v1'

export interface Data {
  schedule: Schedule
  recs: Rec[]
  /** 고른 캐릭터 id (characters.ts). 'custom' 이면 customSrc 그림 */
  character?: string
  customSrc?: string
  /** 월급(원). 넣으면 오늘 번 돈을 보여준다 */
  salary?: number
  /** true 면 정시·퇴근 전 알림(말풍선과 푸시 알림)을 끈다 */
  noAlarm?: boolean
  /** true 면 PC 를 켤 때 퇴근펫을 자동으로 켜지 않는다 */
  noAutoStart?: boolean
  /** true 면 평일에 켜지거나 잠금을 풀 때 출근을 자동 기록한다 */
  autoIn?: boolean
  /** true 면 야근 때 펫이 화면 가운데로 오지 않는다 */
  noNag?: boolean
  /** 펫 크기 배율(0.8 작게, 1 보통, 1.3 크게) */
  petSize?: number
  /** 퇴근 후 할 일. 적은 날에만 쓴다 */
  todo?: { date: string; text: string }
  /** 매일 점심시간 */
  lunch: Lunch
  /** 오늘 점심 버튼으로 정한 점심. 그날엔 lunch 대신 쓴다 */
  lunchToday?: Lunch & { date: string }
}

const DEFAULT: Data = { schedule: { in: 9 * 60, out: 18 * 60 }, recs: [], lunch: LUNCH }

export function load(): Data {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...DEFAULT, ...(JSON.parse(raw) as Data) } : DEFAULT
  } catch {
    return DEFAULT
  }
}

/** 저장. 저장소가 가득 차면(큰 그림) false — 화면이 알려준다 */
export function save(d: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
    return true
  } catch {
    return false
  }
}

/** 저장된 값과 1초마다 바뀌는 지금 시각 */
export function useData() {
  const [data, setData] = useState(load)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000)
    const sync = (e: StorageEvent) => e.key === KEY && setData(load())
    addEventListener('storage', sync)
    return () => {
      clearInterval(tick)
      removeEventListener('storage', sync)
    }
  }, [])
  const update = (d: Data) => {
    if (!save(d)) return false
    setData(d)
    return true
  }
  return { data, now, update }
}
