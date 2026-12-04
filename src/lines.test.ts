import { expect, it } from 'vitest'
import { chatLines } from './lines'

it('혼잣말은 시간대와 남은 시간을 따른다', () => {
  expect(chatLines('working', 200, new Date(2026, 11, 4, 12, 0))).toContain('점심 뭐 먹지?')
  expect(chatLines('working', 20, new Date(2026, 11, 4, 12, 0))).toContain('곧 퇴근이다!')
  expect(chatLines('done', 0, new Date(2026, 11, 4, 19, 0))).toContain('수고했어!')
})
