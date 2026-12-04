import type { Phase } from './core'
import type { Look } from './characters'

/** 손길에 따른 잠깐의 상태. 있으면 머리 위 상태 표시를 잠시 숨긴다 */
export type Mood = 'poke' | 'held' | 'land' | 'stun' | null

/**
 * 펫 캐릭터 그림. 어떤 그림을 쓸지는 look(characters.ts)이 정한다 — 기본 캐릭터나 사용자가 올린 그림.
 * 상태는 머리 위 작은 표시로 보여준다(출근 전 zZ, 초과 근무 땀방울, 퇴근 반짝이).
 * 눈 위치를 아는 그림이면 눈꺼풀을 얹어 깜빡인다. 몸 전체 움직임은 style.css 의 pet__body 에 있다.
 */
export function Character({ dir, phase, mood = null, look }: { dir: 1 | -1; phase: Phase; mood?: Mood; look: Look }) {
  const fx = mood || look.Svg ? null : phase === 'before' ? 'zz' : phase === 'overtime' ? 'drop' : phase === 'done' ? 'spark' : null
  // 퇴근하면 눈을 감고 웃는 듯 길게 감는다, 출근 전엔 졸려서 반쯤 감는다
  const lidMode = phase === 'before' ? ' is-sleepy' : ''
  return (
    <div className={`pet__body${dir === 1 ? '' : ' is-left'}`}>
      <div className="pet__face" style={{ transform: `scaleX(${dir})` }}>
        {look.Svg ? <look.Svg phase={phase} mood={mood} /> : <img src={look.src} alt="" draggable={false} />}
        {look.eyes?.map((e, i) => (
          <span
            key={i}
            className={`pet__lid${lidMode}`}
            style={{ left: `${e.x}%`, top: `${e.y}%`, width: `${e.w}%`, height: `${e.h}%`, background: look.lid }}
          />
        ))}
      </div>
      {fx === 'zz' && <span className="pet__fx is-zz">z<small>z</small></span>}
      {fx === 'drop' && <span className="pet__fx is-drop" />}
      {fx === 'spark' && <span className="pet__fx is-spark">✦</span>}
    </div>
  )
}
