import { useEffect, useRef, useState } from 'react'
import { bubble, dayKey, earnedToday, leftText, status, won, workedMin, type Phase } from './core'
import { chatLines, DIZZY_CLICKS, DIZZY_LINES, pick, REACTIONS, SHAKE_FLIPS, SHAKE_LINES, STUN_LINES, type Reaction } from './lines'
import { useData } from './store'
import { Character, type Mood } from './Character'
import { lookOf } from './characters'

declare global {
  interface Window {
    pet?: {
      onDir: (cb: (dir: 1 | -1) => void) => void
      onLanded: (cb: () => void) => void
      /** 0 쉬기, 1 걷기, 2 종종걸음 */
      onWalk: (cb: (gait: number) => void) => void
      drag: (dx: number, dy: number) => void
      drop: () => void
      openDashboard: () => void
      hover: (on: boolean) => void
      arch: string
      /** 맥: 새 버전 dmg 를 받아 연다 */
      getUpdate: (url: string) => void
      /** 0~1 받는 중, 1 다 받음, -1 실패 */
      onUpdateProgress: (cb: (p: number) => void) => void
    }
  }
}

/** 쉬는 동안 가끔 하는 동작. 상태마다 자주 하는 게 다르다(출근 전엔 꾸벅, 퇴근하면 춤) */
const ACTS = {
  before: ['nod', 'nod', 'stretch', 'look'],
  working: ['hop', 'stretch', 'look', 'spin', 'wiggle'],
  overtime: ['sigh', 'sigh', 'look', 'stretch'],
  done: ['wiggle', 'wiggle', 'hop', 'spin'],
} as const satisfies Record<Phase, readonly string[]>
type Act = (typeof ACTS)[Phase][number]

/**
 * 화면을 돌아다니는 펫. 창을 움직이는 일은 Electron 메인 프로세스가 하고, 여기선 그리기와 손길만 받는다.
 * 누르면 콕(poke), 누른 채 끌면 들어 올리기(held), 놓으면 떨어져 착지(land).
 */
