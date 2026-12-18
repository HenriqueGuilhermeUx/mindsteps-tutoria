import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '@/lib/api'

export function GuardianConfirmPage() {
  const [params] = useSearchParams()
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const confirm = async () => {
    setState('loading')
    try {
      await authApi.confirmGuardianConsent(params.get('token') || '')
      setState('done')
    } catch (e) {
      setState('error')
      setMessage(e instanceof Error ? e.message : 'Não foi possível confirmar.')
    }
  }
  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center px-5">
      <h1 className="text-2xl font-black text-slate-950">Consentimento do responsável</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Uma criança menor de 13 anos criou uma conta no MindSteps e indicou você como responsável.
        Ao confirmar, você consente com o tratamento dos dados dela para fins de aprendizagem,
        conforme a <Link to="/privacidade" className="font-black underline">Política de Privacidade</Link> (LGPD, art. 14).
        Você pode revogar depois pelos canais de direitos de dados.
      </p>
      {state === 'done' ? (
        <p className="mt-5 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-800">Consentimento confirmado. Obrigado!</p>
      ) : (
        <>
          {state === 'error' && <p className="mt-5 rounded-2xl bg-red-50 p-4 font-bold text-red-800">{message}</p>}
          <button disabled={state === 'loading'} onClick={confirm} className="mt-5 h-14 rounded-2xl bg-slate-950 font-black text-white disabled:opacity-60">
            {state === 'loading' ? 'Confirmando…' : 'Sou o responsável e confirmo'}
          </button>
          <p className="mt-3 text-center text-sm text-slate-500">Se você não reconhece este cadastro, não confirme — a conta seguirá limitada.</p>
        </>
      )}
    </div>
  )
}
