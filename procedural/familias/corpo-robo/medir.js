/* medir.js — de pé, a mão direita ergue o medidor até 1 m do chão, o cotovelo puxa o ombro, o tronco vira um pouco depois, espera 5 segundos imóvel e desce. */
import { alturaDoQuadril } from './ficha.js';
import { MAO } from './ik.js';
import { bracos, contatosDe, linha, movimentoDeLinhas, pesPlantados, postoParado } from './linha-do-tempo.js';
import { GRAU } from '../../../modulos/movimento/src/vetor.js';

export const ALTURA_DA_MEDICAO = 1000, ESPERA = 5;
/* o medidor, em milímetro, e a massa dele (suposição) */
export const MEDIDOR = { tamanho: [110, 80, 60], massa: 0.6 };
/** O medidor cresce com o robô, como a caixa do pegar e a mão que o segura. */
export const tamanhoDoMedidor = (f) => MEDIDOR.tamanho.map((v) => (v * f.altura) / 1300);
const DOBRA = -100, OMBRO_ATRAS = 20, SOBE = 1.35;

/** Quanto o centro do medidor fica abaixo do punho. */
export const medidorAbaixoDoPunho = (f) => MAO.folga(f) + MAO.comprimento(f) + tamanhoDoMedidor(f)[1] / 2;

/* o ombro (graus) que põe o centro do medidor na altura pedida, com o cotovelo em `dobra`: a altura sobe quando o ombro vai à frente */
function ombroAte(f, y, altura, dobra) {
  const a = f.bracoAcimaDoCotovelo, b = f.ombroAoPunho - a + medidorAbaixoDoPunho(f), Q = alturaDoQuadril(f), ombro = f.alturaDoOmbro - Q + Q + y * 1000;
  const em = (i) => ombro - a * Math.cos(i * GRAU) - b * Math.cos((i + dobra) * GRAU);
  let [x0, x1] = [-100, 30];
  for (let k = 0; k < 40; k += 1) { const m = (x0 + x1) / 2; if (em(m) > altura) x0 = m; else x1 = m; }
  return (x0 + x1) / 2;
}

/** `ajuste` troca `altura` (mm) ou `espera` (s), para os defeitos da medida. */
export function medir(ficha, ajuste = {}) {
  const b = postoParado(ficha), { altura, espera } = { altura: ALTURA_DA_MEDICAO, espera: ESPERA, ...ajuste };
  /* no robô alto 1 m fica baixo para o cotovelo bem dobrado, e o ombro iria para trás: o cotovelo abre até o medidor chegar com o ombro perto do corpo */
  let dobra = DOBRA;
  while (ombroAte(ficha, b.y, altura, dobra) > OMBRO_ATRAS && dobra < DOBRA + 60) dobra += 2;
  const alto = ombroAte(ficha, b.y, altura, dobra), ate = SOBE + espera, fim = ate + 1.45;
  const movimento = movimentoDeLinhas('medir', {
    duracao: Math.round(fim * 100) / 100,
    linhas: {
      inclinar: linha([[0, b.inclinar], [0.14, b.inclinar + 5], [0.45, b.inclinar + 5], [SOBE, alto], [ate + 0.1, alto], [ate + 0.2, alto - 4], [ate + 1.3, b.inclinar]]),
      dobrar: linha([[0, b.dobrar], [0.2, b.dobrar], [0.95, dobra], [ate + 0.3, dobra], [ate + 1.15, b.dobrar]]),
      abrir: linha([[0, b.abrir], [0.2, b.abrir], [0.5, 9], [ate + 0.7, 9], [ate + 1.2, b.abrir]]),
      tronco: linha([[0, 0], [0.7, 0], [SOBE, -7], [ate, -7], [ate + 0.4, 0]]),
    },
    fixos: [SOBE, ate],
    pose: ({ inclinar, dobrar, abrir, tronco }) => ({
      contatos: contatosDe(['E', 'D']), corpo: { posicao: [0, b.y, 0], giro: { flexao: 0 } }, cadeias: pesPlantados(b),
      giros: bracos([b.inclinar, b.abrir, b.dobrar], [inclinar, abrir, dobrar], tronco),
    }),
    eventos: [{ nome: 'medindo', tempo: SOBE }, { nome: 'mediu', tempo: ate }],
  });
  const punho = ficha.alturaDoOmbro - ficha.ombroAoPunho;
  return {
    movimento,
    objetos: [{ nome: 'medidor', tamanho: tamanhoDoMedidor(ficha), massa: MEDIDOR.massa, cor: 'sola', preso: { mao: 'D', repouso: [-ficha.meiaLarguraEntreOmbros, punho - medidorAbaixoDoPunho(ficha), 0] } }],
    medicao: { objeto: 'medidor', altura: ALTURA_DA_MEDICAO, segundos: ESPERA },
  };
}
