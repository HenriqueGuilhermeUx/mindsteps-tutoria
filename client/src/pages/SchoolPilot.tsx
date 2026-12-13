import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2, Mail, MessageCircle } from 'lucide-react'
import { COMMERCIAL_EMAIL, mailtoUrl, SCHOOL_CONTINUE_BODY, SCHOOL_CONTINUE_SUBJECT, whatsappUrl } from '@/lib/contact'

export function SchoolPilotPage() {
  const [form, setForm] = useState({ school: '', name: '', role: 'Coordenação', email: '', phone: '', students: '', city: '', message: '' })
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const lines = [
      'Olá! Sou de uma escola e quero conversar sobre o MindSteps.',
      `Escola: ${form.school}`,
      `Nome: ${form.name} (${form.role})`,
      form.city ? `Cidade/UF: ${form.city}` : '',
      form.students ? `Alunos (aprox.): ${form.students}` : '',
      form.email ? `E-mail: ${form.email}` : '',
      form.phone ? `WhatsApp: ${form.phone}` : '',
      form.message ? `Mensagem: ${form.message}` : '',
      'Quero saber as condições para continuar após o teste de 3 dias.',
    ].filter(Boolean)
    window.open(whatsappUrl(lines.join('\n')), '_blank', 'noopener,noreferrer')
  }

  const input = 'mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-primary-400 focus:ring-4 focus:ring-primary-100'

  return (
    <main className="flex-1 bg-white">
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-black text-primary-700">
            <Building2 className="h-4 w-4" /> MindSteps para Escolas · teste gratuito
          </div>
          <h1 className="mt-6 text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
            Abra e teste por 3 dias. Explore, conheça, depois decida.
          </h1>
          <p className="mt-5 text-lg leading-8 text-slate-600">
            Crie a conta da escola, monte sua instituição e a primeira turma no painel —{' '}
            <strong>3 dias gratuitos, sem cartão e sem precisar falar com ninguém antes</strong>. Gostou?
            Continue pelo WhatsApp ou e-mail, com <strong>condições sob consulta</strong>, combinadas por
            escrito, sem surpresa.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/auth?mode=register&perfil=direcao" className="inline-flex items-center rounded-2xl bg-slate-950 px-6 py-4 font-black text-white">
              Abrir e testar por 3 dias <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link to="/auth?perfil=direcao" className="inline-flex items-center rounded-2xl border border-slate-200 bg-white px-6 py-4 font-black text-slate-900">
              Já tenho conta
            </Link>
          </div>
          <div className="mt-7 space-y-3">
            {[
              'No teste: painel da escola, 1 turma, convites para professores e alunos e sinais reais de aprendizagem.',
              'Aluno tenta primeiro; a IA ajuda de forma gradual e verifica o que ficou sem assistência.',
              'Salvaguardas de IA por etapa escolar, com aprovação humana quando exigido.',
              'Para o aluno, o MindSteps é gratuito — com ou sem vínculo com a escola, durante e depois do teste.',
              'Acabou o teste e ainda não continuou? Seus dados ficam preservados no painel, em modo explorar.',
            ].map(text => (
              <div key={text} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <p className="text-sm leading-6 text-slate-700">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-3xl border border-primary-100 bg-primary-50 p-6">
            <p className="font-black text-primary-950">Depois dos 3 dias, quer continuar?</p>
            <p className="mt-1 text-sm leading-6 text-primary-800">
              Fale com a gente pelo WhatsApp ou pelo e-mail {COMMERCIAL_EMAIL}. O próximo passo pode ser o
              piloto assistido de 60–90 dias com 1 turma, em condições sob consulta.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={whatsappUrl('Olá! Minha escola testou o MindSteps por 3 dias e quero continuar. Pode me passar as condições?')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white">
                <MessageCircle className="h-4 w-4" /> Continuar pelo WhatsApp
              </a>
              <a href={mailtoUrl(SCHOOL_CONTINUE_SUBJECT, SCHOOL_CONTINUE_BODY)} className="inline-flex items-center gap-2 rounded-xl border border-primary-200 bg-white px-5 py-3 text-sm font-black text-primary-900">
                <Mail className="h-4 w-4" /> Continuar por e-mail
              </a>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="h-fit rounded-[2rem] border border-slate-200 bg-white p-7 shadow-xl shadow-slate-100">
          <h2 className="text-2xl font-black text-slate-950">Prefere conversar antes?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sem problema: preencha e envie — abrimos o WhatsApp com a mensagem pronta. Nada é enviado sem
            você confirmar no WhatsApp. Ou escreva para {COMMERCIAL_EMAIL}.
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
