// TEMAS (edições especiais)
// Cada tema tem uma "janela" de datas em que fica liberado (cadeado aberto).
// Só aparecem na tela Início o tema da época e o que está chegando (veja "visivel").
// Para criar um tema novo: adicione um item em TEMAS e um bloco "body.tema-ID"
// em src/styles/temas.css.

const dia = (a, m, d) => new Date(a, m - 1, d, 0, 0, 0)
const fim = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59)
const somaDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const DIA_MS = 24 * 60 * 60 * 1000

// Calcula a data da Páscoa de um ano (a Páscoa muda de data todo ano)
export function pascoa(ano) {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dd = ((h + l - 7 * m + 114) % 31) + 1
  return dia(ano, mes, dd)
}

// n-ésimo domingo de um mês (Dia das Mães = 2º domingo de maio, Dia dos Pais = 2º de agosto)
function domingo(ano, mes, n) {
  const primeiro = new Date(ano, mes - 1, 1)
  return new Date(ano, mes - 1, 1 + ((7 - primeiro.getDay()) % 7) + (n - 1) * 7)
}

export const TEMA_NEUTRO = {
  id: 'neutro',
  nome: 'Normal',
  emoji: '🏡',
  cor: '#10251d',
  titulo: 'Nossa História',
  frase: 'O melhor presente é estarmos juntos.',
  texto:
    'Que a gente nunca perca o costume de criar memórias, dar risada e celebrar os pequenos momentos.',
  rotulo: () => 'Em família',
}

// Ordem = ordem em que aparecem no ano
export const TEMAS = [
  {
    id: 'carnaval',
    nome: 'Carnaval',
    emoji: '🎭',
    cor: '#2a0f3d',
    titulo: 'Feliz Carnaval',
    frase: 'Que a alegria tome conta da família.',
    texto:
      'Que a folia, a música e as risadas deixem esses dias ainda mais coloridos e cheios de gente querida.',
    rotulo: (hoje) => `Carnaval em família · ${hoje.getFullYear()}`,
    // da sexta antes do Carnaval até a Quarta-feira de Cinzas
    janela: (a) => {
      const p = pascoa(a)
      return { inicio: somaDias(p, -51), fim: fim(somaDias(p, -46)) }
    },
  },
  {
    id: 'pascoa',
    nome: 'Páscoa',
    emoji: '🐰',
    cor: '#1d4d44',
    titulo: 'Feliz Páscoa',
    frase: 'Que a Páscoa renove a esperança.',
    texto:
      'Que a mesa farta, o chocolate repartido e a família reunida tornem esse dia ainda mais doce.',
    rotulo: (hoje) => `Páscoa em família · ${hoje.getFullYear()}`,
    // 2 semanas antes da Páscoa até o dia seguinte
    janela: (a) => {
      const p = pascoa(a)
      return { inicio: somaDias(p, -14), fim: fim(somaDias(p, 1)) }
    },
  },
  {
    id: 'maes',
    nome: 'Dia das Mães',
    emoji: '💐',
    cor: '#3b1626',
    titulo: 'Feliz Dia das Mães',
    frase: 'Mãe é o abraço onde a família se encontra.',
    texto:
      'Um dia para agradecer a todas as mães e avós que cuidam da nossa família com tanto carinho.',
    rotulo: (hoje) => `Dia das Mães · ${hoje.getFullYear()}`,
    // a semana antes do 2º domingo de maio, até o próprio dia
    janela: (a) => {
      const d = domingo(a, 5, 2)
      return { inicio: somaDias(d, -7), fim: fim(d) }
    },
  },
  {
    id: 'junina',
    nome: 'Festa Junina',
    emoji: '🌽',
    cor: '#3a1d12',
    titulo: 'Arraiá da Família',
    frase: 'Bora dançar quadrilha com a família toda!',
    texto:
      'Que não faltem canjica, pé de moleque, fogueira e muita gente querida por perto.',
    rotulo: (hoje) => `Festa Junina · ${hoje.getFullYear()}`,
    // 10 de junho a 5 de julho
    janela: (a) => ({ inicio: dia(a, 6, 10), fim: fim(dia(a, 7, 5)) }),
  },
  {
    id: 'pais',
    nome: 'Dia dos Pais',
    emoji: '👔',
    cor: '#16283a',
    titulo: 'Feliz Dia dos Pais',
    frase: 'Pai, avô, tio: heróis do dia a dia.',
    texto:
      'Um dia para agradecer a todos os pais e avós pela presença, pelos conselhos e pelas histórias.',
    rotulo: (hoje) => `Dia dos Pais · ${hoje.getFullYear()}`,
    // a semana antes do 2º domingo de agosto, até o próprio dia
    janela: (a) => {
      const d = domingo(a, 8, 2)
      return { inicio: somaDias(d, -7), fim: fim(d) }
    },
  },
  {
    id: 'criancas',
    nome: 'Dia das Crianças',
    emoji: '🎈',
    cor: '#12406b',
    titulo: 'Feliz Dia das Crianças',
    frase: 'Toda criança merece um dia de brincadeira.',
    texto:
      'Que os pequenos da família tenham muita risada, e que os grandes lembrem como é bom brincar.',
    rotulo: (hoje) => `Dia das Crianças · ${hoje.getFullYear()}`,
    // 5 a 12 de outubro
    janela: (a) => ({ inicio: dia(a, 10, 5), fim: fim(dia(a, 10, 12)) }),
  },
  {
    id: 'natal',
    nome: 'Natal',
    emoji: '🎄',
    cor: '#10251d',
    titulo: 'Nosso Natal',
    frase: 'O melhor presente é estarmos juntos.',
    texto:
      'Que a gente nunca perca o costume de criar memórias, dar risada e celebrar os pequenos momentos.',
    rotulo: (hoje) => `Natal em família · ${hoje.getFullYear()}`,
    // 1 a 25 de dezembro
    janela: (a) => ({ inicio: dia(a, 12, 1), fim: fim(dia(a, 12, 25)) }),
  },
  {
    id: 'anonovo',
    nome: 'Ano Novo',
    emoji: '🎆',
    cor: '#232b37',
    titulo: 'Feliz Ano Novo',
    frase: 'Que venha um ano cheio de encontros.',
    texto:
      'Que o próximo capítulo da nossa história tenha mais abraços, mais risadas e mais motivos para brindar juntos.',
    rotulo: (hoje) =>
      `Ano Novo · ${hoje.getMonth() === 11 ? hoje.getFullYear() + 1 : hoje.getFullYear()}`,
    // 26 de dezembro a 6 de janeiro
    janela: (a) => ({ inicio: dia(a, 12, 26), fim: fim(dia(a + 1, 1, 6)) }),
  },
]

