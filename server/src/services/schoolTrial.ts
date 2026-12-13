// Sem import estático do banco: a derivação pura é testável sem env.
// Teste gratuito de 3 dias para escolas novas (decisão do Henrique, 12/12):
// a escola abre, fuça e conhece; depois pede continuação por WhatsApp/e-mail.
// Reaproveita a licença existente (mindsteps_school_licenses): instituição
// nova nasce com plan_code 'trial_3d', status 'trial' e ends_at = +3 dias.
// Instituições existentes (sem licença, ou licença antiga 'pilot'/'trial'
// sem este plan_code) NÃO são trial e nunca expiram por esta regra.
export const TRIAL_PLAN_CODE = 'trial_3d'
export const TRIAL_DAYS = 3
export const TRIAL_SEAT_LIMIT = 40 // 1 turma

export type TrialLicense = {
  plan_code?: string | null
  status?: string | null
  starts_at?: string | null
  ends_at?: string | null
} | null | undefined

export type TrialState = {
  isTrial: boolean
  active: boolean
  expired: boolean
  endsAt: string | null
  daysRemaining: number | null
}

export function trialWindow(now: Date = new Date()): { startsAt: string; endsAt: string } {
  return {
    startsAt: now.toISOString(),
    endsAt: new Date(now.getTime() + TRIAL_DAYS * 86_400_000).toISOString(),
  }
}

export function deriveTrialState(license: TrialLicense, now: number = Date.now()): TrialState {
  const isTrial = license?.plan_code === TRIAL_PLAN_CODE
  if (!isTrial) return { isTrial: false, active: false, expired: false, endsAt: null, daysRemaining: null }
  const ends = license?.ends_at ? new Date(license.ends_at).getTime() : NaN
  // Trial sem data final válida não expira (fail-safe: nunca trancar escola
  // por dado incompleto; a ativação comercial corrige a licença).
  if (!Number.isFinite(ends)) return { isTrial: true, active: true, expired: false, endsAt: license?.ends_at || null, daysRemaining: null }
  const expired = ends < now
  return {
    isTrial: true,
    active: !expired,
    expired,
    endsAt: license?.ends_at || null,
    daysRemaining: expired ? 0 : Math.max(1, Math.ceil((ends - now) / 86_400_000)),
  }
}

export async function getTrialState(institutionId: string): Promise<TrialState> {
  const { supabase } = await import('../db/index.js')
  const { data, error } = await supabase
    .from('mindsteps_school_licenses')
    .select('plan_code,status,starts_at,ends_at')
    .eq('institution_id', institutionId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return deriveTrialState(data as TrialLicense)
}

// Expirado = modo explorar/leitura: dados preservados e painel acessível,
// mas mutações da operação escolar param até a ativação comercial.
export async function assertTrialNotExpired(institutionId: string): Promise<TrialState> {
  const trial = await getTrialState(institutionId)
  if (trial.expired) {
    throw new Error('Seu teste de 3 dias acabou. Continue pelo WhatsApp +55 11 94798-4328 ou pelo e-mail henriqueguilherme@alternativeventures.com.br — seus dados estão preservados.')
  }
  return trial
}