export function Pet() {
  const { data, now } = useData()
  const [dir, setDir] = useState<1 | -1>(1)
  const [mood, setMood] = useState<Mood>(null)
  const [line, setLine] = useState<string | null>(null)
  // 브라우저·폰에는 걷는 창이 없으니 쉬는 상태로 시작한다
  const [gait, setGait] = useState(0)
  const walking = gait > 0
  const [act, setAct] = useState<Act | null>(null)
  const [react, setReact] = useState<Reaction>('poke')
  const [chat, setChat] = useState<string | null>(null)
  const clicks = useRef<number[]>([])
  /** 흔들기 감지: 좌우로 방향이 바뀐 순간들. shaken 이면 착지할 때 스턴 */
  const shake = useRef({ lastDx: 0, flips: [] as number[], shaken: false })
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const timer = useRef<number>(0)

  useEffect(() => {
    window.pet?.onDir(setDir)
    window.pet?.onWalk(setGait)
    window.pet?.onLanded(land)
  }, [])

  const s = status(data.schedule, data.recs, now)
  const latest = useRef(s)
  latest.current = s
  // 월급을 넣었으면 혼잣말에 오늘 번 돈도 섞는다
  const money = useRef<string | null>(null)
  const worked = useRef<string | null>(null)
  const todayRec = data.recs.find((r) => r.date === dayKey(now))
  money.current = data.salary && s.phase !== 'before' ? won(earnedToday(data.salary, todayRec, now)) : null
  // 일한 시간도 혼잣말에 섞는다(30분 넘게 일했을 때부터)
  const w = Math.floor(workedMin(todayRec, now))
  worked.current = w >= 30 ? leftText(w) : null

  // 쉬는 동안 6~12초마다 동작 하나. 걷거나 손에 잡혀 있을 땐 하지 않는다
  useEffect(() => {
    if (walking || mood) return
    let t = 0
    const next = () => {
      t = window.setTimeout(() => {
        setAct(pick(ACTS[latest.current.phase]))
        t = window.setTimeout(() => (setAct(null), next()), 1400)
      }, 6000 + Math.random() * 6000)
    }
    next()
    return () => (clearTimeout(t), setAct(null))
  }, [walking, mood])

  // 20~45초마다 5초 동안 혼잣말. 남은 시간 말풍선이 기본이고 혼잣말은 가끔만
  useEffect(() => {
    let t = 0
    const next = () => {
      t = window.setTimeout(() => {
        const { phase, left } = latest.current
        const m = money.current
        const wk = worked.current
        const roll = Math.random()
        setChat(
          wk && roll < 0.25
            ? phase === 'done'
              ? `오늘 ${wk} 일했어!`
              : pick([`벌써 ${wk} 일했어!`, `${wk}째 일하는 중`])
            : m && roll < 0.5
            ? phase === 'done'
              ? `오늘 ${m} 벌었어!`
              : pick([`지금까지 ${m} 벌었어!`, `벌써 ${m}!`, `${m} 벌었다~`])
            : pick(chatLines(phase, left, new Date())),
        )
        t = window.setTimeout(() => (setChat(null), next()), 5000)
      }, 20000 + Math.random() * 25000)
    }
    next()
    return () => clearTimeout(t)
  }, [])

  // 착지. 마구 흔들렸으면 스턴: 별이 돌고 비틀거린다
  function land() {
    if (shake.current.shaken) {
      shake.current.shaken = false
      setMood('stun')
      setLine(pick(STUN_LINES))
      settle(2800)
    } else {
      setMood('land')
      settle(450)
    }
  }

  const settle = (ms: number) => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setMood(null)
      setLine(null)
    }, ms)
  }

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    press.current = { x: e.screenX, y: e.screenY, moved: false }
  }
  const onMove = (e: React.PointerEvent) => {
    const p = press.current
    if (!p) return
    const dx = e.screenX - p.x
    const dy = e.screenY - p.y
    if (!p.moved && Math.hypot(dx, dy) < 4) return
    if (!p.moved) {
      p.moved = true
      clearTimeout(timer.current)
      shake.current = { lastDx: 0, flips: [], shaken: false }
      setMood('held')
      setLine('으앗 내려줘!')
    }
    const sh = shake.current
    if (Math.abs(dx) > 3) {
      if (sh.lastDx && Math.sign(dx) !== Math.sign(sh.lastDx)) {
        const t = Date.now()
        sh.flips = [...sh.flips.filter((f) => t - f < 1200), t]
        if (sh.flips.length >= SHAKE_FLIPS && !sh.shaken) {
          sh.shaken = true
          setLine(pick(SHAKE_LINES))
        }
      }
      sh.lastDx = dx
    }
    p.x = e.screenX
    p.y = e.screenY
    window.pet?.drag(dx, dy)
  }
  const onUp = () => {
    const p = press.current
    press.current = null
    if (!p) return
    if (p.moved) {
      setLine(null)
      // 데스크톱이 아니면(브라우저·폰) 떨어질 창이 없으니 바로 착지로 본다
      if (window.pet) window.pet.drop()
      else land()
      return
    }
    // 2초 안에 여러 번 누르면 어지러워한다. 아니면 반응 하나를 고른다
    const t = Date.now()
    clicks.current = [...clicks.current.filter((c) => t - c < 2000), t]
    const r: Reaction = clicks.current.length >= DIZZY_CLICKS ? 'dizzy' : pick(Object.keys(REACTIONS) as (keyof typeof REACTIONS)[])
    if (r === 'dizzy') clicks.current = []
    setReact(r)
    setMood('poke')
    setLine(pick(r === 'dizzy' ? DIZZY_LINES : REACTIONS[r]))
    settle(r === 'dizzy' ? 2200 : 1600)
  }

  const motion = mood ? ` is-${mood}${mood === 'poke' ? ` r-${react}` : ''}` : walking ? ` is-walking${gait === 2 ? ' is-trot' : ''}` : ` is-idle${act ? ` act-${act}` : ''}`

  return (
    <div className={`pet${motion}`}>
      <div className={`pet__bubble is-${line || chat ? 'chat' : s.phase}`}>{line ?? chat ?? bubble(s)}</div>
      {/* 잡는 곳은 캐릭터 몸만. 나머지 투명한 곳은 클릭이 뒤 화면으로 통과한다(electron/main.cjs) */}
      <div
        className="pet__stage"
        onPointerEnter={() => window.pet?.hover(true)}
        onPointerLeave={() => window.pet?.hover(false)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        // 손 뗀 신호를 놓쳐도(창 밖에서 떼기 등) 잡힌 채로 멈추지 않게
        onLostPointerCapture={onUp}
        onPointerCancel={onUp}
        onDoubleClick={() => window.pet?.openDashboard()}
        title="누르면 반응, 끌면 들어 올리기, 두 번 누르면 대시보드"
      >
        {mood === 'poke' && react === 'poke' && <span className="pet__heart" aria-hidden="true">♥</span>}
        {mood === 'poke' && react === 'dizzy' && <span className="pet__dizzy" aria-hidden="true">@</span>}
        {mood === 'stun' && (
          <span className="pet__stars" aria-hidden="true">
            <i>★</i>
            <i>★</i>
            <i>★</i>
          </span>
        )}
        {/* 놀라 뛸 땐 놀란 눈, 나머지 반응은 > < 눈 */}
        <Character dir={dir} phase={s.phase} mood={mood === 'poke' && react === 'jump' ? 'held' : mood} look={lookOf(data)} />
      </div>
    </div>
  )
}
