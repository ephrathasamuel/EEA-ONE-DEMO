import { describe, expect, it } from 'vitest'
import { decide, delegatedTo, nextStep, routeFor } from './workflow'

const travel = { id: 'hawassa', type: 'Travel', amount: 18400, step: 0, route: routeFor('Travel', 18400), status: 'Needs you' }

describe('routing', () => {
  it('sends project travel through team leader, finance, cashier and accountant', () => {
    expect(travel.route).toEqual(['macro', 'finance', 'cashier', 'accountant'])
    expect(nextStep(travel)).toBe('finance')
  })
  it('sends large travel requests to the research director first', () => {
    expect(routeFor('Travel', 60000)[0]).toBe('research')
  })
  it('falls back to the executive director for unknown types', () => {
    expect(routeFor('Something else')).toEqual(['ed'])
  })
})

describe('decisions', () => {
  it('approve moves to the next step and records an audit event', () => {
    const { request, audit } = decide(travel, 'approve', '', 'macro', '2026-12-21T09:00:00Z')
    expect(request.step).toBe(1)
    expect(request.status).toBe('In progress')
    expect(audit).toMatchObject({ requestId: 'hawassa', actor: 'macro', action: 'approve' })
  })
  it('the last approval completes the request', () => {
    const last = { ...travel, step: 3 }
    expect(decide(last, 'approve').request.status).toBe('Done')
  })
  it('send back and reject need a reason', () => {
    expect(() => decide(travel, 'sendBack', '  ')).toThrow()
    expect(() => decide(travel, 'reject', '')).toThrow()
    const back = decide(travel, 'sendBack', 'Add the hotel quote').request
    expect(back).toMatchObject({ status: 'Sent back', step: 0, reason: 'Add the hotel quote' })
    expect(decide(travel, 'reject', 'Outside the project plan').request.status).toBe('Rejected')
  })
  it('does not change the original request (undo can restore it)', () => {
    const before = JSON.stringify(travel)
    decide(travel, 'approve')
    expect(JSON.stringify(travel)).toBe(before)
  })
})

describe('delegation', () => {
  const d = { finance: { to: 'fah', until: '2027-01-10' } }
  it('uses the delegate while the delegation is active', () => {
    expect(delegatedTo(d, 'finance', new Date('2027-01-05'))).toBe('fah')
  })
  it('stops after the end date', () => {
    expect(delegatedTo(d, 'finance', new Date('2027-01-11'))).toBeNull()
    expect(delegatedTo(d, 'cashier', new Date('2027-01-05'))).toBeNull()
  })
})
