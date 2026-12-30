import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import express from 'express'
import jwt from 'jsonwebtoken'
import type { Server } from 'node:http'

// Exercise the real Express middleware, JWT verification, Zod validation
// and the Staff proxy failure modes without contacting production or the
// Staff backend: the assistant URL points at a closed local port, so any
// upstream call fails fast with a generic 502.
process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'http://127.0.0.1:54321'
process.env.SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'maya-ci-mock-key-no-real-credentials'
process.env.STAFF_MINDSTEPS_ASSISTANT_URL = 'http://127.0.0.1:1/.netlify/functions/mindsteps-assistant'
delete process.env.STAFF_MINDSTEPS_SERVICE_KEY
process.env.JWT_SECRET = process.env.JWT_SECRET || 'maya-ci-jwt-secret-no-real-credentials'

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'

test('Maya proxy requires JWT, validates the chat payload and fails closed without the service key', async () => {
  const { default: router } = await import('./maya.js')
  const app = express()
  app.use(express.json())
  app.use('/api/maya', router)
  const server: Server = await new Promise((resolve) => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance))
  })
  try {
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Test server did not bind')
    const base = `http://127.0.0.1:${address.port}/api/maya`

    // Health é público e nunca vaza segredo.
    const health = await fetch(`${base}/health`)
    assert.equal(health.status, 200)
    const healthBody = (await health.json()) as { ok: boolean; configured: boolean }
    assert.equal(healthBody.ok, true)
    assert.equal(healthBody.configured, false)

    // Sem JWT: 401 no chat e na sessão.
    const anonymousChat = await fetch(`${base}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'oi' }),
    })
    assert.equal(anonymousChat.status, 401)
    const anonymousSession = await fetch(`${base}/session`)
    assert.equal(anonymousSession.status, 401)

    // JWT inválido / expirado: 401.
    const malformed = await fetch(`${base}/chat`, {
      method: 'POST',
      headers: { Authorization: 'Bearer not-a-jwt', 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'oi' }),
    })
    assert.equal(malformed.status, 401)
    const expiredToken = jwt.sign(
      { userId: '33333333-3333-4333-8333-333333333333', email: 'manager@example.test' },
      JWT_SECRET,
      { expiresIn: -1 },
    )
    const expired = await fetch(`${base}/session`, { headers: { Authorization: `Bearer ${expiredToken}` } })
    assert.equal(expired.status, 401)

    const token = jwt.sign(
      { userId: '33333333-3333-4333-8333-333333333333', email: 'manager@example.test' },
      JWT_SECRET,
    )

    // Sessão válida: o gateway do Staff usa esta rota para validar a fonte mindsteps.
    const session = await fetch(`${base}/session`, { headers: { Authorization: `Bearer ${token}` } })
    assert.equal(session.status, 200)
    const sessionBody = (await session.json()) as { valid: boolean; userId: string; source: string }
    assert.equal(sessionBody.valid, true)
    assert.equal(sessionBody.userId, '33333333-3333-4333-8333-333333333333')
    assert.equal(sessionBody.source, 'mindsteps')
    assert.equal(session.headers.get('cache-control'), 'no-store')

    // Corpo inválido (mensagem vazia / longa demais / papel desconhecido): 400, antes de qualquer upstream.
    for (const payload of [
      {},
      { message: '   ' },
      { message: 'x'.repeat(10001) },
      { message: 'oi', context: { actor: { role: 'admin' } } },
    ]) {
      const response = await fetch(`${base}/chat`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      assert.equal(response.status, 400, JSON.stringify(payload).slice(0, 120))
      assert.equal(response.headers.get('cache-control'), 'no-store')
    }

    // Sem STAFF_MINDSTEPS_SERVICE_KEY: 503 maya_not_configured, sem tocar na rede.
    const unconfigured = await fetch(`${base}/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'oi' }),
    })
    assert.equal(unconfigured.status, 503)
    assert.deepEqual(await unconfigured.json(), { error: 'maya_not_configured' })

    // Com service key mas upstream inalcançável: 502 genérico, sem vazar detalhe.
    process.env.STAFF_MINDSTEPS_SERVICE_KEY = 'test-service-key'
    const unavailable = await fetch(`${base}/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Me resume a operação',
        context: { institution: { id: 'inst-A', name: 'Escola A' }, actor: { role: 'coordinator' } },
      }),
    })
    assert.equal(unavailable.status, 502)
    assert.deepEqual(await unavailable.json(), { error: 'maya_unavailable' })
    delete process.env.STAFF_MINDSTEPS_SERVICE_KEY
process.env.JWT_SECRET = process.env.JWT_SECRET || 'maya-ci-jwt-secret-no-real-credentials'
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
  }
})
