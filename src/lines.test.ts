import { expect, it } from 'vitest'
import { alarmLine, chatLines, secretLine } from './lines'

it('알림은 퇴근 1시간·30분 전, 근무 중 정시에만', () => {
  const t = new Date(2026, 11, 8, 15, 20)
  expect(alarmLine('working', 60, t)).toContain('1시간 전')
  expect(alarmLine('working', 30, t)).toContain('30분 전')
  expect(alarmLine('working', 45, t)).toBeUndefined()
  expect(alarmLine('overtime', -10, new Date(2026, 11, 8, 19, 0))).toBe('19시 정각이야!')
  expect(alarmLine('done', 0, new Date(2026, 11, 8, 19, 0))).toBeUndefined()
})

it('혼잣말은 시간대와 남은 시간을 따른다', () => {
  expect(chatLines('working', 200, new Date(2026, 11, 4, 12, 0))).toContain('점심 뭐 먹지?')
  expect(chatLines('working', 20, new Date(2026, 11, 4, 12, 0))).toContain('곧 퇴근이다!')
  expect(chatLines('done', 0, new Date(2026, 11, 4, 19, 0))).toContain('수고했어!')
})

it('특별한 시각에만 비밀 대사', () => {
  expect(secretLine(new Date(2026, 11, 4, 11, 11, 30))).toContain('소원')
  expect(secretLine(new Date(2026, 11, 4, 16, 44))).toContain('오싹')
  expect(secretLine(new Date(2026, 11, 4, 11, 12))).toBeUndefined()
})
