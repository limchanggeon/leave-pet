import { average, dayKey, fmt, leftText, LEARN_DAYS, minuteOf, parse, status } from './core'
import { useData } from './store'
import { Character } from './Character'

export function Dashboard() {
  const { data, now, update } = useData()
  const { schedule, recs } = data
  const s = status(schedule, recs, now)
  const key = dayKey(now)
  const today = recs.find((r) => r.date === key)
  const avgIn = average(recs, 'in')
  const avgOut = average(recs, 'out')
  const days = recs.filter((r) => r.out !== undefined).length

  const punch = (kind: 'in' | 'out') => {
    const rest = recs.filter((r) => r.date !== key)
    update({ ...data, recs: [...rest, { ...today, date: key, [kind]: minuteOf(now) }] })
  }
  const setTime = (kind: 'in' | 'out', v: string) => {
    const m = parse(v)
    if (m !== null) update({ ...data, schedule: { ...schedule, [kind]: m } })
  }

  const big =
    s.phase === 'working' ? leftText(s.left) : s.phase === 'overtime' ? `+${leftText(-s.left)}` : s.phase === 'done' ? '퇴근!' : '출근 전'

  return (
    <main className="dash">
      <header className="dash__head">
        <Character dir={1} phase={s.phase} />
        <h1>퇴근펫</h1>
        <p className="dash__date">{now.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</p>
      </header>

      <section className="board">
        <p className="board__label">{s.phase === 'working' ? '퇴근까지' : s.phase === 'overtime' ? '퇴근 시간 지남' : '오늘'}</p>
        <p className="board__big">{big}</p>
        <p className="board__sub">
          오늘 퇴근 기준 {fmt(s.at)} {s.learned ? '· 평균 반영' : `· 정해둔 시각 (기록 ${days}/${LEARN_DAYS}일)`}
        </p>
        <div className="board__btns">
          <button type="button" disabled={today?.in !== undefined} onClick={() => punch('in')}>
            출근 {today?.in !== undefined && fmt(today.in)}
          </button>
          <button type="button" className="is-out" disabled={today?.in === undefined || today?.out !== undefined} onClick={() => punch('out')}>
            퇴근 {today?.out !== undefined && fmt(today.out)}
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>출퇴근 시간</h2>
        <div className="row">
          <label>
            출근
            <input type="time" value={fmt(schedule.in)} onChange={(e) => setTime('in', e.target.value)} />
          </label>
          <label>
            퇴근
            <input type="time" value={fmt(schedule.out)} onChange={(e) => setTime('out', e.target.value)} />
          </label>
        </div>
        <p className="hint">기록이 {LEARN_DAYS}일 이상 쌓이면 최근 평균 퇴근 시각을 기준으로 남은 시간을 알려줘요.</p>
      </section>

      <section className="panel">
        <h2>평균</h2>
        <div className="row stats">
          <div>
            <span>평균 출근</span>
            <strong>{avgIn === null ? '—' : fmt(avgIn)}</strong>
          </div>
          <div>
            <span>평균 퇴근</span>
            <strong>{avgOut === null ? '—' : fmt(avgOut)}</strong>
          </div>
          <div>
            <span>기록</span>
            <strong>{days}일</strong>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>최근 기록</h2>
        <ul className="log">
          {[...recs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14).map((r) => (
            <li key={r.date}>
              <span>{r.date}</span>
              <span>{r.in !== undefined ? fmt(r.in) : '—'} → {r.out !== undefined ? fmt(r.out) : '—'}</span>
            </li>
          ))}
          {recs.length === 0 && <li className="empty">아직 기록이 없어요. 출근 버튼부터 눌러보세요.</li>}
        </ul>
      </section>
    </main>
  )
}
