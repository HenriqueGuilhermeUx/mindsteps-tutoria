import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { whatsappUrl } from '@/lib/contact'

const UPDATED = '12 de dezembro de 2026'
const CONTROLLER = 'Alternative Ventures Ltda. · CNPJ 61.920.356/0001-38'

function Shell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="flex-1 bg-white">
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-black text-primary-700">
          <ShieldCheck className="h-4 w-4" /> MindSteps · documento público
        </div>
        <h1 className="mt-6 text-4xl font-black text-slate-950">{title}</h1>
        <p className="mt-4 text-lg leading-8 text-slate-600">{intro}</p>
        <p className="mt-3 text-sm text-slate-500">Última atualização: {UPDATED} · Controladora: {CONTROLLER}</p>
        <div className="mt-10 space-y-8 text-base leading-7 text-slate-700">{children}</div>
        <div className="mt-12 rounded-3xl bg-slate-50 p-6 text-sm leading-6 text-slate-600">
          Dúvidas ou exercício de direitos:{' '}
          <a className="font-black text-primary-700 underline" href={whatsappUrl('Olá! Quero falar sobre privacidade/dados no MindSteps.')} target="_blank" rel="noreferrer">
            falar com o MindSteps no WhatsApp
          </a>{' '}
          ou pela página <Link className="font-black text-primary-700 underline" to="/direitos-dados">Direitos &amp; Dados</Link>.
          Este documento descreve a operação atual do piloto; ele não é uma certificação nem substitui o contrato com cada escola.
        </div>
      </section>
    </main>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-black text-slate-950">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  )
}

export function TermsPage() {
  return (
    <Shell title="Termos de Uso" intro="As regras do MindSteps para alunos, famílias, professores e escolas — em linguagem direta.">
      <Section title="1. O que é o MindSteps">
        <p>O MindSteps é uma plataforma de aprendizagem com inteligência artificial responsável: o aluno tenta primeiro, recebe ajuda gradual e depois demonstra o que aprendeu sem assistência. Para escolas, oferece operação institucional (turmas, vínculos, convites, aprovações de IA e acompanhamento) para o piloto assistido.</p>
        <p><strong>Para o aluno, o uso é gratuito</strong> — com ou sem vínculo com uma escola. O piloto para escolas é assistido (60–90 dias, 1 turma inicial) e as condições comerciais são combinadas caso a caso, por escrito, antes da ativação institucional.</p>
      </Section>
      <Section title="2. Contas e responsabilidades">
        <p>Você é responsável pelas informações da sua conta e por manter sua senha em sigilo. Contas de escola devem ser usadas apenas por pessoas autorizadas pela instituição. Alunos vinculados a uma escola seguem também as regras da instituição.</p>
        <p>Crianças e adolescentes usam o MindSteps no seu melhor interesse. Quando a lei ou a etapa escolar exigir, o uso de IA generativa depende de autorização institucional e/ou do responsável — o sistema bloqueia o acesso quando essa autorização não existe (ver Política de Privacidade).</p>
      </Section>
      <Section title="3. IA generativa: limites honestos">
        <p>O tutor é socrático: ele orienta, dá pistas e verifica aprendizagem — não faz a lição pelo aluno e não substitui o professor. Respostas de IA podem conter erros; decisões pedagógicas relevantes são sempre humanas. O acesso à IA generativa é limitado por etapa escolar: anos iniciais bloqueados; ensino fundamental II apenas com vínculo institucional, política mediada da escola e aprovação humana individual.</p>
      </Section>
      <Section title="4. Uso aceitável">
        <p>Não é permitido tentar burlar limites de uso ou salvaguardas, acessar dados de outras pessoas, enviar conteúdo ilícito ou que exponha terceiros, ou usar a plataforma para prejudicar alunos, professores ou a escola. Podemos suspender contas que violem estes termos, com registro do motivo.</p>
      </Section>
      <Section title="5. Disponibilidade e mudanças">
        <p>O MindSteps está em estágio de piloto: funcionalidades podem mudar, e fazemos manutenção com aviso sempre que possível. Não prometemos disponibilidade ininterrupta. Mudanças relevantes nestes termos serão publicadas nesta página com nova data.</p>
      </Section>
      <Section title="6. Propriedade e conteúdo">
        <p>O conteúdo que o aluno produz é dele (e, quando aplicável, da escola conforme o contrato do piloto). A marca, o software e os materiais do MindSteps pertencem à Alternative Ventures Ltda.</p>
      </Section>
    </Shell>
  )
}

