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

/** 별가루 요정: 밤하늘 몸, 달빛 얼굴, 기울어진 고리, 머리 위 별(가끔 까딱), 반짝이는 별가루 */
export function StarSvg({ phase, mood = null }: P) {
  const NIGHT = '#6A4C9C'
  const RING = '#F6E2B3'
  const ring = (d: string) => (
    <g transform="rotate(-8 60 72)" fill="none" strokeLinecap="round">
      <path d={d} stroke={LINE} strokeWidth="7" />
      <path d={d} stroke={RING} strokeWidth="3" />
    </g>
  )
  const dust: [number, number, number, string][] = [
    [30, 60, 1.8, '#FFF3A6'],
    [42, 84, 1.6, '#8CE8FF'],
    [22, 80, 1.6, '#FF9EE2'],
    [46, 40, 1.4, '#FFF3A6'],
  ]
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      {ring('M4 72A56 12 0 0 1 116 72')}
      <g className="pet__ear">
        <path d="M64 28Q66 18 70 13" stroke={LINE} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <polygon points="71,2 72.8,6.6 77.7,6.8 73.9,9.9 75.1,14.7 71,12 66.9,14.7 68.1,9.9 64.3,6.8 69.2,6.6" fill="#FFE05D" {...line} strokeWidth={2} />
      </g>
      <path d="M22 98C10 98 8 84 11 70C9 58 16 46 28 42C32 30 46 24 58 28C68 22 84 24 90 34C102 38 110 52 109 66C112 80 110 98 98 98Z" fill={NIGHT} {...line} />
      <path d="M28 48q6-9 16-11" stroke="#9B7FD0" strokeWidth="3" fill="none" strokeLinecap="round" />
      <ellipse cx="79" cy="63" rx="25" ry="19" fill="#F1EAFF" />
      {dust.map(([cx, cy, r, fill], i) => (
        <circle key={i} className="pet__twinkle" cx={cx} cy={cy} r={r} fill={fill} style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
      {ring('M4 72A56 12 0 0 0 116 72')}
      <Face phase={phase} mood={mood} />
      <Badge />
    </svg>
  )
}

/** 식빵 고양이: 노릇한 식빵 몸, 버터 한 조각, 플러그 꼬리, 바퀴로 굴러다님 */
export function ToastSvg({ phase, mood = null }: P) {
  const CRUST = '#D99050'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <g className="pet__tail">
        <path d="M14 84C2 84 -1 68 4 56" stroke={LINE} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M1 46v-6M7 46v-6" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
        <rect x="-1" y="45" width="10" height="11" rx="2.5" fill="#8A909C" stroke={LINE} strokeWidth="2.2" />
      </g>
      <path d="M28 44L30 20Q32 14 37 17L52 30" fill={CRUST} {...line} />
      <path d="M34 36L35 25L44 31" fill={PINK} />
      <path d="M78 28L93 16Q98 13 99 18L102 42" fill={CRUST} {...line} />
      <path d="M86 28L94 22L96 36" fill={PINK} />
      <path d="M16 98C12 98 10 94 10 88L10 60C5 50 8 36 22 32C30 24 44 22 54 28C62 22 80 20 92 26C108 28 114 44 108 60L110 88C110 94 108 98 104 98Z" fill={CRUST} {...line} />
      <path d="M20 92L20 62C16 55 18 45 28 42C35 35 46 34 55 39C63 33 78 32 88 37C100 39 104 49 100 60L100 92Z" fill="#FBE3B8" />
      <rect x="44" y="20" width="16" height="9" rx="2.5" transform="rotate(-10 52 24)" fill="#FFE680" {...line} strokeWidth={2} />
      {[38, 82].map((cx) => (
        <g key={cx} className="pet__wheel">
          <circle cx={cx} cy="99" r="7" fill="#5C6370" stroke={LINE} strokeWidth="2.2" />
          <path d={`M${cx - 4} 99h8M${cx} 95v8`} stroke="#A0A6B5" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ))}
      <Face phase={phase} mood={mood} />
      <Badge />
    </svg>
  )
}

/** 방울 용: 말랑한 민트 몸, 크림색 뿔, 등 가시, 파닥이는 날개, 몸속 방울 */
export function DragonSvg({ phase, mood = null }: P) {
  const MINT = '#7EE3B2'
  const DEEP = '#4CCB90'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <Feet fill={MINT} />
      <g className="pet__tail">
        <path d="M20 86C8 86 0 76 3 62C7 69 13 72 20 70" fill={MINT} {...line} />
        <path d="M3 62L-2 56L7 59Z" fill={DEEP} {...line} strokeWidth={2} />
      </g>
      <path d="M56 30L53 15L65 27Z" fill="#FFE7A3" {...line} strokeWidth={2.2} />
      <path d="M80 27L89 14L90 31Z" fill="#FFE7A3" {...line} strokeWidth={2.2} />
      <path d={BODY} fill={MINT} {...line} />
      <path d="M86 33q12 4 17 17" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
      <circle cx="30" cy="74" r="5" fill="#fff" opacity="0.55" />
      <circle cx="40" cy="86" r="3" fill="#fff" opacity="0.65" />
      <path className="pet__wing" style={{ transformOrigin: '90% 90%' }} d="M40 48C30 32 15 34 17 46C21 44 25 46 26 51C30 48 34 50 37 55Z" fill={DEEP} {...line} />
      <Face phase={phase} mood={mood} />
      <Badge />
    </svg>
  )
}

