import { useEffect, useRef, useState } from 'react'
import { bubble, status } from './core'
import { useData } from './store'
import { Character, type Mood } from './Character'
import { lookOf } from './characters'

declare global {
  interface Window {
    pet?: {
      onDir: (cb: (dir: 1 | -1) => void) => void
      onLanded: (cb: () => void) => void
      onWalk: (cb: (walking: boolean) => void) => void
      drag: (dx: number, dy: number) => void
      drop: () => void
      openDashboard: () => void
      hover: (on: boolean) => void
    }
  }
}

const POKE_LINES = ['간지러워!', '퇴근하고 싶다…', '일하는 중이야', '쓰담쓰담 좋아', '오늘도 화이팅!']
/** 쉬는 동안 가끔 하는 동작 */
const ACTS = ['hop', 'stretch', 'look'] as const
type Act = (typeof ACTS)[number]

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
  const [walking, setWalking] = useState(false)
  const [act, setAct] = useState<Act | null>(null)
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const timer = useRef<number>(0)

  useEffect(() => {
    window.pet?.onDir(setDir)
    window.pet?.onWalk(setWalking)
    window.pet?.onLanded(() => {
      setMood('land')
      settle(450)
    })
  }, [])

  // 쉬는 동안 6~12초마다 동작 하나. 걷거나 손에 잡혀 있을 땐 하지 않는다
  useEffect(() => {
    if (walking || mood) return
    let t = 0
    const next = () => {
      t = window.setTimeout(() => {
        setAct(ACTS[Math.floor(Math.random() * ACTS.length)])
        t = window.setTimeout(() => (setAct(null), next()), 1400)
      }, 6000 + Math.random() * 6000)
    }
    next()
    return () => (clearTimeout(t), setAct(null))
  }, [walking, mood])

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
      setMood('held')
      setLine('으앗 내려줘!')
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
      else (setMood('land'), settle(450))
      return
    }
    setMood('poke')
    setLine(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)])
    settle(1600)
  }

  const s = status(data.schedule, data.recs, now)
  const motion = mood ? ` is-${mood}` : walking ? ' is-walking' : ` is-idle${act ? ` act-${act}` : ''}`

  return (
    <div className={`pet${motion}`}>
      <div className={`pet__bubble is-${line ? 'chat' : s.phase}`}>{line ?? bubble(s)}</div>
      {/* 잡는 곳은 캐릭터 몸만. 나머지 투명한 곳은 클릭이 뒤 화면으로 통과한다(electron/main.cjs) */}
      <div
        className="pet__stage"
        onPointerEnter={() => window.pet?.hover(true)}
        onPointerLeave={() => window.pet?.hover(false)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onDoubleClick={() => window.pet?.openDashboard()}
        title="누르면 반응, 끌면 들어 올리기, 두 번 누르면 대시보드"
      >
        {mood === 'poke' && <span className="pet__heart" aria-hidden="true">♥</span>}
        <Character dir={dir} phase={s.phase} mood={mood} look={lookOf(data)} />
      </div>
    </div>
  )
}
