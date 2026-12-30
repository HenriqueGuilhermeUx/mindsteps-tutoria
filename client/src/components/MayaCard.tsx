// Maya — assistente operacional do MindSteps (Níveis 0 e 1 da escada).
//
// A Maya responde, organiza, ensina a usar as features e prepara rascunhos
// (mensagem para responsáveis, resumo de progresso) para revisão e aprovação
// em 1 toque. Ela NUNCA envia, agenda, publica ou altera nada sozinha —
// tudo que ela prepara é só texto, e quem decide é o professor / a escola.
//
// Guardrails visíveis no card: não promete nota ou resultado em prova/ENEM
// e não substitui o professor. Sem memória entre sessões: cada conversa
// começa do contexto operacional enviado pela página (contagens, nunca
// conteúdo individual de aluno).
import { useEffect, useRef, useState } from 'react'
import { Bot, Check, Copy, Loader2, Send } from 'lucide-react'
import { mayaApi, type MayaChatMessage, type MayaContext, type MayaActorRole } from '@/lib/maya'

interface MayaCardProps {
  actorRole: MayaActorRole
  context?: MayaContext
  title?: string
  description?: string
}

const SUGGESTIONS: Array<{ role: MayaActorRole; label: string; prompt: string }> = [
  { role: 'coordinator', label: 'Resumir a operação', prompt: 'Me resume a operação da escola: o que está pronto, o que falta e os próximos passos.' },
  { role: 'coordinator', label: 'Rascunho p/ responsáveis', prompt: 'Escreve um rascunho curto de mensagem para os responsáveis explicando como acompanhar o progresso do aluno no MindSteps.' },
  { role: 'coordinator', label: 'Convites pendentes', prompt: 'Temos convites pendentes? O que falta para concluir a implantação?' },
  { role: 'teacher', label: 'Como uso o tutor?', prompt: 'Como uso o tutor socrático com a minha turma? O que ele faz e o que ele não faz?' },
  { role: 'teacher', label: 'Rascunho p/ responsáveis', prompt: 'Escreve um rascunho de mensagem para os responsáveis sobre o andamento da turma nesta semana.' },
  { role: 'teacher', label: 'Autorizações de IA', prompt: 'Como funcionam as autorizações de IA por aluno e onde eu reviso o conteúdo gerado?' },
]

export function MayaCard({ actorRole, context, title = 'Maya — assistente do MindSteps', description = 'Pergunte sobre as features, a operação do dia ou peça um rascunho para revisar.' }: MayaCardProps) {
  const [messages, setMessages] = useState<MayaChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const historyRef = useRef<MayaChatMessage[]>([])
  const [configured, setConfigured] = useState<boolean | null>(null)
  useEffect(() => { void mayaApi.health().then((h) => setConfigured(h.configured === true)).catch(() => setConfigured(false)) }, [])

  const suggestions = SUGGESTIONS.filter((s) => s.role === actorRole)

  const send = async (text: string) => {
    const message = text.trim()
    if (!message || loading) return
    setError('')
    setInput('')
    const nextHistory: MayaChatMessage[] = [...historyRef.current, { role: 'user', content: message }]
    historyRef.current = nextHistory
    setMessages(nextHistory)
    setLoading(true)
    try {
      const result = await mayaApi.chat(message, context, historyRef.current.slice(-12))
      const updated: MayaChatMessage[] = [...nextHistory, { role: 'assistant', content: result.response }]
      historyRef.current = updated
      setMessages(updated)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível falar com a Maya agora.')
    } finally {
      setLoading(false)
    }
  }

  const copy = async (content: string, index: number) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedIndex(index)
      window.setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 2000)
    } catch {
      setError('Não foi possível copiar. Selecione o texto manualmente.')
    }
  }

  if (configured !== true) return null

  return (
    <div className="rounded-3xl bg-white border border-slate-100 p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-bold text-slate-900 text-lg">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="mt-5 space-y-3 max-h-96 overflow-y-auto">
          {messages.map((msg, index) => (
            <div key={index} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className={msg.role === 'user' ? 'max-w-[85%] rounded-2xl bg-primary-600 text-white px-4 py-3 text-sm' : 'max-w-[85%] rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-sm text-slate-800 whitespace-pre-wrap'}>
                {msg.content}
                {msg.role === 'assistant' && (
                  <button onClick={() => void copy(msg.content, index)} className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline" type="button">
                    {copiedIndex === index ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedIndex === index ? 'Copiado' : 'Copiar rascunho'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-slate-50 border border-slate-100 px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Maya está escrevendo…
              </div>
            </div>
          )}
        </div>
      )}

      {messages.length === 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button key={s.label} onClick={() => void send(s.prompt)} disabled={loading} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-primary-50 hover:border-primary-200 disabled:opacity-50" type="button">
              {s.label}
            </button>
          ))}
        </div>
      )}

      <form
        className="mt-5 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pergunte à Maya…"
          aria-label="Pergunta para a Maya"
          className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        <button type="submit" disabled={loading || !input.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-600 text-white px-4 py-3 font-semibold hover:bg-primary-700 disabled:opacity-50" aria-label="Enviar pergunta">
          <Send className="w-4 h-4" />
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <p className="mt-4 text-xs text-slate-400">
        A Maya ajuda com a operação do MindSteps e prepara rascunhos para você revisar e aprovar. Ela não promete nota ou resultado em prova ou no ENEM, não substitui o professor e nada é enviado sem a sua aprovação.
      </p>
    </div>
  )
}
