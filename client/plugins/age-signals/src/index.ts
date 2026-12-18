import { registerPlugin } from '@capacitor/core'

export interface AgeSignalsResult {
  /** SHARED | NOT_SHARED | VERIFICATION_REQUIRED | UNSPECIFIED | ERROR */
  status: string
  ageLower: number | null
  ageUpper: number | null
  ageRangeSource: number | null
}

export interface AgeSignalsPlugin {
  getAgeBand(): Promise<AgeSignalsResult>
}

export const AgeSignals = registerPlugin<AgeSignalsPlugin>('AgeSignals')
