import type { Phase } from './core'
import type { Look } from './characters'

/** 손길에 따른 잠깐의 상태. 있으면 머리 위 상태 표시를 잠시 숨긴다 */
export type Mood = 'poke' | 'held' | 'land' | 'stun' | null

/**
 * 펫 캐릭터 그림. 어떤 그림을 쓸지는 look(characters.ts)이 정한다 — 기본 캐릭터나 사용자가 올린 그림.
 * 상태는 머리 위 작은 표시로 보여준다(출근 전 zZ, 초과 근무 땀방울, 퇴근 반짝이).
 * 몸 전체 움직임은 style.css 의 pet__body 에 있다.
 */
export function Character({ dir, phase, mood = null, walking = false, look }: { dir: 1 | -1; phase: Phase; mood?: Mood; walking?: boolean; look: Look }) {
  const fx = mood || (look.Svg && !look.art) ? null : phase === 'before' ? 'zz' : phase === 'overtime' ? 'drop' : phase === 'done' ? 'spark' : null
  return (
    <div className={`pet__body${dir === 1 ? '' : ' is-left'}`}>
      <div className="pet__face" style={{ transform: `scaleX(${dir})` }}>
        {look.Svg ? <look.Svg phase={phase} mood={mood} walking={walking} /> : <img src={look.src} alt="" draggable={false} />}
      </div>
      {fx === 'zz' && <span className="pet__fx is-zz">z<small>z</small></span>}
      {fx === 'drop' && <span className="pet__fx is-drop" />}
      {fx === 'spark' && <span className="pet__fx is-spark">✦</span>}
    </div>
  )
}
