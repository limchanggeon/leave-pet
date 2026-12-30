import { useEffect, useRef, useState } from 'react'
import { bubble, dayKey, earnedToday, fmt, leftText, lunchNow, minuteOf, punched, shouldAutoIn, status, won, workedMin, type Phase } from './core'
import { alarmLine, chatLines, DIZZY_CLICKS, DIZZY_LINES, FRIDAY_LINES, NAP_LINE, pick, REACTIONS, secretLine, SHAKE_FLIPS, SHAKE_LINES, STUN_LINES, THROW_LINES, WAKE_LINES, type Reaction } from './lines'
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
      /** 누른 순간(창 안 위치). 그 자리에 멈춰 손에 붙는다 */
      grab: (x: number, y: number) => void
      /** 끌지 않고 뗌 */
      release: () => void
      /** 커서를 따라 옮기기 */
      drag: () => void
      /** 놓기. 세게 던졌으면 그 속도(16ms 당 px) */
      drop: (vx?: number, vy?: number) => void
      nap: (on: boolean) => void
      /** 야근 중: 화면 가운데로 와서 떼쓰기 */
      nag: (on: boolean) => void
      /** 펫 크기 배율 */
      size: (f: number) => void
      autoStart: (on: boolean) => void
      /** 잠자기에서 깨거나 잠금을 풀었을 때 */
      onWake: (cb: () => void) => void
      /** 출퇴근 단축키 */
      onPunch: (cb: () => void) => void
      /** 오른쪽 클릭 메뉴의 집중 타이머 */
      onFocus: (cb: () => void) => void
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

/** OS 알림. 데스크톱 앱에서만 */
const notify = (body: string) => {
  if (window.pet) new Notification('퇴근펫', { body })
}

const CONFETTI = ['#ff6b8a', '#ffd25c', '#7eb6ff', '#7ee3b2', '#c59bff', '#ffa24c', '#ff6b8a', '#ffd25c', '#7eb6ff', '#7ee3b2', '#c59bff', '#ffa24c']

/**
 * 화면을 돌아다니는 펫. 창을 움직이는 일은 Electron 메인 프로세스가 하고, 여기선 그리기와 손길만 받는다.
 * 누르면 콕(poke), 누른 채 끌면 들어 올리기(held), 놓으면 떨어져 착지(land).
 */