/** 도토리 유령: 하얀 유령 몸, 도토리 모자(가끔 들썩), 흔드는 손 */
export function GhostSvg({ phase, mood = null }: P) {
  const SHEET = '#FBFBFF'
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <ellipse cx="60" cy="106" rx="26" ry="3.4" fill="rgba(0,0,0,.12)" />
      <path d="M14 96C12 80 10 66 14 54C20 34 40 26 60 26S102 34 108 54C112 68 110 82 108 96C102 100 98 94 92 98C86 102 80 94 74 98C68 102 62 94 56 98C50 102 44 94 38 98C32 102 26 94 20 98C18 100 15 99 14 96Z" fill={SHEET} {...line} />
      <path className="pet__wing" style={{ transformOrigin: '100% 50%' }} d="M14 64C5 62 3 73 12 76" fill={SHEET} {...line} />
      <g className="pet__ear">
        <path d="M60 13q0-7 5-9" stroke={LINE} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M26 44C24 22 42 12 60 12S98 22 96 42C84 47 38 48 26 44Z" fill="#A86B45" {...line} />
        <path d="M38 24L50 42M54 16L68 44M74 17L86 40M86 24L68 44M66 15L46 43M48 18L34 38" stroke="#7A4A2E" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <Face phase={phase} mood={mood} />
      <Badge />
    </svg>
  )
}

/** 꼬마 시바: 큰 머리에 네 발로 선 시바. 흰 주둥이·눈썹 점, 말린 꼬리, 발끝 흰 양말 */
export function PuppySvg({ phase, mood = null }: P) {
  const FUR = '#E59A4C'
  const DARK = '#D48438'
  const CREAM = '#FFF8EE'
  const leg = (x: number, fill: string, cls: string) => (
    <g key={x} className={`pet__leg ${cls}`}>
      <rect x={x} y="88" width="11" height="15" rx="5.5" fill={fill} stroke={LINE} strokeWidth="2.2" />
      <path d={`M${x + 1.2} 98h8.6a4.3 4.3 0 0 1-8.6 0z`} fill={CREAM} />
    </g>
  )
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
      <Shadow />
      <g className="pet__tail">
        <path d="M54 86C40 88 34 74 42 66C50 60 60 68 54 76C51 80 46 78 46 74" fill={FUR} {...line} strokeLinecap="round" />
      </g>
      {leg(50, DARK, 'l2')}
      {leg(97, DARK, 'l1')}
      <path d="M55 76C48 86 49 98 57 100H101C109 98 110 86 103 76Z" fill={FUR} {...line} />
      <path d="M67 80C65 89 69 97 79 98C89 97 93 89 91 80Z" fill={CREAM} />
      {leg(60, FUR, 'l1')}
      {leg(87, FUR, 'l2')}
      <path d="M54 42L51 18L71 33Z" fill={FUR} {...line} />
      <path d="M57 36L56 25L65 32Z" fill={PINK} />
      <path d="M104 42L107 18L87 33Z" fill={FUR} {...line} />
      <path d="M101 36L102 25L93 32Z" fill={PINK} />
      <ellipse cx="79" cy="56" rx="31" ry="25" fill={FUR} {...line} />
      <path d="M50 64C56 61 66 64 73 61C77 58 81 58 85 61C92 64 102 61 108 64C109 73 101 79 92 80.5C84 81.6 74 81.6 66 80.5C57 79 49 73 50 64Z" fill={CREAM} />
      <ellipse cx="70" cy="49" rx="2.8" ry="1.9" fill={CREAM} />
      <ellipse cx="88" cy="49" rx="2.8" ry="1.9" fill={CREAM} />
      <Face phase={phase} mood={mood} />
      <ellipse cx="79" cy="61.6" rx="2.6" ry="1.8" fill={LINE} />
      <Badge />
    </svg>
  )
}
