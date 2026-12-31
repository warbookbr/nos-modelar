/* realista-nivel-perto.js — o nível de computador do robô realista, visto de perto: os 24 ossos comuns, os 23 motores no lugar do arranjo com poucos lados e os volumes refeitos com poucas seções, a partir das mesmas medidas.
 * Os seis papéis do realista viram três materiais: `prata` leva a pintura e o metal usinado; `preto` leva o preto com brilho, a borracha e o vidro do visor; `luz` é a luz. */
import { cruz, menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { arranjoDoRealista } from './realista-arranjo.js';
import { arvore, voltas } from './realista-contato.js';
import { bracos } from './realista-nivel-perto-bracos.js';
import { cilindro } from './realista-nivel-perto-formas.js';
import { pernas } from './realista-nivel-perto-pernas.js';
import { tronco } from './realista-nivel-perto-tronco.js';
import { montarRobo } from './robo.js';

export const MATERIAIS_DO_NIVEL = Object.freeze(['prata', 'preto', 'luz']);
/* os lados de cada motor: mais onde a borda dele aparece na silhueta. Todos com as duas faces chapadas; a face coberta não custa vértice, porque `poupar` a resolve */
export const LADOS_DOS_MOTORES = Object.freeze({ tronco: 8, 'quadril-abrir': 8, canela: 8, antebraco: 8, 'quadril-inclinar': 4, 'ombro-inclinar': 4, 'ombro-abrir': 6, braco: 6, mao: 6, coxa: 6, resto: 5 });

/** Os 23 motores, cada um no osso pai do motor que gira; as faces ficam dentro de um suporte ou de uma tampa. */
export function motoresDoNivel(arranjo, ossos) {
  return ossos.filter((o) => o.pai !== null).map((o) => {
    const q = arranjo.motores[o.nome], n = LADOS_DOS_MOTORES[o.nome.replace(/\.[ED]$/, '')] ?? LADOS_DOS_MOTORES.resto;
    const h = q.centro[q.eixo], meia = q.espessura / 2;
    return { nome: `motor-${o.nome}`, osso: o.pai, material: 'preto', motor: { osso: o.nome, ...q }, ...cilindro(q.centro, q.eixo, q.diametro / 2, h - meia, h + meia, n) };
  });
}

/* a face coberta por outras peças do mesmo osso (a de motor, por qualquer peça) não se vê: o canto dela toma a normal que o ponto já tem, e não custa vértice no arquivo */
export function poupar(pecas) {
  const arvores = pecas.map((q) => arvore(q.faces.map((f) => f.map((i) => q.vertices[i]))));
  return pecas.map((q, n) => {
    const vizinhas = arvores.filter((_, k) => k !== n && (q.motor || pecas[k].osso === q.osso));
    const coberta = q.faces.map((f, i) => {
      const P = f.map((v) => q.vertices[v]), meio = [0, 1, 2].map((e) => (P[0][e] + P[1][e] + P[2][e]) / 3), normal = unitario(cruz(menos(P[1], P[0]), menos(P[2], P[0])));
      /* o meio e os três cantos puxados para o meio, um passo à frente da face, todos dentro da mesma vizinha */
      const pontos = [meio, ...P.map((v) => v.map((x, e) => x + (meio[e] - x) * 0.05))].map((v) => v.map((x, e) => x + normal[e] * 0.2));
      return pontos.every((v) => vizinhas.some((a) => voltas(a, v) !== 0));
    });
    const de = new Map();
    for (const visivel of [true, false]) q.faces.forEach((f, i) => { if (coberta[i] !== visivel) f.forEach((v, k) => { if (!de.has(v)) de.set(v, q.normais[i][k]); }); });
    return { ...q, normais: q.normais.map((l, i) => (coberta[i] ? q.faces[i].map((v) => de.get(v)) : l)) };
  });
}

/** As peças do nível, cada uma num dos 24 ossos, com a cor que as medidas leem (motor, sola ou carcaça). */
export function pecasDoNivelPerto(ficha, motores, arranjo = arranjoDoRealista(ficha)) {
  return poupar([...motoresDoNivel(arranjo, motores.ossos), ...[pernas, bracos, tronco].flatMap((parte) => parte(ficha, arranjo))])
    .map((q) => ({ ...q, cor: q.motor ? 'motor' : q.nome.startsWith('sola') ? 'sola' : 'carcaca' }));
}

/** O robô no formato de `montarRobo`, com os blocos e o material por peça. */
export function montarNivelPerto(ficha) {
  const robo = montarRobo(ficha), arranjo = arranjoDoRealista(ficha);
  return { ...robo, arranjo, deMotores: robo.motores, blocos: pecasDoNivelPerto(ficha, robo.motores, arranjo), materiais: true };
}