export function Pet() {
  const { data, now, update } = useData()
  const latestData = useRef(data)
  latestData.current = data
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
  const dblTimer = useRef<number>(0)
  // 이스터에그: 길게 누르면 낮잠, 세게 던지면 날아감, 금요일 퇴근하면 파티
  const [nap, setNap] = useState(false)
  const napTimer = useRef<number>(0)
  const napJustStarted = useRef(false)
  const thrown = useRef(false)
  const trail = useRef<{ t: number; x: number; y: number }[]>([])
  const [party, setParty] = useState(false)
  // 집중 타이머(오른쪽 클릭 메뉴): 25분 집중 → 5분 쉬기
  const [focus, setFocus] = useState<{ rest: boolean; until: number } | null>(null)
  const latestFocus = useRef(focus)
  latestFocus.current = focus

  useEffect(() => {
    window.pet?.onDir(setDir)
    window.pet?.onWalk(setGait)
    window.pet?.onLanded(land)
  }, [])

  useEffect(() => {
    const p = window.pet
    if (!p) return
    const say = (l: string) => {
      setLine(l)
      settle(3000)
    }
    // 켜질 때, 잠자기·잠금에서 돌아올 때 자동 출근(설정을 켠 사람만)
    const autoIn = () => {
      const d = latestData.current
      const t = new Date()
      if (!d.autoIn || !shouldAutoIn(d.schedule, d.recs, t)) return
      update({ ...d, recs: punched(d.recs, 'in', t) })
      say('출근 기록했어! 오늘도 화이팅')
    }
    autoIn()
    p.onWake(autoIn)
    // 단축키: 출근 전이면 출근, 출근했으면 퇴근
    p.onPunch(() => {
      const d = latestData.current
      const t = new Date()
      const today = d.recs.find((r) => r.date === dayKey(t))
      if (today?.out !== undefined) return say('오늘은 이미 퇴근했어!')
      // 단축키를 길게 누르면 신호가 여러 번 온다 — 출근하자마자 퇴근이 찍히지 않게
      if (today?.in === minuteOf(t)) return say('방금 출근했어!')
      const kind = today?.in === undefined ? 'in' : 'out'
      update({ ...d, recs: punched(d.recs, kind, t) })
      notify(kind === 'in' ? '출근 기록했어요' : '퇴근 기록했어요')
      say(kind === 'in' ? '출근! 오늘도 화이팅' : '퇴근! 수고했어')
    })
    p.onFocus(() => {
      const on = !latestFocus.current
      setFocus(on ? { rest: false, until: Date.now() + 25 * 60000 } : null)
      say(on ? '25분 집중 시작!' : '집중 그만!')
    })
  }, [])

  useEffect(() => {
    if (!focus || now.getTime() < focus.until) return
    notify(focus.rest ? '쉬는 시간 끝! 다시 힘내자' : '25분 집중 끝! 5분 쉬자')
    setFocus(focus.rest ? null : { rest: true, until: now.getTime() + 5 * 60000 })
  }, [now, focus])

  const s = status(data.schedule, data.recs, now)
  const latest = useRef(s)
  latest.current = s

  // 기본 말풍선은 6초마다 돌아간다: 퇴근까지 남은 시간 → 근무한 시간 → 번 돈(월급을 넣었으면). 번 돈은 1초마다 오른다
  const todayRec = data.recs.find((r) => r.date === dayKey(now))
  const w = Math.floor(workedMin(todayRec, now))
  const done = s.phase === 'done'
  const info = [bubble(s)]
  if (w > 0) info.push(done ? `오늘 ${leftText(w)} 근무했어` : `${leftText(w)}째 근무 중`)
  if (w > 0 && data.salary) info.push(`${done ? '오늘' : '지금까지'} ${won(earnedToday(data.salary, todayRec, now))} 벌었어`)
  const todo = data.todo?.date === dayKey(now) ? data.todo.text : undefined
  // 말풍선은 창 너비(240px)를 넘으면 잘린다
  const shortTodo = todo && [...todo].length > 12 ? `${[...todo].slice(0, 12).join('')}…` : todo
  if (done && todo) info.push(`오늘 할 일: ${shortTodo}`)
  const alarm = data.noAlarm ? undefined : alarmLine(s.phase, s.left, now)
  const focusLine = focus && `${focus.rest ? '쉬는 중' : '집중 중'} ${Math.ceil((focus.until - now.getTime()) / 60000)}분 남음`
  const lunch = (s.phase === 'working' || s.phase === 'overtime') && lunchNow(data.lunch, data.lunchToday, now)
  const lunchLine = lunch ? `점심시간! ${fmt(lunch.to)}까지 맛있게 먹어` : undefined
  const main = alarm ?? focusLine ?? lunchLine ?? secretLine(now) ?? info[Math.floor(now.getTime() / 6000) % info.length]

  // 같은 알림은 그 1분 동안 한 번만. 점심 시작·끝이 정각과 겹치면 점심만 알린다. 점심 중에 켜면 점심은 알리지 않는다
  const prevLunch = useRef(!!lunch)
  useEffect(() => {
    const turned = prevLunch.current !== !!lunch
    prevLunch.current = !!lunch
    if (turned && !data.noAlarm && s.phase !== 'done') notify(lunch ? '점심시간이야! 맛있게 먹어' : '점심 끝! 오후도 힘내자')
    else if (alarm) notify(alarm)
  }, [!!lunch, alarm])

  useEffect(() => window.pet?.nag(s.phase === 'overtime' && !data.noNag), [s.phase, data.noNag])
  useEffect(() => window.pet?.size(data.petSize ?? 1), [data.petSize])
  useEffect(() => window.pet?.autoStart(!data.noAutoStart), [data.noAutoStart])

  // 금요일에 퇴근하는 순간 파티. 이미 퇴근한 채로 켜면 하지 않는다
  const prevPhase = useRef(s.phase)
  useEffect(() => {
    const was = prevPhase.current
    prevPhase.current = s.phase
    if (was === 'done' || s.phase !== 'done') return
    if (todo) notify(`퇴근! 오늘 할 일: ${todo}`)
    if (now.getDay() !== 5) {
      if (todo) {
        setLine(`퇴근! 이제 ${shortTodo}`)
        settle(5000)
      }
      return
    }
    setNap(false)
    setReact('wiggle')
    setMood('poke')
    setLine(pick(FRIDAY_LINES))
    setParty(true)
    settle(5000)
    const t = window.setTimeout(() => setParty(false), 5000)
    return () => clearTimeout(t)
  }, [s.phase])

  useEffect(() => window.pet?.nap(nap), [nap])

  // 쉬는 동안 6~12초마다 동작 하나. 걷거나 손에 잡혀 있을 땐 하지 않는다
  useEffect(() => {
    if (walking || mood || nap) return
    let t = 0
    const next = () => {
      t = window.setTimeout(() => {
        setAct(pick(ACTS[latest.current.phase]))
        t = window.setTimeout(() => (setAct(null), next()), 1400)
      }, 6000 + Math.random() * 6000)
    }
    next()
    return () => (clearTimeout(t), setAct(null))
  }, [walking, mood, nap])

  // 20~45초마다 5초 동안 혼잣말. 남은 시간 말풍선이 기본이고 혼잣말은 가끔만
  useEffect(() => {
    let t = 0
    const next = () => {
      t = window.setTimeout(() => {
        const { phase, left } = latest.current
        setChat(pick(chatLines(phase, left, new Date())))
        t = window.setTimeout(() => (setChat(null), next()), 5000)
      }, 20000 + Math.random() * 25000)
    }
    next()
    return () => clearTimeout(t)
  }, [])

  // 착지. 마구 흔들렸으면 스턴: 별이 돌고 비틀거린다
  function land() {
    if (thrown.current && !shake.current.shaken) {
      thrown.current = false
      setMood('land')
      setLine(pick(THROW_LINES))
      settle(1800)
      return
    }
    thrown.current = false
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
    // 오른쪽 클릭은 메뉴만. 메뉴가 뜨면 손 뗀 신호가 안 와서 잡힌 채로 남는다
    if (e.button !== 0) return
    clearTimeout(dblTimer.current)
    e.currentTarget.setPointerCapture(e.pointerId)
    window.pet?.grab(e.clientX, e.clientY)
    press.current = { x: e.screenX, y: e.screenY, moved: false }
    trail.current = [{ t: e.timeStamp, x: e.screenX, y: e.screenY }]
    // 3초 동안 꾹 누르고 있으면 낮잠(이미 자고 있으면 누르기로 깨운다)
    clearTimeout(napTimer.current)
    if (!nap)
      napTimer.current = window.setTimeout(() => {
        napJustStarted.current = true
        setNap(true)
        setMood(null)
        setLine(null)
      }, 3000)
  }
  const onMove = (e: React.PointerEvent) => {
    const p = press.current
    if (!p) return
    if (!(e.buttons & 1)) return onUp() // 손 뗀 신호를 놓쳤다
    const dx = e.screenX - p.x
    const dy = e.screenY - p.y
    if (!p.moved && Math.hypot(dx, dy) < 4) return
    trail.current = [...trail.current.filter((q) => e.timeStamp - q.t < 80), { t: e.timeStamp, x: e.screenX, y: e.screenY }]
    if (!p.moved) {
      p.moved = true
      clearTimeout(napTimer.current)
      setNap(false)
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
    window.pet?.drag()
  }
  const onUp = () => {
    const p = press.current
    press.current = null
    if (!p) return
    clearTimeout(napTimer.current)
    if (p.moved) {
      setLine(null)
      // 놓기 직전 0.1초 동안의 속도. 빠르면 던진 것(멈췄다 놓으면 기록이 없어 그냥 놓기)
      const recent = trail.current.filter((q) => performance.now() - q.t < 100)
      const a = recent[0]
      const b = recent[recent.length - 1]
      // 한 프레임(16ms)보다 짧게 재면 손끝이 살짝 떨린 것도 세게 던진 걸로 보인다
      const dt = a && b ? Math.max(16, b.t - a.t) : 16
      const vx = a && b ? ((b.x - a.x) / dt) * 16 : 0
      const vy = a && b ? ((b.y - a.y) / dt) * 16 : 0
      thrown.current = Math.hypot(vx, vy) > 25
      // 데스크톱이 아니면(브라우저·폰) 떨어질 창이 없으니 바로 착지로 본다
      if (window.pet) thrown.current ? window.pet.drop(vx, vy) : window.pet.drop()
      else land()
      return
    }
    window.pet?.release()
    if (napJustStarted.current) return void (napJustStarted.current = false)
    if (nap) {
      setNap(false)
      setLine(pick(WAKE_LINES))
      return settle(1600)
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
    <div className={`pet${motion}`} style={{ '--size': data.petSize ?? 1 } as React.CSSProperties}>
      <div className={`pet__bubble is-${nap || line || chat ? 'chat' : s.phase}`}>{nap ? NAP_LINE : (line ?? chat ?? main)}</div>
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
        onDoubleClick={() => {
          // 콕콕 연달아 누르다 생긴 더블클릭은 무시: 바로 앞(1초)에 누른 게 없고, 0.4초 안에 또 누르지 않을 때만 연다
          if (clicks.current.filter((c) => Date.now() - c < 1000).length !== 2) return
          dblTimer.current = window.setTimeout(() => window.pet?.openDashboard(), 400)
        }}
        title="누르면 반응, 끌면 들어 올리기, 두 번 누르면 대시보드"
      >
        {party && (
          <span className="pet__confetti" aria-hidden="true">
            {CONFETTI.map((c, i) => (
              <i key={i} style={{ background: c, '--x': `${(i - 5.5) * 11}px`, animationDelay: `${(i % 4) * 0.15}s` } as React.CSSProperties} />
            ))}
          </span>
        )}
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
        <Character dir={dir} phase={nap ? 'before' : s.phase} mood={mood === 'poke' && react === 'jump' ? 'held' : mood} walking={walking} look={lookOf(data)} />
      </div>
    </div>
  )
}
