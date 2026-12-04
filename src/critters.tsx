import type { Phase } from './core'
import type { Mood } from './Character'

/**
 * 코드로 그린 캐릭터들. 모두 같은 틀(120×110, 오른쪽을 봄)에 얼굴 자리가 같아서
 * 표정(Face)과 사원증(Badge)을 같이 쓴다 — 몸·귀·꼬리만 다르다.
 * 움직임 클래스: pet__leg(발), pet__wing(날개), pet__ear(귀), pet__tail(꼬리) — style.css.
 */
export const LINE = '#4A3B35'
export const PINK = '#FFB5C0'
export const BLUE = '#7EB6FF'
const ORANGE = '#FFA24C'
/** 찹쌀떡 몸통 */
export const BODY = 'M20 98C10 98 8 84 10 70C13 44 34 26 60 26S107 44 110 70C112 84 110 98 100 98Z'

type P = { phase: Phase; mood?: Mood }
const line = { stroke: LINE, strokeWidth: 2.4, strokeLinejoin: 'round' as const }

/** 표정. 상태를 따른다 — 출근 전 졸린 눈, 근무 중 점 눈, 초과 근무 ㅠㅠ, 퇴근하면 웃는 눈. mouth=false 면 입 대신 부리를 각자 그린다 */
export function Face({ phase, mood = null, mouth = true }: P & { mouth?: boolean }) {
  const stroke = { stroke: LINE, strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const }
  const eyes =
    mood === 'stun' ? (
      // 소용돌이 눈
      <g {...stroke} strokeWidth={2}>
        <path d="M66 58a4 4 0 1 0 4-4a2.6 2.6 0 1 0 2.6 2.6" />
        <path d="M84 58a4 4 0 1 0 4-4a2.6 2.6 0 1 0 2.6 2.6" />
      </g>
    ) : mood === 'poke' ? (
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
    <>
      {eyes}
      <ellipse cx="64" cy="67" rx="5" ry="3" fill={PINK} opacity="0.8" />
      <ellipse cx="95" cy="67" rx="5" ry="3" fill={PINK} opacity="0.8" />
      {mouth &&
        (mood === 'stun' ? (
          <path d="M75 66q1.5-2 3 0t3 0t3 0" {...stroke} strokeWidth={2} />
        ) : mood === 'held' ? (
          <ellipse cx="79" cy="66" rx="2.6" ry="3.2" fill={LINE} />
        ) : (
          <path d="M76 64q1.5 2.2 3 0q1.5 2.2 3 0" {...stroke} strokeWidth={2} />
        ))}
      {phase === 'done' && <path d="M104 36l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#FFD25C" />}
      {phase === 'before' && <text x="96" y="40" fontSize="11" fontWeight="700" fill={LINE}>z</text>}
    </>
  )
}

/** 사원증 */
export function Badge() {
  return (
    <>
      <path d="M64 74l10 12 10-12" stroke={BLUE} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="67" y="84" width="14" height="16" rx="2.5" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="67" y="84" width="14" height="5" rx="2" fill={BLUE} />
      <circle cx="74" cy="94" r="2.4" fill="#E6DCD3" />
    </>
  )
}

function Shadow() {
  return <ellipse cx="60" cy="104" rx="34" ry="4" fill="rgba(0,0,0,.12)" />
}

function Feet({ fill }: { fill: string }) {
  return (
    <>
      <ellipse className="pet__leg l1" cx="42" cy="99" rx="8" ry="5" fill={fill} stroke={LINE} strokeWidth="2.2" />
      <ellipse className="pet__leg l2" cx="76" cy="99" rx="8" ry="5" fill={fill} stroke={LINE} strokeWidth="2.2" />
    </>
  )
}

/** 부리(병아리·펭귄). 들리면 벌린다 */
function Beak({ mood }: { mood?: Mood }) {
  return mood === 'held' ? (
    <g fill={ORANGE} {...line} strokeWidth={1.8}>
      <path d="M75 62Q80 58 85 62Z" />
      <path d="M75 66Q80 71 85 66Z" />
    </g>
  ) : (
    <path d="M75 64Q80 59 85 64Q80 69 75 64Z" fill={ORANGE} {...line} strokeWidth={1.8} />
  )
}

