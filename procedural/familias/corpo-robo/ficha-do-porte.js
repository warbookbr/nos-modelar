/* ficha-do-porte.js — uma ficha inteira a partir de poucas escolhas: a altura, a robustez e, se for preciso, o quanto os ombros, os quadris, as pernas e os braços fogem do comum daquele porte.
 * As outras medidas saem daqui em proporção, já coerentes entre si, e a ficha pode ser ajustada à mão depois. Com as escolhas comuns ela é a do modelo em que as peças foram desenhadas. */
import { ErroDeFicha, FORMATO_FICHA, lerFicha } from './ficha.js';
import { MODELO, porteDaFicha } from './realista-porte.js';

/** O que se escolhe: o valor comum, a faixa e o que cada uma muda. A robustez é a grossura dos motores e do corpo para a altura; as quatro últimas multiplicam o comum do porte. */
export const ESCOLHAS = Object.freeze({
  altura: { comum: 1300, faixa: [1150, 1850], muda: 'a altura do robô, em milímetro' },
  robustez: { comum: 1, faixa: [0.95, 1.2], muda: 'a grossura do corpo para a altura' },
  ombros: { comum: 1, faixa: [0.94, 1.06], muda: 'a distância entre os ombros' },
  quadris: { comum: 1, faixa: [0.94, 1.12], muda: 'a distância entre as pernas' },
  pernas: { comum: 1, faixa: [0.98, 1.02], muda: 'o comprimento das pernas; o tronco fica com o resto' },
  bracos: { comum: 1, faixa: [0.97, 1.05], muda: 'o comprimento dos braços' },
});
const CORES = { carcaca: '#c4c7cb', motor: '#1f2125', sola: '#141517' };
const LIMITES = {
  tronco: [-150, 150], 'quadril-inclinar': [-120, 60], 'quadril-abrir': [-20, 90], coxa: [-60, 60], canela: [0, 135], tornozelo: [-45, 25], pe: [-20, 20],
  'ombro-inclinar': [-170, 170], 'ombro-abrir': [-10, 150], braco: [-105, 105], antebraco: [-135, 0], mao: [-105, 105],
};
/* de que escolhas sai cada medida que a ficha pode recusar */
const QUEM_MANDA = { larguraTotal: '--ombros e --robustez', meiaLarguraEntreOmbros: '--ombros e --robustez', distanciaEntreQuadris: '--quadris e --robustez', 'coxa + canela': '--pernas e --robustez', ombroAoPunho: '--bracos', espessuraDoTronco: '--robustez' };
const entre = (v, min, max) => Math.min(max, Math.max(min, v)), r1 = (v) => Math.round(v * 10) / 10;

/** A ficha do robô com estas escolhas; a que falta vale o comum. Recusa com a escolha, o número e o que é aceito. */
export function fichaDoPorte({ nome, ...pedidas }) {
  const e = Object.fromEntries(Object.entries(ESCOLHAS).map(([k, { comum }]) => [k, comum]));
  for (const [k, v] of Object.entries(pedidas)) {
    if (!Object.hasOwn(ESCOLHAS, k)) throw new ErroDeFicha(`escolha desconhecida "${k}"; aceitas: ${Object.keys(ESCOLHAS).join(', ')}`);
    const { faixa: [min, max], muda } = ESCOLHAS[k];
    if (!(v >= min && v <= max)) throw new ErroDeFicha(`"${k}" (${muda}) é ${v}; aceito de ${min} a ${max}`);
    e[k] = v;
  }
  const M = MODELO, H = e.altura / M.altura, grosso = H * e.robustez, parte = (quanto) => H * (1 + quanto * (e.robustez - 1)), mm = Math.round;
  const motor = (q, s) => ({ diametro: r1(q.diametro * s), espessura: r1(q.espessura * s) });
  /* o corpo esguio não estreita os ombros: o braço perderia o lugar ao lado da coxa */
  const meiaLarguraEntreOmbros = mm(M.meiaLarguraEntreOmbros * Math.max(H, parte(0.7)) * e.ombros), ombroAoPunho = mm(M.ombroAoPunho * H * e.bracos), perna = mm(M.coxa * parte(-0.25) * e.pernas);
  const ficha = {
    formato: FORMATO_FICHA, nome, altura: e.altura, coxa: perna, canela: perna, ombroAoPunho, alturaDoTornozelo: mm(M.alturaDoTornozelo * parte(0.8)), cinturaAcimaDoQuadril: mm(M.cinturaAcimaDoQuadril * parte(0.8)),
    alturaDoOmbro: mm(M.alturaDoOmbro * H), distanciaEntreQuadris: 2 * mm((M.distanciaEntreQuadris / 2) * parte(0.55) * e.quadris), meiaLarguraEntreOmbros, bracoAcimaDoCotovelo: mm((M.bracoAcimaDoCotovelo / M.ombroAoPunho) * ombroAoPunho),
    palmaAoEixo: r1(M.palmaAoEixo * H), larguraTotal: 2 * mm(meiaLarguraEntreOmbros + (M.larguraTotal / 2 - M.meiaLarguraEntreOmbros) * grosso), espessuraDoTronco: mm(M.espessuraDoTronco * grosso),
    pe: { comprimento: mm(M.pe.comprimento * parte(0.5)), largura: mm(M.pe.largura * grosso) },
    motorGrande: motor(M.motorGrande, grosso), motorMedio: motor(M.motorMedio, grosso), motorPequeno: motor(M.motorPequeno, H),
    folgaDeGiro: r1(entre(M.folgaDeGiro * H, 3, 6)), folgaParada: r1(entre(M.folgaParada * H, 2, 4)), espessuraDaCarcaca: r1(entre(M.espessuraDaCarcaca * grosso, 2, 14)),
    cores: CORES, limites: LIMITES,
  };
  try { porteDaFicha(lerFicha(ficha)); } catch (x) {
    const quais = Object.entries(QUEM_MANDA).find(([campo]) => x.message.includes(`"${campo}"`))?.[1];
    throw x instanceof ErroDeFicha && quais ? new ErroDeFicha(`${x.message.replace(/^ficha do robô: /, '')}. Quem manda nessa medida: ${quais}`) : x;
  }
  return ficha;
}
