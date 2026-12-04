import { expect, it } from 'vitest'
import { artState } from './art'

it('시안 캐릭터 상태: 손길 > 걷기 > 출근 전 잠 > 기본', () => {
  expect(artState({ phase: 'before', mood: 'held', walking: true })).toBe('react')
  expect(artState({ phase: 'before', walking: true })).toBe('walk')
  expect(artState({ phase: 'before' })).toBe('sleep')
  expect(artState({ phase: 'overtime', mood: null })).toBe('idle')
})