export function PrivacyPage() {
  return (
    <Shell title="Política de Privacidade" intro="Como tratamos dados pessoais no MindSteps, com atenção especial a crianças e adolescentes (LGPD, art. 14).">
      <Section title="1. Quais dados tratamos">
        <p><strong>Conta:</strong> nome, e-mail, senha (armazenada com hash, nunca em texto puro), faixa etária/etapa escolar informada. <strong>Aprendizagem:</strong> interações com o tutor, tentativas, verificações sem assistência, progresso e sinais de autonomia. <strong>Escola:</strong> instituição, turmas, vínculos de alunos/professores/responsáveis, convites e aprovações de IA. <strong>Técnicos:</strong> registros de acesso e segurança necessários à operação.</p>
      </Section>
      <Section title="2. Para quê (finalidades e bases legais)">
        <p>Prestar o serviço de aprendizagem e a operação escolar (execução de contrato); proteger alunos e a plataforma, incluindo as salvaguardas de IA por etapa (obrigação legal e melhor interesse da criança/adolescente); e melhorar o produto com dados agregados. Não vendemos dados pessoais e não usamos dados de alunos para publicidade.</p>
      </Section>
      <Section title="3. Crianças e adolescentes">
        <p>No aplicativo Android, recebemos da loja de aplicativos (Google Play, Play Age Signals) apenas a <strong>faixa etária</strong> do usuário (menos de 13, 13–15, 16–17 ou 18+), nunca a data de nascimento. Usamos essa faixa somente para oferecer experiência adequada à idade e aplicar as proteções do ECA Digital e da LGPD — nunca para publicidade, marketing ou perfilamento. Na web, a faixa é declarada no cadastro.</p>
        <p>O tratamento de dados de crianças observa o consentimento específico e em destaque de um dos pais ou responsável legal, quando exigido (LGPD, art. 14). Para aluno menor de 13 anos sem vínculo escolar, exigimos nome e e-mail de um responsável e o aceite confirmado por link enviado a esse e-mail (registramos quem aceitou, quando e a versão do texto); até a confirmação, atividades com IA generativa ficam bloqueadas. Na prática do piloto: anos iniciais não acessam IA generativa; no ensino fundamental II, o acesso exige vínculo com a escola, política mediada e aprovação humana individual, com registro de auditoria das negativas e aprovações. O compartilhamento de métricas de aprendizagem com a instituição só ocorre quando autorizado nas preferências de direitos do estudante/responsável.</p>
      </Section>
      <Section title="4. IA generativa e fornecedores">
        <p>Para gerar respostas do tutor, trechos da interação podem ser processados por provedor de IA contratado. Hospedagem e banco de dados ficam com fornecedores de infraestrutura (ex.: Render, Netlify e Supabase). Exigimos desses fornecedores tratamento apenas conforme nossas instruções e medidas de segurança compatíveis. Conversas não são usadas para treinar modelos públicos por nossa iniciativa.</p>
      </Section>
      <Section title="5. Segurança e retenção">
        <p>Usamos autenticação com token, controle de acesso por papel e vínculo, limites de uso e registro de auditoria nas operações escolares. Mantemos os dados enquanto a conta ou o piloto estiver ativo e pelo prazo necessário a obrigações legais; depois, excluímos ou anonimizamos. Nenhum sistema é inviolável — incidentes relevantes serão comunicados conforme a LGPD.</p>
      </Section>
      <Section title="6. Seus direitos (LGPD, art. 18)">
        <p>Você pode pedir confirmação de tratamento, acesso, correção, anonimização, portabilidade, eliminação e informações sobre compartilhamento, além de revogar consentimentos. Responsáveis podem exercer esses direitos em nome do aluno. Veja como pedir em <Link className="font-black text-primary-700 underline" to="/direitos-dados">Direitos &amp; Dados</Link>. Respondemos em prazo razoável e registramos o atendimento.</p>
      </Section>
    </Shell>
  )
}

export function DataRightsPublicPage() {
  return (
    <Shell title="Direitos & Dados" intro="Como exercer seus direitos sobre dados pessoais no MindSteps — sem precisar de login para começar.">
      <Section title="O que você pode pedir">
        <p>Acesso aos dados, correção, eliminação da conta e dos dados de aprendizagem, portabilidade, revogação de consentimento e informações sobre com quem os dados foram compartilhados (LGPD, art. 18). Se você é responsável por um aluno, pode fazer o pedido em nome dele.</p>
      </Section>
      <Section title="Como pedir">
        <p>
          Chame no{' '}
          <a className="font-black text-primary-700 underline" href={whatsappUrl('Olá! Quero exercer um direito sobre meus dados no MindSteps (LGPD).')} target="_blank" rel="noreferrer">
            WhatsApp do MindSteps
          </a>{' '}
          informando o e-mail da conta e o que você quer. Para proteger o aluno, podemos pedir uma confirmação de identidade proporcional ao pedido. Alunos vinculados a uma escola também podem falar com a coordenação, que encaminha o pedido.
        </p>
      </Section>
      <Section title="Preferências dentro do produto">
        <p>Quem tem conta também controla preferências de compartilhamento institucional dentro do MindSteps (área do aluno/responsável). Sem autorização de compartilhamento, a escola não vê as métricas individuais de aprendizagem.</p>
      </Section>
      <Section title="Documentos relacionados">
        <p>
          <Link className="font-black text-primary-700 underline" to="/privacidade">Política de Privacidade</Link> ·{' '}
          <Link className="font-black text-primary-700 underline" to="/termos">Termos de Uso</Link> ·{' '}
          <Link className="font-black text-primary-700 underline" to="/seguranca">Segurança</Link>
        </p>
      </Section>
    </Shell>
  )
}
