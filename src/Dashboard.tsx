import { type Rec, average, dayKey, earnedToday, perSecond, won, workedMin, fmt, leftText, LEARN_DAYS, lunchNow, minuteOf, parse, punched, status } from './core'
import { useData } from './store'
import { Character } from './Character'
import { BUILTIN, CUSTOM_ID, lookOf, shrinkImage } from './characters'
import { useState } from 'react'
import { useUpdate, VERSION } from './update'

export function Dashboard() {
  const { data, now, update } = useData()
  const [pickError, setPickError] = useState<string | null>(null)
  const newer = useUpdate()
  /** 새 버전 받는 진행률: null 안 받음, 0~1 받는 중, 1 다 받음, -1 실패 */
  const [got, setGot] = useState<number | null>(null)
  const look = lookOf(data)
  const { schedule, recs } = data
  const s = status(schedule, recs, now)
  const key = dayKey(now)
  const today = recs.find((r) => r.date === key)
  const avgIn = average(recs, 'in')
  const avgOut = average(recs, 'out')
  const days = recs.filter((r) => r.out !== undefined).length

  const punch = (kind: 'in' | 'out') => update({ ...data, recs: punched(recs, kind, now) })
  const lunch = lunchNow(data.lunch, data.lunchToday, now)
  const working = today?.in !== undefined && today.out === undefined
  // 점심 버튼: 점심 중이면 지금 끝내고, 아니면 지금부터 정해둔 점심 길이만큼
  const toggleLunch = () => {
    const m = minuteOf(now)
    update({ ...data, lunchToday: { date: key, ...(lunch ? { from: lunch.from, to: m } : { from: m, to: m + data.lunch.to - data.lunch.from }) } })
  }
  const setLunch = (kind: 'from' | 'to', v: string) => {
    const m = parse(v)
    const next = m === null ? null : { ...data.lunch, [kind]: m }
    if (next && next.from < next.to) update({ ...data, lunch: next })
  }
  // 기록 고치기: 버튼을 제때 못 눌렀으면 시각을 직접 넣는다. 비우면 그 칸을 지운다
  const editRec = (date: string, kind: 'in' | 'out', v: string) => {
    const m = v === '' ? undefined : parse(v)
    if (m === null) return
    const next: Rec = { ...recs.find((r) => r.date === date), date, [kind]: m }
    if (m === undefined) delete next[kind]
    const rest = recs.filter((r) => r.date !== date)
    update({ ...data, recs: next.in === undefined && next.out === undefined ? rest : [...rest, next] })
  }
  // 오늘 줄은 버튼을 안 눌렀어도 보여서 바로 시각을 넣을 수 있다
  const shown = [...recs.filter((r) => r.date !== key), today ?? { date: key }].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14)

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
        <a
          className="newver"
          href={newer.url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            // 맥: 앱이 직접 받아서 설치 창을 연다
            if (!newer.direct || !window.pet) return
            e.preventDefault()
            if (got !== null && got >= 0) return // 받는 중이거나 이미 받음. 실패했으면 다시 받는다
            setGot(0)
            window.pet.onUpdateProgress(setGot)
            window.pet.getUpdate(newer.url)
          }}
        >
          새 버전 {newer.version}이 나왔어요{' '}
          <b>{got === null ? '받기' : got < 0 ? '실패' : got < 1 ? `받는 중 ${Math.round(got * 100)}%` : '다 받았어요'}</b>
          <small>
            {got === 1
              ? '열린 창에서 앱을 응용 프로그램(Applications) 폴더로 끌어 놓으면 설치돼요. 기록은 그대로 남아요'
              : got !== null && got < 0
                ? '다시 눌러 주세요'
                : '설치해도 기록은 그대로 남아요'}
          </small>
        </a>
      )}

      <section className="board">
        <p className="board__label">{s.phase === 'working' ? '퇴근까지' : s.phase === 'overtime' ? '퇴근 시간 지남' : '오늘'}</p>
        <p className="board__big">{big}</p>
        <p className="board__sub">
          오늘 퇴근 기준 {fmt(s.at)} {s.learned ? '· 평균 반영' : `· 정해둔 시각 (기록 ${days}/${LEARN_DAYS}일)`}
        </p>
        {today?.in !== undefined && (
          <p className="board__worked">
            {today.out !== undefined ? '오늘' : '지금까지'} <b>{leftText(Math.floor(workedMin(today, now)))}</b> 근무
          </p>
        )}
        {data.salary ? (
          <p className="board__money">
            오늘 번 돈 <b>{won(earnedToday(data.salary, today, now))}</b>
            <span>
              초당 {perSecond(data.salary).toFixed(1)}원 · 분당 {won(perSecond(data.salary) * 60)}
            </span>
          </p>
        ) : null}
        {working && lunch && (
          <p className="board__lunch">
            점심시간 · <b>{fmt(lunch.to)}</b>까지
          </p>
        )}
        <div className="board__btns">
          <button type="button" disabled={today?.in !== undefined} onClick={() => punch('in')}>
            출근 {today?.in !== undefined && fmt(today.in)}
          </button>
          <button type="button" className="is-lunch" disabled={!working} onClick={toggleLunch}>
            {lunch ? '점심 끝' : '점심'}
          </button>
          <button type="button" className="is-out" disabled={today?.in === undefined || today?.out !== undefined} onClick={() => punch('out')}>
            퇴근 {today?.out !== undefined && fmt(today.out)}
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>월급</h2>
        <label className="salary">
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="10"
            placeholder="예: 300"
            value={data.salary ? Math.round(data.salary / 10000) : ''}
            onChange={(e) => {
              const v = Number(e.target.value)
              update({ ...data, salary: v > 0 ? v * 10000 : undefined })
            }}
          />
          만원
        </label>
        <p className="hint">월급 ÷ 209시간으로 시급을 계산해서, 출근한 뒤 번 돈을 1초마다 보여줘요. 기기 안에만 저장돼요.</p>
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
        <div className="row">
          <label>
            점심 시작
            <input type="time" value={fmt(data.lunch.from)} onChange={(e) => setLunch('from', e.target.value)} />
          </label>
          <label>
            점심 끝
            <input type="time" value={fmt(data.lunch.to)} onChange={(e) => setLunch('to', e.target.value)} />
          </label>
        </div>
        <p className="hint">점심은 매일 이 시간이에요. 다른 때 먹으면 점심 버튼을 누르세요. 지금부터 같은 길이만큼 점심이고, 일찍 끝나면 한 번 더 누르면 돼요.</p>
        <p className="hint">기록이 {LEARN_DAYS}일 이상 쌓이면 최근 평균 퇴근 시각을 기준으로 남은 시간을 알려줘요.</p>
      </section>

      {/* 펫은 PC 앱에만 있다 */}
      {window.pet && (
        <section className="panel">
          <h2>펫 설정</h2>
          <div className="row">
            <label>
              퇴근 후 할 일
              <input
                type="text"
                maxLength={30}
                placeholder="예: 헬스"
                value={data.todo?.date === key ? data.todo.text : ''}
                onChange={(e) => update({ ...data, todo: e.target.value ? { date: key, text: e.target.value } : undefined })}
              />
            </label>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={!data.noAlarm} onChange={(e) => update({ ...data, noAlarm: !e.target.checked || undefined })} />
            정시·퇴근 1시간 전·30분 전·점심 알림
          </label>
          <label className="toggle">
            <input type="checkbox" checked={!data.noAutoStart} onChange={(e) => update({ ...data, noAutoStart: !e.target.checked || undefined })} />
            PC 켜면 퇴근펫 자동 실행
          </label>
          <label className="toggle">
            <input type="checkbox" checked={!!data.autoIn} onChange={(e) => update({ ...data, autoIn: e.target.checked || undefined })} />
            평일에 켜거나 잠금을 풀면 자동 출근 기록
          </label>
          <label className="toggle">
            <input type="checkbox" checked={!data.noNag} onChange={(e) => update({ ...data, noNag: !e.target.checked || undefined })} />
            야근하면 펫이 화면 가운데로 와서 떼쓰기
          </label>
          <label className="toggle">
            펫 크기
            <select value={String(data.petSize ?? 1)} onChange={(e) => update({ ...data, petSize: e.target.value === '1' ? undefined : Number(e.target.value) })}>
              <option value="0.8">작게</option>
              <option value="1">보통</option>
              <option value="1.3">크게</option>
            </select>
          </label>
          <p className="hint">
            퇴근 후 할 일은 오늘만 기억하고, 퇴근할 때 펫이 알려줘요. Ctrl+Alt+Shift+L(맥은 ⌘+Option+Shift+L)을 누르면 어디서든 출근·퇴근이 찍혀요. 펫을 오른쪽 클릭하면 25분 집중 타이머를 켤 수 있어요.
          </p>
        </section>
      )}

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
          {shown.map((r) => (
            <li key={r.date}>
              <span>
                {r.date === key ? '오늘' : r.date}
                {r.in !== undefined && r.out !== undefined && <small className="log__dur">{leftText(r.out - r.in)}</small>}
              </span>
              <span className="log__times">
                <input type="time" aria-label={`${r.date} 출근 시각`} value={r.in !== undefined ? fmt(r.in) : ''} onChange={(e) => editRec(r.date, 'in', e.target.value)} />
                →
                <input type="time" aria-label={`${r.date} 퇴근 시각`} value={r.out !== undefined ? fmt(r.out) : ''} onChange={(e) => editRec(r.date, 'out', e.target.value)} />
              </span>
            </li>
          ))}
        </ul>
        <p className="hint">버튼을 제때 못 눌렀으면 여기서 시각을 고치거나 직접 넣을 수 있어요. 비우면 지워져요.</p>
      </section>
      <p className="dash__ver">퇴근펫 v{VERSION}</p>
    </main>
  )
}
