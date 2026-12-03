import { useEffect, useRef, useState } from 'react'
import { bubble, status } from './core'
import { useData } from './store'
import { Character, type Mood } from './Character'

declare global {
  interface Window {
    pet?: {
      onDir: (cb: (dir: 1 | -1) => void) => void
      onLanded: (cb: () => void) => void
      drag: (dx: number, dy: number) => void
      drop: () => void
      openDashboard: () => void
    }
  }
}

const POKE_LINES = ['간지러워!', '퇴근하고 싶다…', '일하는 중이야', '쓰담쓰담 좋아', '오늘도 화이팅!']

/**
 * 화면을 돌아다니는 펫. 창을 움직이는 일은 Electron 메인 프로세스가 하고, 여기선 그리기와 손길만 받는다.
 * 누르면 콕(poke), 누른 채 끌면 들어 올리기(held), 놓으면 떨어져 착지(land).
 */
export function Pet() {
  const { data, now } = useData()
  const [dir, setDir] = useState<1 | -1>(1)
  const [mood, setMood] = useState<Mood>(null)
  const [line, setLine] = useState<string | null>(null)
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const timer = useRef<number>(0)

  useEffect(() => {
    window.pet?.onDir(setDir)
    window.pet?.onLanded(() => {
      setMood('land')
      settle(450)
    })
  }, [])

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

  return (
    <div
      className={`pet${mood ? ` is-${mood}` : ''}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onDoubleClick={() => window.pet?.openDashboard()}
      title="누르면 반응, 끌면 들어 올리기, 두 번 누르면 대시보드"
    >
      <div className={`pet__bubble is-${line ? 'chat' : s.phase}`}>{line ?? bubble(s)}</div>
      <div className="pet__stage">
        {mood === 'poke' && <span className="pet__heart" aria-hidden="true">♥</span>}
        <Character dir={dir} phase={s.phase} mood={mood} />
      </div>
    </div>
  )
}
