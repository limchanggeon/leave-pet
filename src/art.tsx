import type { ReactNode } from 'react'
import type { Phase } from './core'
import type { Mood } from './Character'

/**
 * design/ 의 SVG 시안을 거의 그대로 옮긴 캐릭터들(220×220, 정면 또는 오른쪽).
 * 시안의 네 상태를 앱 상태로 고른다: 손길(찌르기·들기·흔들기) → 반응, 걷는 중 → 걷기, 출근 전 → 잠, 나머지 → 기본.
 * 움직임은 style.css 의 .art-* 에 있다. 시안의 'Zzz' 글자는 펫이 왼쪽을 보면 거꾸로 뒤집혀서 빼고, 머리 위 표시(Character)로 대신한다.
 */
export type ArtProps = { phase: Phase; mood?: Mood; walking?: boolean }
type S = 'idle' | 'walk' | 'sleep' | 'react'

export function artState({ phase, mood, walking }: ArtProps): S {
  return mood ? 'react' : walking ? 'walk' : phase === 'before' ? 'sleep' : 'idle'
}

/** 시안 둘레의 빈자리를 잘라낸 틀 */
const VB = '20 18 180 180'

function Frame({ name, s, children }: { name: string; s: S; children: ReactNode }) {
  return (
    <svg className={`pet__svg art art-${name} s-${s}`} viewBox={VB} aria-hidden="true">
      {children}
    </svg>
  )
}

const round = { strokeLinecap: 'round' as const }
const join = { strokeLinejoin: 'round' as const }

/** 별가루 요정 (gemini-svg-5) */
export function StarArt(p: ArtProps) {
  const s = artState(p)
  const INK = '#281845'
  const FACE = '#1D1033'
  const ring = (d: string) => (
    <g className="ring a">
      <path d={d} fill="none" stroke={INK} strokeWidth="11" {...round} />
      <path d={d} fill="none" stroke="#F6E2B3" strokeWidth="5" {...round} />
    </g>
  )
  const closed = (x: number) => <path d={`M${x - 5},106 Q${x},111 ${x + 5},106`} fill="none" stroke={FACE} strokeWidth="2.8" {...round} />
  return (
    <Frame name="star" s={s}>
      <defs>
        <radialGradient id="lp-nebula" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#7B52AB" />
          <stop offset="55%" stopColor="#4B2E7A" />
          <stop offset="100%" stopColor="#2D1950" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="192" rx="42" ry="7" fill="#2D1950" opacity="0.16" />
      <g className="root a">
        {s === 'sleep' && (
          <path d="M52,155 C42,155 38,142 48,136 C46,124 62,118 72,126 C82,118 100,120 108,128 C118,120 136,118 146,126 C156,118 172,124 170,136 C180,142 176,155 166,155 C162,166 144,168 134,161 C122,168 96,168 84,161 C74,168 56,166 52,155 Z" fill="#C7A8F5" stroke={INK} strokeWidth="4" {...join} />
        )}
        {ring('M42,112 C42,92 178,92 178,112')}
        <g className="star a">
          <path d="M110,64 L110,44" stroke={INK} strokeWidth="4" {...round} />
          <polygon points="110,22 115,33 127,34 118,42 121,54 110,48 99,54 102,42 93,34 105,33" fill="#FFE05D" stroke={INK} strokeWidth="3.5" {...join} />
        </g>
        <path d="M84,66 C94,56 126,56 136,66 C152,68 162,82 158,98 C166,112 160,132 146,140 C142,154 124,160 110,154 C96,160 78,154 74,140 C60,132 54,112 62,98 C58,82 68,68 84,66 Z" fill="url(#lp-nebula)" stroke={INK} strokeWidth="4.2" {...join} />
        {(
          [
            [85, 86, 2.2, '#FFF7B2'],
            [136, 82, 2.8, '#8CE8FF'],
            [80, 128, 2.5, '#FF9EE2'],
            [138, 126, 2, '#FFF7B2'],
          ] as const
        ).map(([cx, cy, r, fill]) => (
          <circle key={cx} className="twinkle a" cx={cx} cy={cy} r={r} fill={fill} />
        ))}
        {ring('M42,112 C42,132 178,132 178,112')}
        {s === 'sleep' ? (
          <g>
            {closed(96)}
            {closed(124)}
            <path d="M107,111 Q110,114 113,111" fill="none" stroke={FACE} strokeWidth="2.5" {...round} />
          </g>
        ) : s === 'react' ? (
          <g>
            <path d="M90,101 L99,105 L90,109" fill="none" stroke="#FFE05D" strokeWidth="3" {...round} {...join} />
            <path d="M130,101 L121,105 L130,109" fill="none" stroke="#FFE05D" strokeWidth="3" {...round} {...join} />
            <path d="M104,110 Q110,120 116,110 Z" fill="#FF7EB3" stroke={FACE} strokeWidth="2.2" />
          </g>
        ) : (
          <g>
            <circle cx="96" cy="105" r="4.5" fill={FACE} />
            <circle cx="94.5" cy="103.5" r="1.6" fill="#FFFFFF" />
            <circle cx="124" cy="105" r="4.5" fill={FACE} />
            <circle cx="122.5" cy="103.5" r="1.6" fill="#FFFFFF" />
            <ellipse cx="88" cy="111" rx="4.5" ry="2.5" fill="#E879B9" opacity="0.7" />
            <ellipse cx="132" cy="111" rx="4.5" ry="2.5" fill="#E879B9" opacity="0.7" />
            <path d="M106,108 Q110,113 114,108" fill="none" stroke={FACE} strokeWidth="2.8" {...round} />
          </g>
        )}
      </g>
    </Frame>
  )
}

