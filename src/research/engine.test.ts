import { describe, expect, test } from 'vitest'
import { analyze, brief, checkNumbers, CLAIMS, passageById, PASSAGES } from './engine'
import { ANSWERS } from './corpus'

describe('research engine', () => {
  test('every reviewed evidence link points at a real passage', () => {
    for (const c of CLAIMS) for (const l of c.links) expect(passageById(l.p), l.p).toBeTruthy()
  })
  test('every figure in every reviewed answer traces to its sources', () => {
    for (const a of ANSWERS) {
      const r = analyze(a.q.en)
      expect(r.decision, a.id).toBe('reviewed')
      expect(r.numbers.filter(n => n.status === 'unmatched').map(n => n.value), a.id).toEqual([])
    }
  })
  test('open questions are assembled from quoted passages', () => {
    const r = analyze('Does fertilizer timing matter for teff yields?')
    expect(r.decision).toBe('assembled')
    expect(r.claims[0].p.pub).toBe('agri')
    expect(r.claims.every(c => c.p.kind !== 'limit')).toBe(true)
    expect(r.evidence?.claim.id).toBe('fert')
  })
  test('no publication supplies more than two claims', () => {
    for (const q of ['debt and fiscal space', 'food prices and poor households', 'How does drought affect farmers?']) {
      const r = analyze(q); const per = new Map<string, number>()
      r.claims.forEach(c => per.set(c.p.pub, (per.get(c.p.pub) ?? 0) + 1))
      expect(Math.max(0, ...per.values()), q).toBeLessThanOrEqual(2)
    }
  })
  test('Amharic questions use the bilingual glossary', () => {
    const r = analyze('ማዳበሪያ የጤፍ ምርትን ይጨምራል?')
    expect(r.lang).toBe('am')
    expect(r.understood.map(c => c.id)).toContain('fertilizer')
    expect(r.decision).toBe('assembled')
  })
  test('declines forecasts, off topic and thin questions', () => {
    expect(analyze('What will teff cost in Gondar next week?')).toMatchObject({ decision: 'abstain', reason: 'forecast' })
    expect(analyze('What is the capital of France?')).toMatchObject({ decision: 'abstain', reason: 'empty' })
    expect(analyze('mobile money adoption among farmers').decision).toBe('abstain')
  })
  test('a reviewed answer still surfaces stronger evidence from other publications', () => {
    const loose = analyze('Are subsidies or cash transfers better for the poor?')
    expect(loose.decision).not.toBe('reviewed')
    expect(loose.related).not.toBeNull()
    expect([...loose.claims, ...loose.extra, ...loose.nearest].some(h => h.p.pub === 'subsidy')).toBe(true)
    expect(analyze(loose.related!.q.en).decision).toBe('reviewed')
  })
  test('assembled answers label quoted figures and never check text against itself', () => {
    const r = analyze('Does fertilizer timing matter for teff yields?')
    expect(r.decision).toBe('assembled')
    expect(r.numbers).toHaveLength(0)
    expect(r.quotedFigures).toBe(true)
    expect(r.steps.find(s => s.label === 'Searched')!.detail).toMatch(/Not a literature review/)
  })
  test('the same question gives the same audit record', () => {
    const q = 'What did the wheat subsidy do to bread prices?'
    expect(JSON.stringify(analyze(q).audit)).toBe(JSON.stringify(analyze(q).audit))
  })
  test('number check recognises shares, rounding and same sentence differences', () => {
    const src = 'Import prices absorb about 60% of a change. Growth was 7.1%. Inflation fell from 19.6% to 17.8%.'
    const r = Object.fromEntries(checkNumbers('0.6 and about 7 and 1.8 and 42', src).map(n => [n.value, n.status]))
    expect(r).toEqual({ '0.6': 'source', '7': 'rounded', '1.8': 'computed', '42': 'unmatched' })
  })
  test('briefs keep the evidence for every audience', () => {
    const r = analyze('Does fertilizer timing matter for teff yields?')
    for (const a of ['minister', 'journalist', 'student'] as const) {
      const b = brief(r, a)
      expect(b.blocks.length, a).toBeGreaterThan(1)
      expect(b.text).toContain('p. 9')
    }
  })
  test('the index covers every publication', () => {
    expect(new Set(PASSAGES.map(p => p.pub)).size).toBe(7)
  })
})
