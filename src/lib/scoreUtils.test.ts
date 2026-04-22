import { describe, it, expect } from 'vitest'
import { getAverage, getExtremes, getBurnoutLevel, getBurnoutMessage, scoreLabels } from './scoreUtils'

describe('getAverage', () => {
  it('returns correct average', () => {
    expect(getAverage([8, 5, 7, 6, 4, 5, 7, 6])).toBe(6)
  })

  it('returns 0 for empty array', () => {
    expect(getAverage([])).toBe(0)
  })

  it('rounds to one decimal', () => {
    expect(getAverage([3, 4, 5])).toBe(4)
    expect(getAverage([1, 2])).toBe(1.5)
  })
})

describe('getExtremes', () => {
  it('identifies weakest and strongest areas', () => {
    const scores = [8, 5, 7, 6, 2, 5, 9, 6]
    const result = getExtremes(scores, scoreLabels)

    expect(result.weakest).toBe('Sleep')
    expect(result.strongest).toBe('Hobbies')
  })

  it('returns top 2 highest and lowest', () => {
    const scores = [10, 1, 8, 3, 2, 5, 9, 6]
    const result = getExtremes(scores, scoreLabels)

    expect(result.lowest).toHaveLength(2)
    expect(result.highest).toHaveLength(2)
    expect(result.lowest[0].value).toBeLessThanOrEqual(result.lowest[1].value)
    expect(result.highest[0].value).toBeGreaterThanOrEqual(result.highest[1].value)
  })

  it('handles all equal scores', () => {
    const scores = [5, 5, 5, 5, 5, 5, 5, 5]
    const result = getExtremes(scores, scoreLabels)

    expect(result.weakest).toBeDefined()
    expect(result.strongest).toBeDefined()
  })
})

describe('getBurnoutLevel', () => {
  it('returns High for average below 4.5', () => {
    expect(getBurnoutLevel(2)).toBe('High')
    expect(getBurnoutLevel(4.4)).toBe('High')
  })

  it('returns Medium for average between 4.5 and 7', () => {
    expect(getBurnoutLevel(4.5)).toBe('Medium')
    expect(getBurnoutLevel(6.9)).toBe('Medium')
  })

  it('returns Low for average 7 and above', () => {
    expect(getBurnoutLevel(7)).toBe('Low')
    expect(getBurnoutLevel(10)).toBe('Low')
  })
})

describe('getBurnoutMessage', () => {
  it('includes weakest area in High message', () => {
    const msg = getBurnoutMessage('High', 'Sleep')
    expect(msg).toContain('sleep')
    expect(msg).toContain('High burnout')
  })

  it('includes weakest area in Medium message', () => {
    const msg = getBurnoutMessage('Medium', 'Study')
    expect(msg).toContain('study')
  })

  it('returns generic message for Low', () => {
    const msg = getBurnoutMessage('Low', 'Study')
    expect(msg).toContain('Low burnout')
  })
})
