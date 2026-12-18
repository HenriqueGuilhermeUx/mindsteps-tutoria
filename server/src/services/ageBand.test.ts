import assert from 'node:assert/strict'
import test from 'node:test'
import { ageBandFromSignal, legacyAgeGroup, requiresGuardianConsent, isAdaptedExperience } from './ageBand.js'
import { authorizeStudentGenerativeAI } from './generativeAccessPolicy.js'

test('sinal da loja vira faixa ECA', () => {
  assert.equal(ageBandFromSignal(0, 12), 'under_13')
  assert.equal(ageBandFromSignal(13, 15), '13_15')
  assert.equal(ageBandFromSignal(16, 17), '16_17')
  assert.equal(ageBandFromSignal(18, null), '18_plus')
  assert.equal(ageBandFromSignal(null, null), 'unknown')
  assert.equal(ageBandFromSignal(undefined, undefined), 'unknown')
})

test('sem sinal: fail closed, nunca 11-14 presumido', () => {
  assert.equal(legacyAgeGroup('unknown'), '6-10')
  assert.equal(legacyAgeGroup('under_13'), '6-10')
  assert.equal(legacyAgeGroup('13_15'), '11-14')
  assert.equal(legacyAgeGroup('16_17'), '15-17')
})

test('B <13 exige responsável; A 13–17 adaptado', () => {
  assert.equal(requiresGuardianConsent('under_13'), true)
  assert.equal(requiresGuardianConsent('13_15'), false)
  assert.equal(isAdaptedExperience('13_15'), true)
  assert.equal(isAdaptedExperience('16_17'), true)
  assert.equal(isAdaptedExperience('18_plus'), false)
})

test('IA generativa bloqueada com consentimento de responsável pendente', () => {
  const r = authorizeStudentGenerativeAI({ grade: '8', age_group: '11-14', age_band: 'under_13', guardian_status: 'pending' } as any)
  assert.equal(r.allowed, false)
  assert.equal((r as any).code, 'GUARDIAN_CONSENT_REQUIRED')
})

test('caminho escola existente intacto (sem campos novos)', () => {
  assert.deepEqual(authorizeStudentGenerativeAI({ grade: '8', age_group: '11-14' }), { allowed: true, stage: 'anos_finais' })
})
