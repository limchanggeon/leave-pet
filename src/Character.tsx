/**
 * 펫 캐릭터 그림. **임시 그림이다** — 캐릭터 디자인은 따로 정해서 이 파일만 바꾼다.
 * 걷는 애니메이션은 클래스(pet__body, pet__leg)에 걸려 있다(style.css).
 */
export function Character({ dir }: { dir: 1 | -1 }) {
  return (
    <svg className="pet__body" viewBox="0 0 64 56" style={{ transform: `scaleX(${dir})` }} aria-hidden="true">
      <ellipse cx="32" cy="52" rx="18" ry="3" fill="rgba(0,0,0,.18)" />
      <path d="M10 34c0-13 10-24 22-24s22 11 22 24c0 9-6 14-22 14S10 43 10 34z" fill="#FFB01F" />
      <path d="M18 14l-4-9 9 5M46 14l4-9-9 5" fill="#FFB01F" />
      <circle cx="38" cy="30" r="3.2" fill="#111820" />
      <circle cx="48" cy="30" r="3.2" fill="#111820" />
      <path d="M41 37q2.5 2 5 0" stroke="#111820" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect className="pet__leg l1" x="20" y="44" width="5" height="7" rx="2.5" fill="#E89A0C" />
      <rect className="pet__leg l2" x="38" y="44" width="5" height="7" rx="2.5" fill="#E89A0C" />
    </svg>
  )
}
