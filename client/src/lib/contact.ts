// Canal comercial público do MindSteps (WhatsApp do Henrique, mesmo número
// usado nos demais produtos da Alternative Ventures). Centralizado aqui para
// o funil da escola nunca cair no cadastro de aluno.
export const COMMERCIAL_WHATSAPP = '5511947984328'
export const COMMERCIAL_EMAIL = 'henriqueguilherme@alternativeventures.com.br'

export function whatsappUrl(message: string): string {
  return `https://wa.me/${COMMERCIAL_WHATSAPP}?text=${encodeURIComponent(message)}`
}

export function mailtoUrl(subject: string, body: string): string {
  return `mailto:${COMMERCIAL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export const SCHOOL_PILOT_MESSAGE =
  'Olá! Sou de uma escola e quero conversar sobre o MindSteps. Testei (ou quero testar) os 3 dias gratuitos e quero saber as condições para continuar.'

export const SCHOOL_CONTINUE_MESSAGE =
  'Olá! Minha escola testou o MindSteps por 3 dias e quero continuar. Pode me passar as condições?'

export const SCHOOL_CONTINUE_SUBJECT = 'MindSteps — quero continuar após o teste de 3 dias'
export const SCHOOL_CONTINUE_BODY =
  'Olá! Minha escola testou o MindSteps por 3 dias e quero continuar.\n\nEscola:\nCidade/UF:\nAlunos (aprox.):\n'