export function temaPorId(id) {
  return TEMAS.find((t) => t.id === id) || TEMA_NEUTRO
}

// O tema está com o cadeado aberto hoje?
export function estaLiberado(tema, hoje = new Date()) {
  if (tema.id === 'neutro') return true
  const y = hoje.getFullYear()
  return [y - 1, y, y + 1].some((a) => {
    const j = tema.janela(a)
    return hoje >= j.inicio && hoje <= j.fim
  })
}

// Qual tema é o da época (se houver)?
export function temaDaEpoca(hoje = new Date()) {
  return TEMAS.find((t) => estaLiberado(t, hoje)) || null
}

// Quantos dias ANTES do início o tema já aparece no rodapé (com cadeado).
// Quer que apareça mais cedo ou mais tarde? Troque este número.
export const DIAS_ANTES = 2

// Próxima data em que o tema abre (ou null)
export function proximoInicio(tema, hoje = new Date()) {
  const y = hoje.getFullYear()
  let melhor = null
  for (const a of [y, y + 1]) {
    const { inicio } = tema.janela(a)
    if (inicio > hoje && (!melhor || inicio < melhor)) melhor = inicio
  }
  return melhor
}

// Texto para o cadeado: "Abre em 26 de dezembro"
export function textoAbertura(tema, hoje = new Date()) {
  const inicio = proximoInicio(tema, hoje)
  if (!inicio) return ''
  return `Abre em ${inicio.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}`
}

// O tema deve aparecer na lista? Só se está aberto agora ou se abre em poucos dias.
// Fora disso ele some, e a lista fica limpa.
export function visivel(tema, hoje = new Date()) {
  if (estaLiberado(tema, hoje)) return true
  const inicio = proximoInicio(tema, hoje)
  return !!inicio && inicio - hoje <= DIAS_ANTES * DIA_MS
}