/** 식빵 고양이 (gemini-svg-6) */
export function ToastArt(p: ArtProps) {
  const s = artState(p)
  const INK = '#2A211C'
  const LED = '#64F58D'
  const wheel = (x: number) => (
    // 자리 옮기기(translate)와 굴리기(rotate)를 나눈다 — 한 곳에 두면 구를 때 바퀴가 제자리를 벗어난다
    <g transform={`translate(${x}, 166)`}>
      <g className="wheel a">
        <circle cx="0" cy="0" r="12" fill="#4A4E58" stroke={INK} strokeWidth="3.5" />
        <circle cx="0" cy="0" r="4" fill="#A0A6B5" />
      </g>
    </g>
  )
  return (
    <Frame name="toast" s={s}>
      <ellipse cx="112" cy="182" rx="56" ry="8" fill={INK} opacity="0.16" />
      <g className="root a">
        <g className="tail a">
          <path d="M64,138 C42,138 38,114 42,96" fill="none" stroke={INK} strokeWidth="5" {...round} />
          <rect x="33" y="82" width="18" height="15" rx="3" fill="#5C6370" stroke={INK} strokeWidth="3.5" />
          <line x1="38" y1="82" x2="38" y2="73" stroke={INK} strokeWidth="3.5" {...round} />
          <line x1="46" y1="82" x2="46" y2="73" stroke={INK} strokeWidth="3.5" {...round} />
        </g>
        {wheel(80)}
        {wheel(144)}
        <path d="M66,84 C60,72 72,62 88,64 L138,64 C154,62 166,72 160,84 L160,154 C160,162 152,166 144,166 L78,166 C70,166 64,162 64,154 Z" fill="#D48B45" stroke={INK} strokeWidth="4" {...join} />
        <path d="M96,86 C90,74 102,64 116,66 L146,66 C160,64 170,74 164,86 L164,154 C164,162 158,166 150,166 L104,166 C96,166 92,162 92,154 Z" fill="#F2C68D" stroke={INK} strokeWidth="4" {...join} />
        <path d="M100,66 L104,46 L118,62 Z" fill="#5C6370" stroke={INK} strokeWidth="3.5" {...join} />
        <path d="M158,66 L154,46 L140,62 Z" fill="#5C6370" stroke={INK} strokeWidth="3.5" {...join} />
        <path d="M98,92 C98,58 160,58 160,92" fill="none" stroke="#4A4E58" strokeWidth="6" {...round} />
        <rect x="86" y="88" width="12" height="26" rx="6" fill="#5C6370" stroke={INK} strokeWidth="3.5" />
        <rect x="98" y="80" width="62" height="58" rx="10" fill="#4A4E58" stroke={INK} strokeWidth="3.8" />
        <rect x="104" y="86" width="50" height="46" rx="6" fill="#1D2B22" stroke={INK} strokeWidth="2.5" />
        {s === 'walk' ? (
          <g fill={LED}>
            <rect x="115" y="100" width="5" height="8" rx="1" />
            <rect x="138" y="100" width="5" height="8" rx="1" />
            <rect x="125" y="116" width="8" height="3.5" rx="1" />
          </g>
        ) : s === 'sleep' ? (
          <g fill="none" stroke={LED} strokeWidth="3.2" {...round}>
            <path d="M113,103 Q118,108 123,103" />
            <path d="M135,103 Q140,108 145,103" />
            <path d="M126,117 h6" />
          </g>
        ) : s === 'react' ? (
          <g>
            <polygon points="118,95 120,100 125,100 121,103 122,108 118,105 114,108 115,103 111,100 116,100" fill="#FFE05D" />
            <polygon points="140,95 142,100 147,100 143,103 144,108 140,105 136,108 137,103 133,100 138,100" fill="#FFE05D" />
            <polygon points="124,113 134,113 129,121" fill={LED} />
          </g>
        ) : (
          <g fill="none" stroke={LED} strokeWidth="3.2" {...round} {...join}>
            <path d="M113,104 L118,98 L123,104" />
            <path d="M135,104 L140,98 L145,104" />
            <path d="M123,115 Q129,121 135,115" />
          </g>
        )}
      </g>
    </Frame>
  )
}

