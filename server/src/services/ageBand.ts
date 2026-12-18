// Faixas do ECA Digital / Play Age Signals: <13, 13–15, 16–17, 18+.
// O sinal da loja é usado SOMENTE para experiência adequada à idade
// (regra da Play Age Signals API: nunca publicidade/marketing/perfilamento).
export type AgeBand = 'under_13' | '13_15' | '16_17' | '18_plus' | 'unknown'
export type AgeBandSource = 'play_age_signals' | 'declared' | 'school' | 'unknown'
export const AGE_BANDS: AgeBand[] = ['under_13', '13_15', '16_17', '18_plus', 'unknown']
export const GUARDIAN_CONSENT_TEXT_VERSION = 'guardian-consent-v1-2026-12'

/** Converte limites [lower, upper] da Play Age Signals em faixa. */
export function ageBandFromSignal(lower: number | null | undefined, upper: number | null | undefined): AgeBand {
  if (lower == null) return 'unknown'
  if (upper != null && upper < 13) return 'under_13'
  if (lower < 13) return 'under_13' // faixa que cruza 13: tratar pelo lado mais protetivo
  if (lower >= 18) return '18_plus'
  if (lower >= 16) return '16_17'
  return '13_15'
}

/** Grupo legado usado pelo restante do produto. Desconhecido = mais restritivo. */
export function legacyAgeGroup(band: AgeBand): '6-10' | '11-14' | '15-17' {
  switch (band) {
    case '13_15': return '11-14'
    case '16_17': case '18_plus': return '15-17'
    default: return '6-10' // under_13 e unknown: fail closed
  }
}

export function requiresGuardianConsent(band: AgeBand): boolean {
  return band === 'under_13'
}

/** 13–17: experiência adaptada (gate de IA por etapa já existente). */
export function isAdaptedExperience(band: AgeBand): boolean {
  return band === '13_15' || band === '16_17'
}
