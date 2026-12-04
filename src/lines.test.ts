import { expect, it } from 'vitest'
import { chatLines, secretLine } from './lines'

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