/** 방울 용 (gemini-svg-7) */
export function DragonArt(p: ArtProps) {
  const s = artState(p)
  const INK = '#114B36'
  const FACE = '#0B3827'
  const eye = (x: number) => (
    <>
      <circle cx={x} cy="116" r="4.5" fill={FACE} />
      <circle cx={x - 1.5} cy="114.5" r="1.5" fill="#FFFFFF" />
    </>
  )
  const arc = (x: number, up: boolean) => (
    <path d={`M${x - 5},${up ? 118 : 117} Q${x},${up ? 112 : 122} ${x + 5},${up ? 118 : 117}`} fill="none" stroke={FACE} strokeWidth="2.8" {...round} />
  )
  return (
    <Frame name="dragon" s={s}>
      <defs>
        <linearGradient id="lp-slime" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#69F0AE" />
          <stop offset="100%" stopColor="#1EB980" />
        </linearGradient>
      </defs>
      <ellipse cx="112" cy="182" rx="54" ry="8" fill="#0E4D36" opacity="0.16" />
      <g className="root a">
        <g className="wing a">
          <path d="M98,108 C82,86 64,92 68,108 C74,104 80,108 82,114 C88,110 92,114 96,118 Z" fill="#4AE3A8" stroke={INK} strokeWidth="3.6" {...join} />
        </g>
        <path d="M126,86 C148,86 164,102 162,124 C168,138 166,162 152,172 C136,178 96,178 72,174 C52,170 44,154 54,142 C64,134 78,142 86,132 C92,112 104,86 126,86 Z" fill="url(#lp-slime)" stroke={INK} strokeWidth="4" {...join} />
        <path d="M116,88 L110,72 L124,84 Z" fill="#4AE3A8" stroke={INK} strokeWidth="3.5" {...join} />
        <path d="M142,88 L148,72 L150,88 Z" fill="#4AE3A8" stroke={INK} strokeWidth="3.5" {...join} />
        <path d="M62,144 L56,136 L68,139 M74,138 L70,129 L81,134" fill="#4AE3A8" stroke={INK} strokeWidth="3" {...join} />
        <circle className="bubble a" cx="84" cy="154" r="6" fill="#B9F6CA" opacity="0.65" />
        <circle className="bubble a" cx="102" cy="146" r="4" fill="#FFFFFF" opacity="0.75" />
        <circle className="bubble a" cx="72" cy="162" r="3.5" fill="#FFFFFF" opacity="0.7" />
        <path d="M132,94 C144,96 152,104 154,114" fill="none" stroke="#FFFFFF" strokeWidth="3" {...round} opacity="0.6" />
        {s === 'sleep' ? (
          <g>
            {arc(126, false)}
            {arc(150, false)}
          </g>
        ) : s === 'react' ? (
          <g>
            {arc(126, true)}
            {arc(150, true)}
            <path d="M133,122 Q138,132 143,122 Z" fill="#FF8A80" stroke={FACE} strokeWidth="2.2" />
          </g>
        ) : (
          <g>
            {eye(126)}
            {eye(150)}
            <path d="M134,122 Q138,126 142,122" fill="none" stroke={FACE} strokeWidth="2.8" {...round} />
          </g>
        )}
        {s === 'sleep' && (
          <g>
            <circle cx="112" cy="130" r="68" fill="#80D8FF" fillOpacity="0.28" stroke="#2979FF" strokeWidth="3.5" />
            <path d="M74,88 C86,74 106,70 122,74" fill="none" stroke="#FFFFFF" strokeWidth="4" {...round} opacity="0.85" />
          </g>
        )}
      </g>
    </Frame>
  )
}

