import type { Phase } from './core'
import idle from './assets/pet/idle.png'

/** 손길에 따른 잠깐의 상태. 있으면 머리 위 상태 표시를 잠시 숨긴다 */
export type Mood = 'poke' | 'held' | 'land' | null

/**
 * 펫 캐릭터: 사원증 건 찹쌀떡 고양이(이미지 생성 모델로 그린 그림, 원본은 design/).
 * 그림은 한 장이고, 상태는 머리 위 작은 표시로 보여준다 — 출근 전 zZ, 초과 근무 땀방울, 퇴근 반짝이.
 * 표정별 그림이 생기면 phase 로 src 를 바꿔 끼우면 된다.
 * 움직임(튀기·콕·들림·착지)은 style.css 의 pet__body 에 걸려 있어 그림이 바뀌어도 그대로 동작한다.
 */
export function Character({ dir, phase, mood = null }: { dir: 1 | -1; phase: Phase; mood?: Mood }) {
  const fx = mood ? null : phase === 'before' ? 'zz' : phase === 'overtime' ? 'drop' : phase === 'done' ? 'spark' : null
  return (
    <div className={`pet__body${dir === 1 ? '' : ' is-left'}`}>
      <img src={idle} alt="" draggable={false} style={{ transform: `scaleX(${dir})` }} />
      {fx === 'zz' && <span className="pet__fx is-zz">z<small>z</small></span>}
      {fx === 'drop' && <span className="pet__fx is-drop" />}
      {fx === 'spark' && <span className="pet__fx is-spark">✦</span>}
    </div>
  )
}
