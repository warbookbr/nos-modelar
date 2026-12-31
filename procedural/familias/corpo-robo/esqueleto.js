/* esqueleto.js — os dois esqueletos que saem da ficha: o de controle, com 14 ossos de até três eixos, que o módulo de movimento resolve, e o de motores, com 24 ossos de um eixo cada,
   que é o que o robô tem. Os eixos de um osso de controle se cruzam num ponto, e os motores dele ficam nesse mesmo ponto. Metro, Y para cima, +Z à frente, +X do lado esquerdo. */
import { FORMATO_ESQUELETO, validarEsqueleto } from '../../../modulos/movimento/src/validar.js';
import { alturaDoQuadril, lerFicha } from './ficha.js';

const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
/* a parte do pé que fica atrás do eixo do tornozelo (suposição; a ficha só dá comprimento e largura) */
export const CALCANHAR = 0.35;

/* Os motores de cada osso de controle com mais de um eixo, do pai para o filho; o último guarda o nome do osso de controle, que é o das cadeias e dos apoios. */
export const MOTORES_POR_OSSO = Object.freeze({
  coxa: [['quadril-inclinar', 'inclinar'], ['quadril-abrir', 'abrir'], ['coxa', 'girar']],
  pe: [['tornozelo', 'inclinar'], ['pe', 'lado']],
  braco: [['ombro-inclinar', 'inclinar'], ['ombro-abrir', 'abrir'], ['braco', 'girar']],
});

/** `{ junta, lado }` de um nome de osso como "canela.E"; `lado` é 'E', 'D' ou ''. */
export const juntaDe = (nome) => { const [junta, lado = ''] = nome.split('.'); return { junta, lado }; };

/** As posições do repouso, em milímetro: alturas e afastamentos de onde saem o esqueleto e os blocos. */
export function posicoesDaFicha(f) {
  const quadril = alturaDoQuadril(f);
  return {
    quadril, joelho: f.alturaDoTornozelo + f.canela, tornozelo: f.alturaDoTornozelo, cintura: quadril + f.cinturaAcimaDoQuadril,
    ombro: f.alturaDoOmbro, cotovelo: f.alturaDoOmbro - f.bracoAcimaDoCotovelo, punho: f.alturaDoOmbro - f.ombroAoPunho,
    ladoDoQuadril: f.distanciaEntreQuadris / 2, ladoDoOmbro: f.meiaLarguraEntreOmbros,
    calcanhar: -CALCANHAR * f.pe.comprimento, ponta: (1 - CALCANHAR) * f.pe.comprimento,
  };
}

export function esqueletoDeControle(ficha) {
  const f = lerFicha(ficha), p = posicoesDaFicha(f), m = (v) => v / 1000;
  const limites = (junta, eixos) => Object.fromEntries(eixos.map(([osso, eixo]) => [eixo, [...f.limites[osso]]]));
  const um = (junta, eixo) => limites(junta, [[junta, eixo]]);
  const lados = ['E', 'D'].flatMap((L) => {
    const s = L === 'E' ? 1 : -1, ez = s > 0 ? Z : [0, 0, -1], ey = s > 0 ? Y : [0, -1, 0];
    const lq = m(s * p.ladoDoQuadril), lo = m(s * p.ladoDoOmbro);
    return [
      { nome: `coxa.${L}`, pai: 'bacia', pivo: [lq, m(p.quadril), 0], eixos: { inclinar: X, abrir: ez, girar: ey }, limites: limites('coxa', MOTORES_POR_OSSO.coxa) },
      { nome: `canela.${L}`, pai: `coxa.${L}`, pivo: [lq, m(p.joelho), 0], eixos: { dobrar: X }, limites: um('canela', 'dobrar') },
      { nome: `pe.${L}`, pai: `canela.${L}`, pivo: [lq, m(p.tornozelo), 0], eixos: { inclinar: X, lado: ez }, limites: limites('pe', MOTORES_POR_OSSO.pe) },
      { nome: `braco.${L}`, pai: 'tronco', pivo: [lo, m(p.ombro), 0], eixos: { inclinar: X, abrir: ez, girar: ey }, limites: limites('braco', MOTORES_POR_OSSO.braco) },
      { nome: `antebraco.${L}`, pai: `braco.${L}`, pivo: [lo, m(p.cotovelo), 0], eixos: { dobrar: X }, limites: um('antebraco', 'dobrar') },
      { nome: `mao.${L}`, pai: `antebraco.${L}`, pivo: [lo, m(p.punho), 0], eixos: { girar: ey }, limites: um('mao', 'girar') },
    ];
  });
  const porLado = (fn) => Object.fromEntries(['E', 'D'].flatMap((L) => fn(L, m((L === 'E' ? 1 : -1) * p.ladoDoQuadril))));
  return validarEsqueleto({
    formato: FORMATO_ESQUELETO, id: 'robo-controle',
    ossos: [
      { nome: 'bacia', pai: null, pivo: [0, m(p.quadril), 0], eixos: { flexao: X, lado: [0, 0, -1], torcao: Y } },
      { nome: 'tronco', pai: 'bacia', pivo: [0, m(p.cintura), 0], eixos: { girar: Y }, limites: um('tronco', 'girar') },
      ...lados,
    ],
    cadeias: porLado((L) => [
      [`perna.${L}`, { ossos: [`coxa.${L}`, `canela.${L}`, `pe.${L}`], dobra: Z }],
      [`membro.${L}`, { ossos: [`braco.${L}`, `antebraco.${L}`, `mao.${L}`], dobra: [0, 0, -1] }],
    ]),
    apoios: porLado((L, x) => [[`pe.${L}`, { cadeia: `perna.${L}`, pontos: { calcanhar: [x, 0, m(p.calcanhar)], ponta: [x, 0, m(p.ponta)] } }]]),
  });
}

/** O esqueleto de 24 ossos: cada osso de controle com mais de um eixo vira uma fila de motores no mesmo ponto. */
export function esqueletoDeMotores(ficha, controle = esqueletoDeControle(ficha)) {
  const ossos = controle.ossos.flatMap((o) => {
    const { junta, lado } = juntaDe(o.nome), fila = MOTORES_POR_OSSO[junta];
    if (!fila) return [o];
    let pai = o.pai;
    return fila.map(([nome, eixo]) => {
      const osso = { nome: `${nome}.${lado}`, pai, pivo: o.pivo, eixos: { [eixo]: o.eixos[eixo] }, limites: { [eixo]: o.limites[eixo] } };
      pai = osso.nome;
      return osso;
    });
  });
  /* a cadeia de um osso só leva os pontos de apoio: a perna se resolve no esqueleto de controle */
  return validarEsqueleto({
    formato: FORMATO_ESQUELETO, id: 'robo-motores', ossos,
    cadeias: { 'perna.E': { ossos: ['pe.E'] }, 'perna.D': { ossos: ['pe.D'] } }, apoios: controle.apoios,
  });
}
