/* ombro.js — a escolha da emenda do braço de cada ficha. O corpo de base traz a boca desenhada; a ficha em que ela atravessa a si mesma em repouso, ou derruba o braço abaixo
   do piso numa das posturas daqui, usa a emenda sem a boca, que é a de antes. Assim nenhuma ficha perde por causa da boca, e a que serve com ela não muda em nada.
 * defeito: a boca do braço faz recusar, em repouso ou em movimento, uma ficha que sem ela gerava
 * escopo: [procedural/familias/corpo/]
 * prova: procedural/familias/corpo/ombro-sorteio.test.mjs, casos "não recusa mais que sem a escolha" e "acusa a boca posta em toda ficha" */
import { giroDoAuxiliar } from '../../nucleo/animacao.js';
import { abaixoDoPiso } from './limites.js';
import { juntasDaMalha, medirPostura, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';

/* o pior instante de cada golpe para o ombro, copiado dos clipes em quaternions: a família não lê a biblioteca de movimento */
const GOLPES = [
  { id: 'golpe-a', giros: { lombar: [-0.0506, -0.0861, 0.0219, 0.9948], torax: [-0.0595, -0.1694, 0.0635, 0.9817], pescoco: [0.1096, 0.2271, -0.0103, 0.9676], 'ombro.E': [0.0068, -0.1563, -0.0431, 0.9867], 'braco.E': [-0.3888, -0.1832, -0.2351, 0.8718], 'antebraco.E': [-0.2067, -0.2067, 0, 0.9563], 'ombro.D': [0.0211, -0.0846, -0.241, 0.9666], 'braco.D': [-0.9695, 0.1536, 0.0298, 0.1885], 'antebraco.D': [-0.5087, 0.5087, 0, 0.6947] } },
  { id: 'golpe-b', giros: { lombar: [0.1608, -0.1196, 0.0335, 0.9791], torax: [0.2341, -0.2664, 0.0075, 0.935], pescoco: [0.1447, 0.129, -0.0517, 0.9797], 'ombro.E': [0.0094, -0.2755, -0.0329, 0.9607], 'braco.E': [-0.5515, -0.3914, -0.4181, 0.6065], 'antebraco.E': [-0.1808, -0.1808, 0, 0.9667], 'ombro.D': [0.0114, 0.13, 0.0864, 0.9877], 'braco.D': [0.0805, 0.1284, 0.1094, 0.9824], 'antebraco.D': [-0.1349, 0.1349, 0, 0.9816] } },
  { id: 'golpe-c', giros: { lombar: [0.1219, 0.0001, -0.0005, 0.9925], torax: [0.1397, 0.037, -0.0124, 0.9894], pescoco: [0.0217, -0.0165, 0.0291, 0.9992], 'ombro.E': [-0.0157, -0.2244, 0.068, 0.972], 'braco.E': [-0.8589, -0.2301, -0.0719, 0.4519], 'antebraco.E': [-0.0862, -0.0862, 0, 0.9925], 'ombro.D': [-0.0135, 0.2585, -0.0506, 0.9646], 'braco.D': [-0.881, 0.2588, 0.0569, 0.3919], 'antebraco.D': [-0.0616, 0.0616, 0, 0.9962] } },
];
function postura(prep, giros) {
  const p = posturaDosGiros(prep, {}); const meus = prep.nomes.map((n, i) => giros[n] ?? p.giros[i]);
  return { ...p, giros: prep.esqueleto.ossos.map((o, i) => { if (!o.auxiliar) return meus[i]; const q = meus[prep.indice.get(o.auxiliar.de)]; return giroDoAuxiliar(o.auxiliar, q[3] < 0 ? q.map((x) => -x) : q); }) };
}
/** As recusas do braço nas posturas da escolha: o braço passado da vertical e o pior instante de cada golpe. */
export function recusasDoOmbro(malha, esqueleto) {
  const prep = prepararEsqueleto(esqueleto); const juntas = juntasDaMalha(malha, esqueleto).filter((j) => j.osso.startsWith('braco.'));
  const posturas = [...POSES_EXTREMAS.filter((p) => p.id === 'braco-190').map((p) => [p.id, posturaDosGiros(prep, p.giros)]), ...GOLPES.map((g) => [g.id, postura(prep, g.giros)])];
  return posturas.flatMap(([id, q]) => abaixoDoPiso(id, medirPostura(malha, prep, q, juntas, { cruzamento: false }).juntas));
}

const escolhas = new Map(); const GUARDA = 200;
/** A ficha fica com a boca? `fazer(detalhe)` dá `{ malha, esqueleto }` com ela, e a malha que não serve lança; `chave` é o que identifica a forma da ficha. */
export function ficaComABoca(chave, fazer) {
  if (!escolhas.has(chave)) {
    let fica = true;
    try { for (const detalhe of ['perto', 'longe']) { const { malha, esqueleto } = fazer(detalhe); if (recusasDoOmbro(malha, esqueleto).length) { fica = false; break; } } } catch { fica = false; }
    if (escolhas.size >= GUARDA) escolhas.clear();
    escolhas.set(chave, fica);
  }
  return escolhas.get(chave);
}
