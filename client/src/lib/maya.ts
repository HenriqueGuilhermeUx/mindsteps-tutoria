// Cliente da Maya no MindSteps — fala só com o proxy do próprio produto
// (POST /api/maya/chat). O token do usuário vai no Authorization do
// MindSteps; a service key do Staff nunca sai do servidor.
import { useAuthStore } from '@/stores'

const API_BASE = import.meta.env.VITE_API_URL || 'https://mindsteps-backend.onrender.com'

export type MayaActorRole = 'student' | 'teacher' | 'guardian' | 'coordinator' | 'school'

export interface MayaContext {
  institution?: { id?: string; name?: string }
  actor?: { role?: MayaActorRole }
  today?: { missionsCompleted?: number; pendingMissions?: number; activePlans?: number }
  school?: {
    students?: number
    teachers?: number
    classes?: number
    activeTodayRate?: number
    guardianCoverage?: number
    pendingInvites?: number
    attention?: Array<{ label?: string; count?: number }>
  }
  readiness?: { score?: number; gate?: string }
  facts?: Record<string, unknown>
}

export interface MayaChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface MayaChatResponse {
  ok: boolean
  response: string
  privacyMode: string
  externalActions: boolean
}

async function call<T>(path: string, method: 'GET' | 'POST', body?: unknown): Promise<T> {
  const { token } = useAuthStore.getState()
  const response = await fetch(`${API_BASE}/api/maya${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 503) throw new Error('A Maya ainda não foi ativada neste ambiente. Fale com a coordenação do MindSteps.')
    if (response.status === 502) throw new Error('A Maya está temporariamente indisponível. Tente novamente em instantes.')
    throw new Error((payload as { message?: string }).message || 'Não foi possível falar com a Maya agora.')
  }
  return payload as T
}

export const mayaApi = {
  health: () => call<{ ok: boolean; service: string; configured: boolean }>('/health', 'GET'),
  chat: (message: string, context?: MayaContext, conversationHistory?: MayaChatMessage[]) =>
    call<MayaChatResponse>('/chat', 'POST', { message, context, conversationHistory }),
}
