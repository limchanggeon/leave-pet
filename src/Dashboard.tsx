import { average, dayKey, fmt, leftText, LEARN_DAYS, minuteOf, parse, status } from './core'
import { useData } from './store'
import { Character } from './Character'
import { BUILTIN, CUSTOM_ID, lookOf, shrinkImage } from './characters'
import { useState } from 'react'
import { useUpdate, VERSION } from './update'

export function Dashboard() {
  const { data, now, update } = useData()
  const [pickError, setPickError] = useState<string | null>(null)
  const newer = useUpdate()
  const look = lookOf(data)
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
        <Character dir={1} phase={s.phase} look={lookOf(data)} />
        <h1>퇴근펫</h1>
        <p className="dash__date">{now.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</p>
      </header>

      {newer && (
        <a className="newver" href={newer.url} target="_blank" rel="noreferrer">
          새 버전 {newer.version}이 나왔어요 <b>받기</b>
          <small>설치해도 기록은 그대로 남아요</small>
        </a>
      )}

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
        <h2>캐릭터</h2>
        <div className="chars">
          {BUILTIN.map((l) => (
            <button key={l.id} type="button" className={`chars__item${look.id === l.id ? ' is-on' : ''}`} onClick={() => update({ ...data, character: l.id })}>
              {l.Svg ? <l.Svg phase="working" /> : <img src={l.src} alt="" />}
              <span>{l.name}</span>
            </button>
          ))}
          {data.customSrc && (
            <button type="button" className={`chars__item${look.id === CUSTOM_ID ? ' is-on' : ''}`} onClick={() => update({ ...data, character: CUSTOM_ID })}>
              <img src={data.customSrc} alt="" />
              <span>내 그림</span>
            </button>
          )}
          <label className="chars__item chars__add">
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                try {
                  const src = await shrinkImage(f)
                  setPickError(update({ ...data, character: CUSTOM_ID, customSrc: src }) ? null : '그림이 너무 커서 저장하지 못했어요')
                } catch (err) {
                  setPickError(err instanceof Error ? err.message : '그림을 읽지 못했어요')
                }
              }}
            />
            <span className="chars__plus">+</span>
            <span>내 그림 올리기</span>
          </label>
        </div>
        <p className="hint">배경이 투명한 PNG가 가장 예뻐요. 오른쪽을 보는 그림이면 걷는 방향에 맞춰 뒤집혀요.</p>
        {pickError && <p className="hint is-error">{pickError}</p>}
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
      <p className="dash__ver">퇴근펫 v{VERSION}</p>
    </main>
  )
}
