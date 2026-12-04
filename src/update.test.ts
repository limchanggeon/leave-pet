import { expect, it } from 'vitest'
import { isNewer } from './update'

it('태그가 지금 버전보다 새것인지', () => {
  expect(isNewer('v0.3.0', '0.2.0')).toBe(true)
  expect(isNewer('v0.10.0', '0.9.9')).toBe(true)
  expect(isNewer('v0.2.0', '0.2.0')).toBe(false)
  expect(isNewer('v0.1.9', '0.2.0')).toBe(false)
})
