/* poses-do-exame.js — as posturas em que o corpo se mostra a quem julga, com os ângulos de uma pessoa, dentro dos limites de junta (`procedural/movimentos/anatomia.js`).
   Não são as de `poses-extremas.js`, que forçam a deformação e servem à medida. Tronco e pernas em graus nos eixos do osso; braço pela direção em que aponta no tórax, ou
   pelo lugar do punho no corpo (cotovelo resolvido pela cadeia); clavícula sempre declarada, porque o osso 'ombro' faz as vezes dela e da escápula. A perna apoiada se
   escreve pela inclinação da coxa e da canela no mundo, e o pé fica chato no chão. Osso auxiliar sai da regra do esqueleto. `rumo` é a vista da folha, em graus: 0 é de
   frente, 90 o lado esquerdo do corpo. */
import { posturaComMusculos } from './musculos.js';
import { cinematicaDireta, giroDosEixos, resolverCadeia } from '../../../modulos/movimento/src/cinematica.js';
import { compor, girar, giroEntreReferenciais, inverso, menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { giroDoAuxiliar } from '../../nucleo/animacao.js';

const K = Math.SQRT1_2, LADO = { E: 1, D: -1 }, espelho = (p, s) => [p[0] * s, p[1], p[2]];
/* a altura da cabeça do esqueleto em que os lugares do punho foram escritos, em metros */
const ALTURA_DA_CABECA = 1.6;
/* Uma pose: { tronco: { osso: graus }, bracos: { E, D } ou um só, pernas: { E, D } ou uma só }.
 * braço: { ombro: { avanco, elevacao }, para: direção no tórax, biceps: para onde a dobra do cotovelo olha, cotovelo: graus }
 *    ou  { ombro, punho: lugar no espaço do osso `em`, em metros, cotoveloPara: lado do cotovelo, palma, dedos }   (tudo escrito para o lado esquerdo, espelhado no direito)
 * perna: { coxa: graus à frente da vertical, canela: graus atrás da vertical, abre, vira, pe } */
export const POSES_DO_EXAME = {
  'em-pe': { rumo: 0, bracos: { ombro: {}, para: [0.17, -1, 0.01], biceps: [0.15, 0, 1], cotovelo: 14 } },
  'braco-a-frente-90': { rumo: 40, bracos: { ombro: { avanco: 14, elevacao: 8 }, para: [0.1, 0, 1], biceps: [-0.35, 0.9, 0], cotovelo: 6 } },
  'braco-ao-lado-90': { rumo: 0, bracos: { ombro: { elevacao: 14, avanco: -2 }, para: [1, 0, 0.2], biceps: [-0.2, 0.35, 1], cotovelo: 6 } },
  'braco-erguido-150': { rumo: 0, bracos: { ombro: { elevacao: 30, avanco: -2 }, para: [0.47, 0.866, 0.17], biceps: [-0.35, 0, 1], cotovelo: 8 } },
  'mao-na-cintura': { rumo: 25, bracos: { ombro: { elevacao: 6, avanco: 2 }, em: 'quadril', punho: [0.214, 1.085, -0.02], cotoveloPara: [1, 0.1, -0.35], dedos: [-0.2, -0.5, 0.85], palma: [-1, 0, -0.2] } },
  'agachado': { rumo: 90, tronco: { quadril: { flexao: 32 }, lombar: { flexao: 14 }, torax: { flexao: 6 }, pescoco: { flexao: -22 }, cabeca: { flexao: -18 } }, bracos: { ombro: { avanco: 14, elevacao: 6 }, para: [0.04, 0.62, 1], biceps: [-0.35, 0.9, 0], cotovelo: 10 }, pernas: { coxa: 92, canela: 33, abre: 16, vira: 14 } },
  'sentado': { rumo: 90, tronco: { quadril: { flexao: -8 }, lombar: { flexao: 10 }, torax: { flexao: 6 }, pescoco: { flexao: -4 } }, bracos: { ombro: { avanco: 6 }, em: 'mundo', punho: [0.13, 1.015, 0.255], cotoveloPara: [0.6, -0.2, -1], dedos: [-0.1, -0.2, 1], palma: [-0.1, -1, -0.15] }, pernas: { coxa: 88, canela: 2, abre: 7, vira: 4 } },
  /* um joelho no chão, com o peito do pé de trás apoiado */
  'ajoelhado': { rumo: 50, tronco: { quadril: { flexao: 4 }, lombar: { flexao: 4 }, torax: { flexao: 3 } }, bracos: { ombro: {}, para: [0.2, -1, 0.02], biceps: [0.15, 0, 1], cotovelo: 16 }, pernas: { E: { coxa: 94, canela: 0, abre: 5, vira: 3 }, D: { coxa: -4, canela: 94, abre: 3, pe: 62 } } },
  'joelho-90': { rumo: 90, bracos: { ombro: {}, para: [0.36, -1, -0.16], biceps: [0.15, 0, 1], cotovelo: 16 }, pernas: { E: { coxa: 25, canela: 65, pe: 18 }, D: { coxa: 0, canela: 0 } } },
  'joelho-130': { rumo: 90, bracos: { ombro: {}, para: [0.36, -1, -0.16], biceps: [0.15, 0, 1], cotovelo: 16 }, pernas: { E: { coxa: 45, canela: 85, pe: 22 }, D: { coxa: 0, canela: 0 } } },
  'cotovelo-90': { rumo: 90, bracos: { ombro: {}, para: [0.17, -1, 0.06], biceps: [0.1, 0, 1], cotovelo: 90 } },
  'cotovelo-130': { rumo: 90, bracos: { ombro: { avanco: 2 }, para: [0.2, -1, 0.2], biceps: [0.02, 0, 1], cotovelo: 130 } },
  /* o quadril primeiro, 58 graus, e a coluna 38; a perna inclina para trás para o peso ficar sobre o pé */
  'curvado': { rumo: 90, tronco: { quadril: { flexao: 58 }, lombar: { flexao: 24 }, torax: { flexao: 14 }, pescoco: { flexao: 6 } }, bracos: { ombro: { avanco: 12 }, para: [0.12, -0.12, 1], biceps: [-0.3, 1, 0], cotovelo: 10 }, pernas: { coxa: 13, canela: -11, abre: 4 } },
  /* 42 graus entre a bacia e o peito, quase todos no peito; a cabeça segue */
  'tronco-torcido': { rumo: 0, tronco: { lombar: { torcao: 9 }, torax: { torcao: 33 }, pescoco: { torcao: 16 }, cabeca: { torcao: 10 } }, bracos: { ombro: {}, para: [0.24, -1, 0.05], biceps: [0.15, 0, 1], cotovelo: 22 } },
  'cabeca-virada': { rumo: 0, tronco: { pescoco: { torcao: 34 }, cabeca: { torcao: 36 } }, bracos: { ombro: {}, para: [0.17, -1, 0.01], biceps: [0.15, 0, 1], cotovelo: 14 } },
};

const porLado = (x, l) => (x && (x.E || x.D) ? x[l] : x);
const OSSOS_DAS_POSES = ['quadril', 'lombar', 'torax', 'pescoco', 'cabeca', ...['ombro', 'braco', 'antebraco', 'mao', 'coxa', 'canela', 'pe'].flatMap((n) => [`${n}.E`, `${n}.D`])];
/** Recusa o esqueleto que não tem os ossos que as posturas pedem. */
export function exigirOssos(esqueleto) {
  const tem = new Set(esqueleto.ossos.map((o) => o.nome)), falta = OSSOS_DAS_POSES.filter((n) => !tem.has(n)); if (falta.length) throw new Error(`pose: o esqueleto não tem ${falta.join(', ')}, que as posturas do exame pedem`);
}
/** A postura de uma pose de `POSES_DO_EXAME` neste esqueleto. Com o braço curto para o lugar pedido, o punho vai ao ponto mais próximo e `falta` diz o lado e os milímetros. */
export function posturaDaPose(prep, pose) {
  exigirOssos(prep.esqueleto); const falta = [];
  const g = {}, q = (n) => giroDosEixos(prep.esqueleto.ossos[prep.indice.get(n)], g[n] ?? {}), giros = prep.nomes.map(() => [0, 0, 0, 1]), por = (n, v) => { giros[prep.indice.get(n)] = v; }, translacoes = prep.nomes.map(() => [0, 0, 0]);
  const escala = prep.esqueleto.ossos[prep.indice.get('cabeca')].pivo[1] / ALTURA_DA_CABECA;
  Object.assign(g, pose.tronco ?? {}); for (const n of Object.keys(g)) por(n, q(n));
  const bacia = g.quadril?.flexao ?? 0;
  for (const l of ['E', 'D']) {
    const p = porLado(pose.pernas, l) ?? { coxa: 0, canela: 0 };
    /* flexão do osso é girar para trás quando positiva: a coxa à frente é negativa, e o pé desfaz a soma toda e fica chato */
    g[`coxa.${l}`] = { flexao: -p.coxa - bacia, abertura: p.abre ?? 2, torcao: p.vira ?? 0 }; g[`canela.${l}`] = { flexao: p.coxa + p.canela };
    g[`pe.${l}`] = p.pe !== undefined ? { flexao: p.pe } : { flexao: -p.canela, lado: -(p.abre ?? 2) };
    for (const n of ['coxa', 'canela', 'pe']) por(`${n}.${l}`, q(`${n}.${l}`));
    /* o pé apoiado fica chato e aponta para onde a perna vira */
    if (p.pe === undefined) { const o = cinematicaDireta(prep, { giros, translacoes }).orientacoes[prep.indice.get(`canela.${l}`)], v = ((p.vira ?? 0) + 6) * (Math.PI / 180) * LADO[l]; por(`pe.${l}`, compor(inverso(o), [0, Math.sin(v / 2), 0, Math.cos(v / 2)])); }
  }
  for (const l of ['E', 'D']) {
    const s = LADO[l], b = porLado(pose.bracos, l), n = (x) => `${x}.${l}`, i = (x) => prep.indice.get(n(x));
    g[n('ombro')] = b.ombro; por(n('ombro'), q(n('ombro')));
    const c = () => cinematicaDireta(prep, { giros, translacoes }), antes = c(), om = antes.orientacoes[i('ombro')], tx = antes.orientacoes[prep.indice.get('torax')], maoRef = [[s * K, -K, 0], [-s * K, -K, 0]];
    if (b.punho) {
      const em = b.em === 'mundo' ? null : prep.indice.get(b.em), punho = espelho(b.punho, s).map((x) => x * escala), alvo = em === null ? punho : antes.posicoes[em].map((x, e) => x + girar(antes.orientacoes[em], menos(punho, prep.esqueleto.ossos[em].pivo))[e]);
      const r = resolverCadeia(prep.cadeias[`braco-inteiro.${l}`], menos(alvo, antes.posicoes[i('braco')]), espelho(b.cotoveloPara, s)); if (r.falta > 1e-3) falta.push({ lado: l, mm: r.falta * 1000 });
      por(n('braco'), compor(inverso(om), r.primeiro)); por(n('antebraco'), r.meio[0]);
      const meio = c().orientacoes[i('antebraco')], ref = em === null ? [0, 0, 0, 1] : antes.orientacoes[em]; por(n('mao'), compor(inverso(meio), giroEntreReferenciais(...maoRef, girar(ref, espelho(unitario(b.dedos), s)), girar(ref, espelho(b.palma, s)))));
    } else {
      const alvo = compor(tx, giroEntreReferenciais([s * K, -K, 0], [0, 0, 1], espelho(unitario(b.para), s), espelho(b.biceps, s)));
      por(n('braco'), compor(inverso(om), alvo)); g[n('antebraco')] = { flexao: b.cotovelo }; por(n('antebraco'), q(n('antebraco')));
    }
  }
  prep.esqueleto.ossos.forEach((o, k) => { if (!o.auxiliar) return; const de = giros[prep.indice.get(o.auxiliar.de)]; giros[k] = giroDoAuxiliar(o.auxiliar, de[3] < 0 ? de.map((x) => -x) : de); });
  return posturaComMusculos(prep, { giros, translacoes, ...(falta.length ? { falta } : {}) });
}
