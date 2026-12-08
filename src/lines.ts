import type { Phase } from './core'

export const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)]

/** 펫이 가끔 하는 혼잣말. 상태와 시간대(점심, 오후 졸림, 퇴근 직전)를 따른다 */
export function chatLines(phase: Phase, left: number, now: Date): string[] {
  const h = now.getHours() + now.getMinutes() / 60
  switch (phase) {
    case 'before':
      return h < 11
        ? ['좋은 아침!', '커피 한 잔 어때?', '오늘도 힘내자!', '출근했으면 눌러줘~', '아직 잠이 덜 깼어…']
        : ['출근 안 했어?', '오늘은 쉬는 날?', '출근 버튼 잊지 마!']
    case 'working':
      if (left <= 30) return ['곧 퇴근이다!', '짐 챙길 준비~', '조금만 더 버티자!', '퇴근 카운트다운!', '두근두근']
      if (h >= 11.5 && h < 13) return ['점심 뭐 먹지?', '배고파…', '점심 맛있게 먹어!', '오늘 메뉴는?']
      if (h >= 14 && h < 16) return ['졸리다…', '커피 수혈 타임', '눈 좀 쉬어 가자', '하품 나와~']
      return ['물 한 잔 마시자', '스트레칭 한 번!', '오늘도 화이팅', '어깨 쭉 펴기!', '잘하고 있어', '집중 모드…', '허리 펴!']
    case 'overtime':
      return ['얼른 가자…', '야근은 안 돼!', '집에 가고 싶다', '퇴근 버튼 눌러!', '배고파서 힘없어…', '집에 가!!', '나 여기서 안 비켜!']
    case 'done':
      return ['수고했어!', '푹 쉬어~', '내일 봐!', '저녁 맛있게 먹어', '오늘도 고생 많았어', '자유다~!']
  }
}

/** 눌렀을 때 반응: 종류마다 움직임(style.css 의 r-*)과 말이 다르다 */
export const REACTIONS = {
  poke: ['간지러워!', '헤헤', '쓰담쓰담 좋아', '콕!', '왜 불러?'],
  jump: ['깜짝이야!', '앗!', '놀랐잖아!', '으악!'],
  spin: ['빙글빙글~', '한 바퀴!', '휘리릭'],
  wiggle: ['신난다!', '룰루랄라~', '댄스 타임!', '둠칫둠칫'],
} as const
export type Reaction = keyof typeof REACTIONS | 'dizzy'

/** 짧은 사이에 여러 번 누르면 */
export const DIZZY_LINES = ['그만 눌러~', '어지러워…', '일 좀 하자!', '@_@']
export const DIZZY_CLICKS = 5

/** 잡고 마구 흔들 때, 그리고 흔들린 뒤 착지했을 때(스턴) */
export const SHAKE_LINES = ['흔들지 마~!', '으아아아', '멀미나…']
export const STUN_LINES = ['어질어질…', '별이 보여…', '세상이 빙글빙글', '@_@']
/** 이만큼 좌우로 방향을 바꿔 흔들면(1.2초 안에) 스턴 */
export const SHAKE_FLIPS = 6

/** 이스터에그 대사 */
export const FRIDAY_LINES = ['불금이다!!', '주말이다~!!', '이번 주도 끝!!']
export const THROW_LINES = ['나 날았어!!', '슝~ 한 번 더!', '하늘을 날았다!']
export const NAP_LINE = 'zZ 쉿, 자는 중…'
export const WAKE_LINES = ['잘 잤다!', '으음… 몇 시야?', '개운해~']

/** 특별한 시각(그 1분 동안)에만 하는 말 */
const SECRET_TIMES: Record<string, string> = {
  '11:11': '11시 11분! 소원 빌어 ✨',
  '12:34': '12:34 — 오늘 운 좋을지도?',
  '16:44': '4시 44분… 오싹',
  '17:17': '퇴근 냄새가 난다…',
}
export function secretLine(now: Date): string | undefined {
  return SECRET_TIMES[`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`]
}

/** 알림(그 1분 동안): 퇴근 1시간·30분 전, 근무 중 정시 */
export function alarmLine(phase: Phase, left: number, now: Date): string | undefined {
  if (phase === 'working' && left === 60) return '퇴근 1시간 전! 슬슬 마무리하자'
  if (phase === 'working' && left === 30) return '퇴근 30분 전! 짐 챙길 준비~'
  if ((phase === 'working' || phase === 'overtime') && now.getMinutes() === 0) return `${now.getHours()}시 정각이야!`
}
