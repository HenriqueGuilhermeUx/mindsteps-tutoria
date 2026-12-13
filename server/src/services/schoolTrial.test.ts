import assert from 'node:assert/strict'
import test from 'node:test'
import { deriveTrialState, trialWindow, TRIAL_DAYS, TRIAL_PLAN_CODE } from './schoolTrial.js'

const now = new Date('2026-12-12T22:00:00.000Z').getTime()
const iso = (ms: number) => new Date(ms).toISOString()

test('trialWindow abre janela de exatamente 3 dias', () => {
  const { startsAt, endsAt } = trialWindow(new Date(now))
  assert.equal(new Date(endsAt).getTime() - new Date(startsAt).getTime(), TRIAL_DAYS * 86_400_000)
})

test('trial ativo mostra dias restantes', () => {
  const state = deriveTrialState(
    { plan_code: TRIAL_PLAN_CODE, status: 'trial', starts_at: iso(now), ends_at: iso(now + 2.2 * 86_400_000) },
    now,
  )
  assert.deepEqual(state, { isTrial: true, active: true, expired: false, endsAt: iso(now + 2.2 * 86_400_000), daysRemaining: 3 })
})

test('trial expirado entra em modo explorar (expired, 0 dias)', () => {
  const state = deriveTrialState(
    { plan_code: TRIAL_PLAN_CODE, status: 'trial', starts_at: iso(now - 4 * 86_400_000), ends_at: iso(now - 86_400_000) },
    now,
  )
  assert.equal(state.isTrial, true)
  assert.equal(state.active, false)
  assert.equal(state.expired, true)
  assert.equal(state.daysRemaining, 0)
})

test('instituição antiga sem licença não é trial e não expira', () => {
  for (const license of [null, undefined]) {
    const state = deriveTrialState(license, now)
    assert.equal(state.isTrial, false)
    assert.equal(state.expired, false)
  }
})

test('licença antiga pilot/trial sem plan_code trial_3d não expira', () => {
  const state = deriveTrialState(
    { plan_code: 'pilot', status: 'trial', starts_at: iso(now - 90 * 86_400_000), ends_at: iso(now - 30 * 86_400_000) },
    now,
  )
  assert.equal(state.isTrial, false)
  assert.equal(state.expired, false)
})

test('licença paga ativa não é trial', () => {
  const state = deriveTrialState({ plan_code: 'school', status: 'active', ends_at: iso(now + 365 * 86_400_000) }, now)
  assert.equal(state.isTrial, false)
  assert.equal(state.expired, false)
})

test('trial sem data final válida não tranca a escola', () => {
  const state = deriveTrialState({ plan_code: TRIAL_PLAN_CODE, status: 'trial', ends_at: null }, now)
  assert.equal(state.isTrial, true)
  assert.equal(state.active, true)
  assert.equal(state.expired, false)
})
