import { Capacitor } from '@capacitor/core'

export type AgeBand = 'under_13' | '13_15' | '16_17' | '18_plus' | 'unknown'
export type AgeBandSource = 'play_age_signals' | 'declared' | 'unknown'

export const AGE_BAND_OPTIONS: { value: Exclude<AgeBand, 'unknown'>; label: string }[] = [
  { value: 'under_13', label: 'Menos de 13 anos' },
  { value: '13_15', label: '13 a 15 anos' },
  { value: '16_17', label: '16 ou 17 anos' },
  { value: '18_plus', label: '18 anos ou mais' },
]

export function bandFromSignal(lower: number | null, upper: number | null): AgeBand {
  if (lower == null) return 'unknown'
  if ((upper != null && upper < 13) || lower < 13) return 'under_13'
  if (lower >= 18) return '18_plus'
  if (lower >= 16) return '16_17'
  return '13_15'
}

/**
 * Tenta ler a faixa da Play Age Signals (só Android nativo). Qualquer falha,
 * ausência ou não-compartilhamento retorna null e o cadastro usa a faixa
 * declarada — o sinal nunca trava o app. Uso só p/ experiência adequada à idade.
 */
export async function readStoreAgeBand(): Promise<AgeBand | null> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return null
  try {
    const { AgeSignals } = await import('../../plugins/age-signals/src/index')
    const result = await AgeSignals.getAgeBand()
    if (result.status !== 'SHARED') return null
    const band = bandFromSignal(result.ageLower, result.ageUpper)
    return band === 'unknown' ? null : band
  } catch {
    return null
  }
}
