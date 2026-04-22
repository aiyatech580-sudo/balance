import { describe, it, expect } from 'vitest'
import { isCrisisMessage, CRISIS_KEYWORDS, CRISIS_RESPONSE } from './crisis'

describe('isCrisisMessage', () => {
  it('detects all crisis keywords', () => {
    for (const keyword of CRISIS_KEYWORDS) {
      expect(isCrisisMessage(`I feel like I want to ${keyword}`)).toBe(true)
    }
  })

  it('is case-insensitive', () => {
    expect(isCrisisMessage('I want to KILL MYSELF')).toBe(true)
    expect(isCrisisMessage('SUICIDE')).toBe(true)
  })

  it('does not flag normal messages', () => {
    expect(isCrisisMessage('I feel tired today')).toBe(false)
    expect(isCrisisMessage('I want to achieve my goals')).toBe(false)
    expect(isCrisisMessage('Help me find a balance')).toBe(false)
    expect(isCrisisMessage('I am overwhelmed with homework')).toBe(false)
  })

  it('detects keywords embedded in sentences', () => {
    expect(isCrisisMessage("Sometimes I think about ways to hurt myself and it scares me")).toBe(true)
  })
})

describe('CRISIS_RESPONSE', () => {
  it('includes helpline information', () => {
    expect(CRISIS_RESPONSE).toContain('741741')
    expect(CRISIS_RESPONSE).toContain('findahelpline.com')
  })
})
