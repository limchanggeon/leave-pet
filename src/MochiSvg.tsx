import type { Phase } from './core'
import type { Mood } from './Character'
import { BODY, Badge, Face, LINE, PINK } from './critters'

const MILK = '#FFFDF8'

/**
 * 기존 캐릭터: 코드로 그린 사원증 찹쌀떡 고양이. 오른쪽을 본다(뒤집기는 Character 가 한다).
 * 표정·사원증은 critters.tsx 의 공통 부품을 쓴다.
 */
export function MochiSvg({ phase, mood = null }: { phase: Phase; mood?: Mood }) {
  return (
    <svg className="pet__svg" viewBox="0 0 120 110" aria-hidden="true">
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
      <path d={BODY} fill={MILK} stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />

      <Face phase={phase} mood={mood} />
      <Badge />
    </svg>
  )
}
