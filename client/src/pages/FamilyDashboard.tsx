import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartHandshake, Loader2 } from 'lucide-react'
import { guardianApi, type GuardianStudent } from '@/lib/schoolCommercialApi'

// Painel da família com dados reais do vínculo de responsável.
// Sem vínculo ativo, estado vazio honesto — sem resumo inventado.
export function FamilyDashboardPage() {
  const [students, setStudents] = useState<GuardianStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void (async () => {
      try {
        const data = await guardianApi.students()
        setStudents(data.students)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Não foi possível carregar o acompanhamento')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) {
    return (
      <main className="flex min-h-[55vh] flex-1 items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary-600" />
          <p className="mt-3 text-sm text-slate-500">Carregando… na primeira vez, o servidor pode levar alguns segundos para acordar.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-slate-50">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-black text-primary-700">
          <HeartHandshake className="h-4 w-4" /> Família
        </div>
        <h1 className="mt-5 text-4xl font-black text-slate-950">Acompanhamento do estudante</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Aqui aparecem apenas estudantes reais vinculados a você como responsável pela escola.
          Métricas de aprendizagem só são compartilhadas com autorização registrada.
        </p>
        {error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-800">{error}</div>}
        {!students.length && !error && (
          <div className="mt-8 rounded-[2rem] bg-slate-950 p-8 text-white">
            <h2 className="text-2xl font-black">Nenhum estudante vinculado a você ainda.</h2>
            <p className="mt-3 max-w-2xl text-slate-300">
              O vínculo de responsável é criado pela escola no piloto. Enquanto isso, o aluno pode usar o
              MindSteps gratuitamente, com ou sem escola — e você pode conhecer como funciona.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/como-aprendemos" className="rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950">Como o MindSteps ensina</Link>
              <Link to="/escola/piloto" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-black text-white">Piloto para a escola</Link>
            </div>
          </div>
        )}
        {students.length > 0 && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {students.map(item => (
              <div key={item.linkId} className="rounded-3xl bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-slate-950">{item.student?.name || 'Estudante vinculado'}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {[item.institution?.name, item.class?.name, item.student?.grade].filter(Boolean).join(' · ') || 'Vínculo ativo'}
                </p>
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-2xl font-black text-slate-950">{item.student?.level ?? '—'}</p>
                    <p className="text-xs font-bold text-slate-500">Nível</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-2xl font-black text-slate-950">{item.student?.streak ?? 0}</p>
                    <p className="text-xs font-bold text-slate-500">Dias seguidos</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-2xl font-black text-slate-950">{item.student?.xp ?? 0}</p>
                    <p className="text-xs font-bold text-slate-500">XP</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  {item.student?.lastStudyDate
                    ? `Último estudo registrado em ${new Date(`${item.student.lastStudyDate}T12:00:00`).toLocaleDateString('pt-BR')}.`
                    : 'Ainda sem estudo registrado neste vínculo.'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
