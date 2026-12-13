// Canal comercial público do MindSteps (mesmo número usado nos demais
// produtos da Alternative Ventures). Centralizado aqui para o funil da
// escola nunca cair no cadastro de aluno.
export const COMMERCIAL_WHATSAPP = '5511947984328'

export function whatsappUrl(message: string): string {
  return `https://wa.me/${COMMERCIAL_WHATSAPP}?text=${encodeURIComponent(message)}`
}

export const SCHOOL_PILOT_MESSAGE =
  'Olá! Sou de uma escola e quero conversar sobre o piloto do MindSteps (60–90 dias, 1 turma, implantação assistida). Pode me passar as condições?'