/** 도토리 유령 (gemini-svg-8) */
export function GhostArt(p: ArtProps) {
  const s = artState(p)
  const INK = '#2B2836'
  const eyes = (d: (x: number) => string, w = 3) => (
    <g fill="none" stroke={INK} strokeWidth={w} {...round} {...join}>
      <path d={d(95)} />
      <path d={d(125)} />
    </g>
  )
  return (
    <Frame name="ghost" s={s}>
      <ellipse cx="110" cy="186" rx="34" ry="6" fill={INK} opacity="0.16" />
      <g className="root a">
        <path d="M74,94 C74,68 146,68 146,94 C146,104 148,112 158,108 C166,105 168,116 158,122 C150,126 146,126 146,136 C146,154 134,166 112,166 C94,166 80,162 72,154 C80,152 84,144 82,134 C78,126 72,126 64,122 C54,116 56,105 64,108 C72,112 74,104 74,94 Z" fill="#F7F9FC" stroke={INK} strokeWidth="4" {...join} />
        <g className="hat a">
          <path d="M110,56 Q110,44 115,40" fill="none" stroke={INK} strokeWidth="4.5" {...round} />
          <path d="M70,88 C70,58 150,58 150,88 C150,96 70,96 70,88 Z" fill="#8D5B3C" stroke={INK} strokeWidth="4" {...join} />
          <path d="M84,68 L104,90 M102,62 L124,90 M122,64 L138,86 M136,68 L116,90 M118,62 L96,90 M98,64 L82,86" stroke="#633D26" strokeWidth="2" {...round} />
        </g>
        {s === 'walk' ? (
          <g>
            {eyes((x) => (x < 110 ? `M${x - 5},108 L${x + 3},112 L${x - 5},116` : `M${x + 5},108 L${x - 3},112 L${x + 5},116`))}
            <path d="M106,120 Q110,124 114,120" fill="none" stroke={INK} strokeWidth="2.8" {...round} />
          </g>
        ) : s === 'sleep' ? (
          eyes((x) => `M${x - 5},113 Q${x},118 ${x + 5},113`, 2.8)
        ) : s === 'react' ? (
          <g>
            <circle cx="95" cy="112" r="4.5" fill={INK} />
            <circle cx="93.5" cy="110.5" r="1.5" fill="#FFFFFF" />
            <circle cx="125" cy="112" r="4.5" fill={INK} />
            <circle cx="123.5" cy="110.5" r="1.5" fill="#FFFFFF" />
            <path d="M104,118 Q110,128 116,118 Z" fill="#FF8A9B" stroke={INK} strokeWidth="2.2" />
          </g>
        ) : (
          <g>
            {eyes((x) => `M${x - 5},112 Q${x},106 ${x + 5},112`)}
            <path d="M105,118 Q110,126 115,118 Z" fill="#FF8A9B" stroke={INK} strokeWidth="2.2" />
          </g>
        )}
        {s === 'sleep' && (
          <g>
            <path d="M62,136 C82,122 138,122 158,136 C154,158 134,168 110,168 C86,168 66,158 62,136 Z" fill="#6B8E4E" stroke={INK} strokeWidth="3.8" {...join} />
            <path d="M74,146 L146,146 M96,134 L104,146 M124,134 L116,146" fill="none" stroke="#466130" strokeWidth="2.5" {...round} />
          </g>
        )}
      </g>
    </Frame>
  )
}

