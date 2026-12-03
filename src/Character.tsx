import type { Phase } from './core'

/** 손길에 따른 잠깐의 표정. 없으면 근무 상태(phase) 표정을 쓴다 */
export type Mood = 'poke' | 'held' | 'land' | null

const LINE = '#4A3B35'
const MILK = '#FFFDF8'
const PINK = '#FFB5C0'
const BLUE = '#7EB6FF'

/**
 * 펫 캐릭터: 사원증 건 찹쌀떡 고양이. 오른쪽을 보고, dir 로 좌우를 뒤집는다.
 * 표정은 상태를 따른다 — 출근 전 졸린 눈, 근무 중 점 눈, 초과 근무 ㅠㅠ, 퇴근하면 웃는 눈.
 * 움직임(말랑하게 튀기·발·눈 깜빡임)은 style.css 의 pet__* 클래스에 있다.
 */
export function Character({ dir, phase, mood = null }: { dir: 1 | -1; phase: Phase; mood?: Mood }) {
  const stroke = { stroke: LINE, strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const }
  const eyes =
    mood === 'poke' ? (
      <g {...stroke}>
        <path d="M66 55l6 3-6 3" />
        <path d="M92 55l-6 3 6 3" />
      </g>
    ) : mood === 'held' ? (
      <g>
        <circle cx="70" cy="57" r="4.6" fill="#fff" stroke={LINE} strokeWidth="2" />
        <circle cx="88" cy="57" r="4.6" fill="#fff" stroke={LINE} strokeWidth="2" />
        <circle cx="70" cy="57" r="1.8" fill={LINE} />
        <circle cx="88" cy="57" r="1.8" fill={LINE} />
      </g>
    ) : phase === 'done' ? (
      <g {...stroke}>
        <path d="M66 59q4-5 8 0" />
        <path d="M84 59q4-5 8 0" />
      </g>
    ) : phase === 'overtime' ? (
      <g>
        <g {...stroke}>
          <path d="M65 59l8-3" />
          <path d="M93 59l-8-3" />
        </g>
        <path d="M69 62q-1.5 5 0 7q1.5-2 0-7z" fill={BLUE} />
        <path d="M89 62q-1.5 5 0 7q1.5-2 0-7z" fill={BLUE} />
      </g>
    ) : phase === 'before' ? (
      <g {...stroke}>
        <path d="M66 59h8" />
        <path d="M84 59h8" />
      </g>
    ) : (
      <g className="pet__eyes">
        <circle cx="70" cy="58" r="3.6" fill={LINE} />
        <circle cx="88" cy="58" r="3.6" fill={LINE} />
        <circle cx="71.2" cy="56.8" r="1.2" fill="#fff" />
        <circle cx="89.2" cy="56.8" r="1.2" fill="#fff" />
      </g>
    )

  return (
    <svg className="pet__body" viewBox="0 0 120 110" style={{ transform: `scaleX(${dir})` }} aria-hidden="true">
      <ellipse cx="60" cy="104" rx="34" ry="4" fill="rgba(0,0,0,.12)" />

      {/* 발 */}
      <ellipse className="pet__leg l1" cx="42" cy="99" rx="8" ry="5" fill={MILK} stroke={LINE} strokeWidth="2.2" />
      <ellipse className="pet__leg l2" cx="76" cy="99" rx="8" ry="5" fill={MILK} stroke={LINE} strokeWidth="2.2" />

      {/* 귀 */}
      <path d="M30 40q-2-20 8-22q8 2 14 12" fill={MILK} stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M36 34q0-9 3-10q4 2 7 7" fill={PINK} />
      <path d="M80 28q8-12 16-10q8 6 2 24" fill={MILK} stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M86 28q5-6 9-5q4 4 1 12" fill={PINK} />

      {/* 찹쌀떡 몸 */}
      <path d="M20 98C10 98 8 84 10 70C13 44 34 26 60 26S107 44 110 70C112 84 110 98 100 98Z" fill={MILK} stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />

      {eyes}
      <ellipse cx="64" cy="67" rx="5" ry="3" fill={PINK} opacity="0.8" />
      <ellipse cx="95" cy="67" rx="5" ry="3" fill={PINK} opacity="0.8" />
      {mood === 'held' ? (
        <ellipse cx="79" cy="66" rx="2.6" ry="3.2" fill={LINE} />
      ) : (
        <path d="M76 64q1.5 2.2 3 0q1.5 2.2 3 0" {...stroke} strokeWidth={2} />
      )}
      {phase === 'done' && <path d="M104 36l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FFD25C" />}
      {phase === 'before' && <text x="96" y="40" fontSize="11" fontWeight="700" fill={LINE}>z</text>}

      {/* 사원증 */}
      <path d="M64 74l10 12 10-12" stroke={BLUE} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="67" y="84" width="14" height="16" rx="2.5" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="67" y="84" width="14" height="5" rx="2" fill={BLUE} />
      <circle cx="74" cy="94" r="2.4" fill="#E6DCD3" />
    </svg>
  )
}
