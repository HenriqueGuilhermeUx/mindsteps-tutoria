import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GraduationCap, Loader2, Users } from 'lucide-react'
import { institutionAdminApi, type InstitutionStudent, type ManagedInstitution } from '@/lib/api'
import { MayaCard } from '@/components/MayaCard'

// Painel do professor com dados reais do vínculo institucional.
// Sem instituição/turma vinculada, mostra estado vazio honesto —
// nunca alunos fictícios.
export function TeacherDashboardPage() {
  const [institutions, setInstitutions] = useState<ManagedInstitution[]>([])
  const [students, setStudents] = useState<InstitutionStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void (async () => {
      try {
        const data = await institutionAdminApi.list()
        setInstitutions(data.institutions)
        const first = data.institutions[0]
        if (first) {
          const roster = await institutionAdminApi.students(first.id)
          setStudents(roster.students)
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Não foi possível carregar suas turmas')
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
          <p className="mt-3 text-sm text-slate-500">Carregando suas turmas… na primeira vez, o servidor pode levar alguns segundos para acordar.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-1 bg-slate-50">
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-black text-primary-700">
          <GraduationCap className="h-4 w-4" /> Professor
        </div>
        <h1 className="mt-5 text-4xl font-black text-slate-950">Suas turmas e alunos</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Aqui aparecem apenas alunos reais vinculados à sua escola e às turmas atribuídas a você.
          Sinais de autonomia dependem da autorização de compartilhamento de cada estudante.
        </p>
        {error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-bold text-red-800">{error}</div>}
        {!institutions.length && !error && (
          <div className="mt-8 rounded-[2rem] bg-slate-950 p-8 text-white">
            <h2 className="text-2xl font-black">Você ainda não está vinculado a uma escola.</h2>
            <p className="mt-3 max-w-2xl text-slate-300">
              O acesso do professor nasce do convite da coordenação/direção no piloto da escola.
              Se a sua escola ainda não usa o MindSteps, apresente o piloto — ou explore o app do aluno,
              que é gratuito com ou sem escola.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/escola/piloto" className="rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950">Conhecer o piloto para escolas</Link>
              <Link to="/auth?mode=register" className="rounded-xl border border-white/25 px-5 py-3 text-sm font-black text-white">Usar como aluno (grátis)</Link>
            </div>
          </div>
        )}
        {institutions.length > 0 && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-slate-500">Escola</p>
                <p className="mt-1 text-xl font-black text-slate-950">{institutions[0].name}</p>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-slate-500">Alunos vinculados a você</p>
                <p className="mt-1 text-3xl font-black text-slate-950">{students.length}</p>
              </div>
              <div className="rounded-3xl bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-slate-500">Ativos hoje</p>
                <p className="mt-1 text-3xl font-black text-slate-950">
                  {students.filter(s => s.last_study_date === new Date().toISOString().slice(0, 10)).length}
                </p>
              </div>
            </div>
            <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary-600" />
                <h2 className="text-xl font-black text-slate-950">Alunos</h2>
              </div>
              {students.length === 0 ? (
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  Nenhum aluno vinculado às suas turmas ainda. A coordenação atribui turmas e convida alunos
                  na área de implantação da escola.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {students.map(student => (
                    <li key={student.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <span className="font-black text-slate-900">{student.name || 'Aluno vinculado'}</span>
                      <span className="text-slate-500">
                        {student.grade || 'Etapa não informada'}
                        {student.streak ? ` · sequência de ${student.streak} dia(s)` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
        <div className="mt-8"><MayaCard actorRole="teacher" title="Maya — assistente do professor" description="Pergunte como usar as features, o tutor socrático e as autorizações de IA — ou peça um rascunho para revisar." /></div>
      </section>
    </main>
  )
}