/** 꼬마 시바 (gemini-svg-9). 서 있기(기본·걷기), 웅크려 자기, 만세(반응) 세 자세 */
export function PuppyArt(p: ArtProps) {
  const s = artState(p)
  const INK = '#3B2316'
  const DARK = '#2A170E'
  const FUR = '#E59A4C'
  const CREAM = '#FFF8EE'
  const line = (w = 4) => ({ stroke: INK, strokeWidth: w, ...join })
  /** 다리. tip = 흰 양말이 시작하는 높이 */
  const leg = (cls: string, x: number, y: number, w: number, h: number, tip: number, fill: string) => (
    <g className={`${cls} a`}>
      <rect x={x} y={y} width={w} height={h} rx={w / 2} fill={fill} stroke={INK} strokeWidth="3.8" />
      <path d={`M${x},${tip} C${x},${y + h} ${x + w},${y + h} ${x + w},${tip} Z`} fill={CREAM} />
    </g>
  )
  /** 머리(귀·얼굴판·눈썹·볼). 만세할 땐 왼쪽 위로 2px 옮겨 같이 쓴다 */
  const head = (face: ReactNode) => (
    <>
      <path d="M76,74 L74,44 L98,62 Z" fill={FUR} {...line()} />
      <path d="M80,68 L79,51 L92,62 Z" fill="#F7D5B4" />
      <path d="M148,74 L150,44 L126,62 Z" fill={FUR} {...line()} />
      <path d="M144,68 L145,51 L132,62 Z" fill="#F7D5B4" />
      <path d="M112,56 C136,56 154,72 154,94 C160,104 156,122 142,128 C128,134 96,134 82,128 C68,122 64,104 70,94 C70,72 88,56 112,56 Z" fill={FUR} {...line()} />
      <path d="M71,102 C78,98 92,102 102,96 C108,92 116,92 122,96 C132,102 146,98 153,102 C156,114 146,126 134,130 C118,133 106,133 90,130 C78,126 68,114 71,102 Z" fill={CREAM} />
      <ellipse cx="98" cy="82" rx="4.5" ry="3" fill={CREAM} transform="rotate(-15 98 82)" />
      <ellipse cx="126" cy="82" rx="4.5" ry="3" fill={CREAM} transform="rotate(15 126 82)" />
      <ellipse cx="80" cy="110" rx="7" ry="4.5" fill="#F48C94" opacity="0.65" />
      <ellipse cx="144" cy="110" rx="7" ry="4.5" fill="#F48C94" opacity="0.65" />
      {face}
    </>
  )
  const smile = <path d="M105,110 Q108.5,114 112,110 Q115.5,114 119,110" fill="none" stroke={INK} strokeWidth="2.8" {...round} />

  if (s === 'sleep')
    return (
      <Frame name="puppy" s={s}>
        <ellipse cx="110" cy="192" rx="44" ry="7" fill={INK} opacity="0.16" />
        <g className="root a">
          <path d="M62,156 C56,136 74,120 100,122 C122,124 148,136 154,158 C158,172 142,182 114,182 C84,182 66,174 62,156 Z" fill={FUR} {...line()} />
          <path d="M74,166 C60,166 56,150 68,144 C78,140 86,150 80,158" fill={FUR} {...line(3.8)} {...round} />
          <path d="M74,132 Q94,116 114,128 L106,144 Q88,134 68,146 Z" fill="#5FA868" {...line(3.2)} />
          <circle cx="95" cy="121" r="4" fill="#7BC484" stroke={INK} strokeWidth="2.8" />
          <path d="M98,134 C118,130 146,138 152,156 C156,168 144,180 124,180 C104,180 92,168 94,154 Z" fill={FUR} {...line()} />
          <path d="M100,140 L90,152 L106,150 Z" fill="#D48438" {...line(3.5)} />
          <path d="M144,142 L156,152 L140,152 Z" fill="#D48438" {...line(3.5)} />
          <path d="M96,162 C112,158 138,158 150,164 C146,176 134,180 122,180 C108,180 98,174 96,162 Z" fill={CREAM} />
          <path d="M106,158 Q112,163 118,158" fill="none" stroke={INK} strokeWidth="2.8" {...round} />
          <path d="M132,158 Q138,163 144,158" fill="none" stroke={INK} strokeWidth="2.8" {...round} />
          <ellipse cx="125" cy="166" rx="4" ry="2.8" fill={DARK} />
        </g>
      </Frame>
    )

  if (s === 'react')
    return (
      <Frame name="puppy" s={s}>
        <ellipse cx="110" cy="192" rx="44" ry="7" fill={INK} opacity="0.16" />
        <g className="root a">
          <path d="M134,148 C154,148 160,128 144,120 C132,114 120,126 128,138" fill={FUR} {...line()} {...round} />
          <path d="M84,122 L62,102 C56,96 64,88 72,94 L92,114" fill={FUR} {...line()} {...round} />
          <circle cx="66" cy="97" r="3.5" fill="#F48C94" />
          <path d="M136,122 L158,102 C164,96 156,88 148,94 L128,114" fill={FUR} {...line()} {...round} />
          <circle cx="154" cy="97" r="3.5" fill="#F48C94" />
          <path d="M88,114 C82,134 84,160 94,168 C106,174 114,174 126,168 C136,160 138,134 132,114 Z" fill={FUR} {...line()} />
          <path d="M98,120 C94,140 96,162 110,166 C124,162 126,140 122,120 Z" fill={CREAM} />
          <rect x="92" y="164" width="15" height="24" rx="7.5" fill={CREAM} stroke={INK} strokeWidth="3.8" />
          <rect x="116" y="154" width="15" height="22" rx="7.5" fill={CREAM} stroke={INK} strokeWidth="3.8" transform="rotate(-15 123 165)" />
          <g transform="translate(-2 -2)">{head(null)}</g>
          <path d="M87,96 Q93,89 99,96" fill="none" stroke={DARK} strokeWidth="3.2" {...round} />
          <path d="M121,96 Q127,89 133,96" fill="none" stroke={DARK} strokeWidth="3.2" {...round} />
          <ellipse cx="110" cy="102" rx="4.2" ry="3" fill={DARK} />
          <path d="M102,108 Q110,122 118,108 Z" fill="#FF7E8B" stroke={INK} strokeWidth="2.5" />
        </g>
      </Frame>
    )

  return (
    <Frame name="puppy" s={s}>
      <ellipse cx="110" cy="192" rx="44" ry="7" fill={INK} opacity="0.16" />
      <g className="root a">
        <g className="tail a">
          <path d="M72,140 C50,140 42,118 58,108 C72,100 86,114 78,128 C73,136 62,130 64,122" fill={FUR} {...line()} {...round} />
        </g>
        {leg('leg-b1', 74, 156, 15, 28, 176, '#D48438')}
        {leg('leg-b2', 116, 156, 15, 28, 176, '#D48438')}
        <path d="M76,118 C66,130 66,158 78,166 C92,174 128,174 140,166 C150,158 148,130 138,118 Z" fill={FUR} {...line()} />
        <path d="M98,128 C94,144 98,166 114,168 C130,166 134,144 130,128 Z" fill={CREAM} />
        {leg('leg-f1', 92, 160, 16, 30, 180, FUR)}
        {leg('leg-f2', 124, 160, 16, 30, 180, FUR)}
        <g className="head a">
          {head(
            <>
              {[94, 130].map((x) => (
                <g key={x} className="eye a">
                  <circle cx={x} cy="96" r="5" fill={DARK} />
                  <circle cx={x - 1.5} cy="94.5" r="1.6" fill="#FFFFFF" />
                </g>
              ))}
              <ellipse cx="112" cy="104" rx="4.5" ry="3.2" fill={DARK} />
              {smile}
              {s === 'walk' && <path d="M109,112 C109,120 116,120 116,112 Z" fill="#FF7E8B" stroke={INK} strokeWidth="2.2" />}
            </>,
          )}
        </g>
      </g>
    </Frame>
  )
}
