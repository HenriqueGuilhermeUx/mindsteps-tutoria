import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

import authRouter from './routers/auth.js'
import studyRouter from './routers/study.js'
import institutionLinksRouter from './routers/institutionLinks.js'
import institutionAdminRouter from './routers/institutionAdmin.js'
import enemStateRouter from './routers/enemState.js'
import responsibleAIRouter from './routers/responsibleAI.js'
import learningSafetyRouter from './routers/learningSafety.js'
import learningGovernanceRouter from './routers/learningGovernance.js'
import learningOSRouter from './routers/learningOS.js'
import schoolGovernanceRouter from './routers/schoolGovernance.js'
import schoolCommercialRouter from './routers/schoolCommercial.js'
import mayaRouter from './routers/maya.js'

const app = express()
app.set('trust proxy', 1)

// Rate-limit básico em memória (janela fixa por IP). Sem dependência nova;
// suficiente para o piloto. Não substitui limite na borda em escala maior.
function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>()
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now()
    const key = req.ip || 'unknown'
    const entry = hits.get(key)
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      return next()
    }
    entry.count += 1
    if (entry.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)))
      return res.status(429).json({ message: 'Muitas tentativas. Aguarde um pouco e tente novamente.' })
    }
    return next()
  }
}
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '2mb' }))

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', rateLimit(30, 15 * 60 * 1000), authRouter)
app.use('/api/study', rateLimit(120, 60 * 1000))
app.use('/api', studyRouter)
app.use('/api/institutions', institutionLinksRouter)
app.use('/api/institutions', institutionAdminRouter)
app.use('/api/enem', enemStateRouter)
app.use('/api/responsible-ai', responsibleAIRouter)
app.use('/api/learning-safety', learningSafetyRouter)
app.use('/api/learning-governance', learningGovernanceRouter)
app.use('/api/learning-os', learningOSRouter)
app.use('/api/school-governance', schoolGovernanceRouter)
app.use('/api/school-commercial', schoolCommercialRouter)
app.use('/api/maya', mayaRouter)

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err)
  res.status(500).json({ message: 'Erro interno do servidor' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log('📚 MindSteps API ready!')
})