/** 시바 강아지: 귤색 몸, 흰 볼, 눈썹 점, 말린 꼬리 */
export function ShibaSvg({ phase, mood = null }: P) {
  const FUR = '#F5B56A'
  const CREAM = '#FFF4E2'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <Feet fill={CREAM} />
      <path d="M28 46L32 18Q34 13 39 16L56 31" fill={FUR} {...line} />
      <path d="M35 36L36 23L47 31" fill={CREAM} />
      <path d="M78 29L94 15Q98 12 100 17L104 46" fill={FUR} {...line} />
      <path d="M85 29L95 21L98 38" fill={CREAM} />
      <path d={BODY} fill={FUR} {...line} />
      <g className="pet__tail">
        <circle cx="19" cy="54" r="10" fill={FUR} {...line} />
        <path d="M15 54a4 4 0 1 1 4 4" stroke={CREAM} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <path d="M56 74C58 64 70 62 80 62S104 64 106 74C107 84 98 92 80 92S55 84 56 74Z" fill={CREAM} />
      <ellipse cx="70" cy="49.5" rx="2.8" ry="1.9" fill={CREAM} />
      <ellipse cx="88" cy="49.5" rx="2.8" ry="1.9" fill={CREAM} />
      <Face phase={phase} mood={mood} />
      <ellipse cx="79" cy="61.6" rx="2.4" ry="1.7" fill={LINE} />
      <Badge />
    </svg>
  )
}

/** 솜 토끼: 연보라 몸, 쫑긋 귀(가끔 까딱), 솜뭉치 꼬리 */
export function BunnySvg({ phase, mood = null }: P) {
  const FUR = '#F1EBFF'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <Feet fill={FUR} />
      <circle cx="11" cy="82" r="8" fill="#fff" {...line} />
      <g className="pet__ear">
        <path d="M40 36C32 22 34 2 44 2S54 20 54 32" fill={FUR} {...line} />
        <path d="M43 30C39 20 40 8 44 8S49 18 49 28" fill={PINK} />
      </g>
      <g className="pet__ear e2">
        <path d="M72 30C70 16 76 0 86 2S92 22 86 34" fill={FUR} {...line} />
        <path d="M76 28C75 17 79 7 84 8S87 20 84 29" fill={PINK} />
      </g>
      <path d={BODY} fill={FUR} {...line} />
      <Face phase={phase} mood={mood} />
      <path d="M77 60.5h4l-2 2.4z" fill={PINK} stroke={PINK} strokeWidth="1.2" strokeLinejoin="round" />
      <Badge />
    </svg>
  )
}

/** 삐약 병아리: 노란 몸, 머리 깃털, 파닥이는 날개, 주황 부리·발 */
export function ChickSvg({ phase, mood = null }: P) {
  const FUR = '#FFE27A'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <Feet fill={ORANGE} />
      <path d="M52 30Q46 16 56 18Q58 8 66 15Q74 12 70 29" fill={FUR} {...line} />
      <path d={BODY} fill={FUR} {...line} />
      <path className="pet__wing" d="M42 62C30 62 22 76 28 88C34 94 46 86 46 74C46 68 45 64 42 62Z" fill="#FFD54F" {...line} />
      <Face phase={phase} mood={mood} mouth={false} />
      <Beak mood={mood} />
      <Badge />
    </svg>
  )
}

/** 아기 펭귄: 남색 몸, 하얀 얼굴, 파닥이는 날개 */
export function PenguinSvg({ phase, mood = null }: P) {
  const NAVY = '#55648F'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <Feet fill={ORANGE} />
      <path d={BODY} fill={NAVY} {...line} />
      <path d="M50 97C44 80 46 60 56 50C64 42 74 46 79 50C84 46 98 42 104 56C110 70 106 88 100 97Z" fill="#FFFDF8" />
      <path className="pet__wing" d="M34 60C22 64 16 80 20 90C26 94 36 84 38 72Z" fill={NAVY} {...line} />
      <Face phase={phase} mood={mood} mouth={false} />
      <Beak mood={mood} />
      <Badge />
    </svg>
  )
}
