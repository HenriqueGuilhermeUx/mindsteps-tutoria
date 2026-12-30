// Maya no MindSteps — proxy autenticado para a assistente do Staff.
//
// Espelha o padrão do portal MyDataMed (src/app/api/staff/capabilities):
// o cliente fala só com o MindSteps; o servidor repassa para a função
// `mindsteps-assistant` no smart-bot-staff com a service key do servidor.
// O token do usuário NUNCA sai daqui como credencial do Staff — a auth
// com o Staff é a service key (STAFF_MINDSTEPS_SERVICE_KEY), e a sessão
// do usuário é validada aqui pelo authMiddleware (JWT do MindSteps).
//
// Rotas:
// - GET  /api/maya/health   → status do proxy (público, sem segredo)
// - GET  /api/maya/session  → { valid, userId, source } — o gateway do
//   Staff valida a sessão do MindSteps por aqui (x-staff-source: mindsteps)
// - POST /api/maya/chat     → conversa com contexto operacional
//
// O contexto é montado pelo CLIENTE a partir de dados que ele já busca
// (painel da escola, resumo do dia) e passa por uma allowlist aqui:
// só instituição (id/nome), papel do ator, contagens do dia e da escola.
// Nada de conteúdo pedagógico individual, nada de dado de menor além
// de contagens. A Maya só responde, organiza e prepara rascunhos
// (Níveis 0 e 1) — nada é enviado, agendado ou publicado por ela.
import { Router } from 'express'
import { z } from 'zod'
import { authMiddleware } from './auth.js'

const router = Router()

const ASSISTANT_URL =
  process.env.STAFF_MINDSTEPS_ASSISTANT_URL ||
  'https://app.smartbots.club/.netlify/functions/mindsteps-assistant'
const REQUEST_TIMEOUT_MS = 30000

const attentionItemSchema = z.object({
  label: z.string().max(120).optional(),
  count: z.number().int().min(0).max(100000).optional(),
})

const contextSchema = z
  .object({
    institution: z.object({ id: z.string().max(80).optional(), name: z.string().max(160).optional() }).optional(),
    actor: z.object({ role: z.enum(['student', 'teacher', 'guardian', 'coordinator', 'school']).optional() }).optional(),
    today: z
      .object({
        missionsCompleted: z.number().int().min(0).max(100000).optional(),
        pendingMissions: z.number().int().min(0).max(100000).optional(),
        activePlans: z.number().int().min(0).max(100000).optional(),
      })
      .optional(),
    school: z
      .object({
        students: z.number().int().min(0).max(1000000).optional(),
        teachers: z.number().int().min(0).max(100000).optional(),
        classes: z.number().int().min(0).max(100000).optional(),
        activeTodayRate: z.number().int().min(0).max(100).optional(),
        guardianCoverage: z.number().int().min(0).max(100).optional(),
        pendingInvites: z.number().int().min(0).max(100000).optional(),
        attention: z.array(attentionItemSchema).max(12).optional(),
      })
      .optional(),
    readiness: z.object({ score: z.number().int().min(0).max(100).optional(), gate: z.string().max(40).optional() }).optional(),
    facts: z.record(z.unknown()).optional(),
  })
  .optional()

const chatSchema = z.object({
  message: z.string().trim().min(1).max(10000),
  context: contextSchema,
  conversationHistory: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(6000) }))
    .max(12)
    .optional(),
  correlationId: z.string().max(120).optional(),
})

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'mindsteps-maya-proxy',
    configured: Boolean((process.env.STAFF_MINDSTEPS_SERVICE_KEY || '').trim()),
  })
})

// Validação de sessão para o gateway do Staff (fonte `mindsteps`).
// O gateway chama esta rota com o Bearer do usuário e espera
// { valid: true, userId } — sem isso, a fonte mindsteps falha fechada.
router.get('/session', authMiddleware, (req: any, res) => {
  res.set('cache-control', 'no-store')
  res.json({ valid: true, userId: req.userId, source: 'mindsteps' })
})

router.post('/chat', authMiddleware, async (req: any, res) => {
  res.set('cache-control', 'no-store')
  let body: z.infer<typeof chatSchema>
  try {
    body = chatSchema.parse(req.body || {})
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message })
    return res.status(400).json({ message: 'Requisição inválida' })
  }

  const serviceKey = (process.env.STAFF_MINDSTEPS_SERVICE_KEY || '').trim()
  if (!serviceKey) return res.status(503).json({ error: 'maya_not_configured' })

  const institutionId = body.context?.institution?.id || ''
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    try {
      const upstream = await fetch(ASSISTANT_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          'content-type': 'application/json',
          ...(institutionId ? { 'x-mindsteps-institution-id': institutionId } : {}),
        },
        body: JSON.stringify({
          message: body.message,
          context: body.context || {},
          conversationHistory: body.conversationHistory || [],
          correlationId: body.correlationId || null,
        }),
        signal: controller.signal,
      })
      const payload = (await upstream.json().catch(() => ({}))) as Record<string, unknown>
      if (!upstream.ok || typeof payload?.response !== 'string') {
        return res.status(502).json({ error: 'maya_unavailable' })
      }
      return res.json({
        ok: true,
        response: payload.response,
        privacyMode: 'mindsteps_context_only',
        externalActions: false,
      })
    } finally {
      clearTimeout(timeout)
    }
  } catch (error) {
    console.error('maya chat error', error instanceof Error ? error.message.slice(0, 160) : 'unknown')
    return res.status(502).json({ error: 'maya_unavailable' })
  }
})

export default router
