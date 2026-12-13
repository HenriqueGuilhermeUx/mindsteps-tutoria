import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2, MessageCircle } from 'lucide-react'
import { whatsappUrl } from '@/lib/contact'

export function SchoolPilotPage() {
  const [form, setForm] = useState({ school: '', name: '', role: 'Coordenação', email: '', phone: '', students: '', city: '', message: '' })
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const lines = [
      'Olá! Quero conversar sobre o piloto do MindSteps para minha escola.',
      `Escola: ${form.school}`,
      `Nome: ${form.name} (${form.role})`,
      form.city ? `Cidade/UF: ${form.city}` : '',
      form.students ? `Alunos (aprox.): ${form.students}` : '',
      form.email ? `E-mail: ${form.email}` : '',
      form.phone ? `WhatsApp: ${form.phone}` : '',
      form.message ? `Mensagem: ${form.message}` : '',
      'Piloto assistido de 60–90 dias, 1 turma — quero saber as condições.',
    ].filter(Boolean)
    window.open(whatsappUrl(lines.join('\n')), '_blank', 'noopener,noreferrer')
  }

  const input = 'mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100'

  return (
    <main className="flex-1 bg-white">
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-black text-primary-700">
            <Building2 className="h-4 w-4" /> Piloto MindSteps Escola
          </div>
          <h1 className="mt-6 text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
            Comece com 1 turma. Meça. Depois expanda.
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Piloto assistido de <strong>60–90 dias, 1 turma</strong>, com implantação acompanhada de direção,
            coordenação, professores, alunos e responsáveis. <strong>Condições sob consulta</strong> — combinadas
            por escrito antes da ativação, sem surpresa.
          </p>
          <div className="mt-7 space-y-3">
            {[
              'Aluno tenta primeiro; a IA ajuda de forma gradual e verifica o que ficou sem assistência.',
              'Salvaguardas de IA por etapa escolar, com aprovação humana quando exigido.',
              'Painel da escola com turmas, vínculos, convites e sinais de aprendizagem reais do piloto.',
              'Para o aluno, o MindSteps é gratuito — com ou sem vínculo com a escola.',
            ].map(text => (
              <div key={text} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-sm leading-6 text-slate-700">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-3xl border border-primary-100 bg-primary-50 p-6">
            <p className="font-black text-primary-950">Quer testar agora, sem esperar?</p>
            <p className="mt-1 text-sm leading-6 text-primary-800">
              Crie a conta da escola, monte sua instituição e a primeira turma no painel. A conversa do piloto
              continua valendo para ativar alunos e professores com acompanhamento.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/auth?mode=register&perfil=direcao" className="inline-flex items-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white">
                Criar conta da escola <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link to="/auth?perfil=direcao" className="inline-flex items-center rounded-xl border border-primary-200 bg-white px-5 py-3 text-sm font-black text-primary-900">
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="h-fit rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-100">
          <h2 className="text-2xl font-black text-slate-950">Conversar sobre o piloto</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Preencha e envie: abrimos o WhatsApp com a mensagem pronta para o time MindSteps. Nada é enviado
            sem você confirmar no WhatsApp.
          </p>
          <div className="mt-6 grid gap-4">
            <label className="text-sm font-bold">Nome da escola<input required value={form.school} onChange={set('school')} className={input} placeholder="Ex.: Colégio Exemplo" /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">Seu nome<input required value={form.name} onChange={set('name')} className={input} autoComplete="name" /></label>
              <label className="text-sm font-bold">Cargo
                <select value={form.role} onChange={set('role')} className={input}>
                  <option>Direção</option><option>Coordenação</option><option>Professor(a)</option><option>Mantenedor(a)</option><option>Outro</option>
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">E-mail<input type="email" value={form.email} onChange={set('email')} className={input} autoComplete="email" /></label>
              <label className="text-sm font-bold">WhatsApp<input value={form.phone} onChange={set('phone')} className={input} autoComplete="tel" placeholder="(00) 90000-0000" /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">Cidade/UF<input value={form.city} onChange={set('city')} className={input} /></label>
              <label className="text-sm font-bold">Alunos (aprox.)<input inputMode="numeric" value={form.students} onChange={set('students')} className={input} placeholder="Ex.: 300" /></label>
            </div>
            <label className="text-sm font-bold">O que você quer resolver?<textarea value={form.message} onChange={set('message')} className={input} rows={3} placeholder="Ex.: alunos usando IA sem a escola enxergar se estão aprendendo" /></label>
          </div>
          <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 font-black text-white hover:bg-emerald-700">
            <MessageCircle className="h-5 w-5" /> Enviar pelo WhatsApp
          </button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-400">
            Ao enviar, você concorda com os <Link className="underline" to="/termos">Termos de Uso</Link> e a{' '}
            <Link className="underline" to="/privacidade">Política de Privacidade</Link>.
          </p>
        </form>
      </section>
    </main>
  )
}
