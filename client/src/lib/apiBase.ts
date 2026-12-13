// Fonte única da URL da API.
//
// O backend legado (mindsteps-backend.onrender.com, parado desde jul/2026)
// ainda é injetado como VITE_API_URL pelo workflow android-aab.yml, que o
// GitHub App não tem permissão de editar (sem permissão `workflows`).
// Sem esta normalização, o app Android publicado conversava com o servidor
// velho. Qualquer build — web, Android ou CI — cai na API atual.
const LEGACY_API_HOST = 'mindsteps-backend.onrender.com'
export const CURRENT_API_BASE = 'https://mindsteps-api.onrender.com'

export function resolveApiBase(raw: string | undefined): string {
  const value = (raw || '').trim().replace(/\/+$/, '')
  if (!value || value.includes(LEGACY_API_HOST)) return CURRENT_API_BASE
  return value
}

export const API_BASE = resolveApiBase(import.meta.env.VITE_API_URL)
