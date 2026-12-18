import type { StudentProfile } from '../db/index.js'

export type GenerativeAccessDecision =
  | { allowed: true; stage: 'anos_finais' | 'ensino_medio' }
  | { allowed: false; code: 'EDUCATION_STAGE_UNVERIFIED' | 'GENERATIVE_AI_NOT_AVAILABLE_FOR_EARLY_YEARS' | 'GUARDIAN_CONSENT_REQUIRED'; message: string }

type Profile = Pick<StudentProfile, 'age_group' | 'grade'> & { age_band?: string | null; guardian_status?: string | null }

/**
 * Fail closed: ambiguous grades and age groups cannot silently become high school.
 * Grade 1-9 is only accepted when an explicit grade is available.
 * Grade 10-12 is accepted as high school only with an explicit grade.
 */
export function authorizeStudentGenerativeAI(profile: Profile): GenerativeAccessDecision {
  // B (<13 sem escola): sem aceite confirmado do responsável, sem IA generativa.
  // Perfis antigos/via escola não têm guardian_status='pending' e não são afetados.
  if (profile.guardian_status === 'pending') {
    return { allowed: false, code: 'GUARDIAN_CONSENT_REQUIRED', message: 'Aguardando confirmação do responsável para liberar atividades com IA generativa.' }
  }
  if (!['6-10', '11-14', '15-17'].includes(profile.age_group)) {
    return { allowed: false, code: 'EDUCATION_STAGE_UNVERIFIED', message: 'Confirme a faixa etária antes de acessar atividades com IA generativa.' }
  }
  const rawGrade = typeof profile.grade === 'string' ? profile.grade.trim() : ''
  const match = /^(?:([1-9]|1[0-2])(?:\s*[º°ª.]?\s*(?:ano|série))?|(?:ano|série)\s*([1-9]|1[0-2]))$/i.exec(rawGrade)
  const grade = match ? Number(match[1] || match[2]) : null

  if (grade !== null) {
    // A declared younger age group always overrides a conflicting older grade.
    if ((profile.age_group === '6-10' && grade > 5) || (profile.age_group === '11-14' && grade > 9)) return { allowed: false, code: 'EDUCATION_STAGE_UNVERIFIED', message: 'Dados escolares inconsistentes. Confirme a etapa escolar antes de acessar atividades com IA generativa.' }
    if (grade <= 5) return { allowed: false, code: 'GENERATIVE_AI_NOT_AVAILABLE_FOR_EARLY_YEARS', message: 'Esta atividade com IA generativa não está disponível para estudantes dos anos iniciais.' }
    return { allowed: true, stage: grade <= 9 ? 'anos_finais' : 'ensino_medio' }
  }
  if (profile.age_group === '6-10') {
    return { allowed: false, code: 'GENERATIVE_AI_NOT_AVAILABLE_FOR_EARLY_YEARS', message: 'Esta atividade com IA generativa não está disponível para estudantes dos anos iniciais.' }
  }
  return { allowed: false, code: 'EDUCATION_STAGE_UNVERIFIED', message: 'Confirme a etapa escolar antes de acessar atividades com IA generativa.' }
}

export function isExplicitlyMediatedPolicy(policy: any, institutionIds: string[], systemKey: string): boolean {
  return institutionIds.includes(policy?.institution_id) &&
    policy?.status === 'active' &&
    Array.isArray(policy?.allowed_systems) &&
    policy.allowed_systems.includes(systemKey) &&
    Array.isArray(policy?.prohibited_uses) &&
    !policy.prohibited_uses.includes(systemKey) &&
    policy.age_rules?.allowGenerativeAIYears6to9 === true &&
    policy.human_review_rules?.mediatedGenerativeAI === true
}


/** A school-wide policy never replaces an individual, scoped human approval. */
export function hasActiveHumanApproval(approval: any, studentUserId: string, institutionId: string, systemKey: string, now = new Date()): boolean {
  if (!approval || approval.student_user_id !== studentUserId ||
      approval.institution_id !== institutionId || approval.system_key !== systemKey ||
      approval.status !== 'approved' || !approval.approved_by ||
      typeof approval.expires_at !== 'string') return false
  const expiry = Date.parse(approval.expires_at)
  return Number.isFinite(expiry) && expiry > now.getTime()
}
