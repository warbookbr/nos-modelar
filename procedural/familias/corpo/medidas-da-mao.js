/* medidas-da-mao.js — o que se cobra da mão de dedos do corpo de perto: os dedos todos, com comprimento e grossura de dedo, separados, sem uma face atravessar outra e presos só ao osso
   da mão, o polegar solto do indicador e o punho sem quebra. As medidas são da malha pronta, em milímetro, dos dois lados; não usam os números de que a mão foi feita. */
import { cruz, distancia, escalar, menos, soma, tamanho, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';
import { fura } from './medidas.js';

export const DEDOS = Object.freeze(['indicador', 'medio', 'anelar', 'minimo']);
/** `vao`, `polegar`, `fina`, `longo` (da raiz à ponta, pelo meio do dedo) e `grosso` (a menor espessura de um anel solto) são pisos em milímetro; `degrau`, o teto em graus. O vão menor que 1,5 mm some na imagem de 512, em que um pixel da mão tem perto de 2,6 mm. */
export const LIMITES_DA_MAO = Object.freeze({ vao: 1.5, polegar: 5, fina: 1, longo: 32, grosso: 5, degrau: 30 });
/** O anel `k` de um tubo entre os que são de um osso, contado do primeiro dele. Contar desde o começo do tubo erra no braço ferido, porque o anel do meio da ferida sai da lista. */
export function anelDoOsso(malha, tubo, osso, k = 0) {
  const l = malha.aneis.filter((a) => a.tubo === tubo && !a.costura && a.osso === osso); if (!l[k]) throw new Error(`corpo: o tubo '${tubo}' tem ${l.length} anéis do osso '${osso}', e foi pedido o ${k + 1}º`); return l[k];
}

function atePlaca(p, [a, b, c]) {
  const n = cruz(menos(b, a), menos(c, a)), lados = [[a, b], [b, c], [c, a]]; if (lados.every(([x, y]) => escalar(cruz(menos(y, x), menos(p, x)), n) >= 0)) return Math.abs(escalar(menos(p, a), n)) / tamanho(n);
  return Math.min(...lados.map(([x, y]) => { const d = menos(y, x), u = Math.min(1, Math.max(0, escalar(menos(p, x), d) / escalar(d, d))); return distancia(p, soma(x, vezes(d, u))); }));
}
const RUMOS = Array.from({ length: 12 }, (_, k) => [0, 1].map((e) => (e ? Math.sin : Math.cos)(k * Math.PI / 12)));
/* o comprimento de um dedo e a menor espessura dos anéis soltos dele, cada um medido no plano em que o dedo o atravessa */
function tamanhoDoDedo(V, l) {
  const meio = (vs) => vezes(vs.map((v) => V[v]).reduce(soma), 1 / vs.length), P = [...l.map((a) => meio(a.vs)), V[l.at(-1).ponta]]; let longo = 0, grosso = Infinity;
  for (let j = 1; j < P.length; j += 1) longo += distancia(P[j - 1], P[j]);
  for (let j = 1; j < l.length; j += 1) {
    const u = unitario(menos(P[j + 1], P[j - 1])), a = unitario(cruz(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), b = cruz(u, a);
    for (const [x, y] of RUMOS) { const s = l[j].vs.map((v) => x * escalar(V[v], a) + y * escalar(V[v], b)); grosso = Math.min(grosso, Math.max(...s) - Math.min(...s)); }
  }
  return { longo, grosso };
}
/** Por lado, `{ dedos, tamanhos, fora, vao, polegar, fina, cruzam, degrau }`; nulo quando a malha não tem dedo nenhum. */
export function medirMao(malha) {
  const { vertices: V, faces, aneis } = malha; if (!aneis.some((a) => a.tubo.includes('/'))) return null;
  return Object.fromEntries(['E', 'D'].map((lado) => {
    const t = (nome) => (lado === 'E' ? nome : `${nome}*`), meus = new Set(aneis.filter((a) => a.osso === `mao.${lado}`).flatMap((a) => (a.ponta === undefined ? a.vs : [...a.vs, a.ponta])));
    /* só as faces entre os anéis da palma, dos dedos e do polegar: a borda de uma ferida do antebraço pode ter peso da mão, e a face fina dela não é da mão */
    const daMao = faces.filter((f) => f.every((v) => meus.has(v))); const placas = {}, soltos = {}, tamanhos = {}; let fora = 0;
    for (const d of DEDOS) {
      const l = aneis.filter((a) => a.tubo === `${t('braco')}/${d}`); if (l.length < 2 || l.at(-1).ponta === undefined) continue;
      /* a raiz é da membrana e serve a dois dedos: o vão se mede do primeiro anel solto em diante */
      const livres = new Set([...l.slice(1).flatMap((a) => a.vs), l.at(-1).ponta]), todos = new Set([...l[0].vs, ...livres]); soltos[d] = [...livres]; tamanhos[d] = tamanhoDoDedo(V, l); fora += [...todos].filter((v) => malha.pesos[v].size !== 1 || !malha.pesos[v].has(`mao.${lado}`)).length; placas[d] = faces.filter((f) => f.every((v) => todos.has(v)) && f.some((v) => livres.has(v))).map((f) => f.map((v) => V[v]));
    }
    const dedos = Object.keys(placas), ate = (vs, d) => Math.min(...vs.flatMap((v) => placas[d].map((p) => atePlaca(V[v], p)))); const pares = DEDOS.slice(1).map((d, i) => [DEDOS[i], d]).filter((p) => p.every((d) => placas[d]));
    const pol = aneis.filter((a) => a.tubo === t('polegar') && !a.costura).slice(1).flatMap((a) => a.vs); let cruzam = 0;
    /* `facesCruzadas` pula o par que divide um ponto, e na raiz dos dedos quase todos dividem: aqui só se pula o que divide uma aresta */
    for (let i = 0; i < daMao.length; i += 1) for (let j = i + 1; j < daMao.length; j += 1) if (daMao[i].filter((v) => daMao[j].includes(v)).length < 2 && (fura(V, daMao[i], daMao[j]) || fura(V, daMao[j], daMao[i]))) cruzam += 1;
    const altura = (f) => tamanho(cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]]))) / Math.max(...f.map((v, i) => distancia(V[v], V[f[(i + 1) % 3]])));
    const l = aneis.filter((a) => a.tubo === t('braco') && !a.costura), i = l.indexOf(anelDoOsso(malha, t('braco'), `mao.${lado}`)); const quebras = [i - 1, i].flatMap((j) => l[j].vs.map((v, k) => {
      const [a, b] = [menos(V[v], V[l[j - 1].vs[k]]), menos(V[l[j + 1].vs[k]], V[v])].map(unitario); return Math.acos(Math.min(1, escalar(a, b))) * 180 / Math.PI;
    }));
    return [lado, { dedos, tamanhos, fora, vao: Math.min(...pares.flatMap(([a, b]) => [ate(soltos[a], b), ate(soltos[b], a)])), polegar: placas.indicador && pol.length ? ate(pol, 'indicador') : 0, fina: Math.min(...daMao.map(altura)), cruzam, degrau: Math.max(...quebras) }];
  }));
}
/** As recusas da mão, uma por linha, com o que consertar; vazio é que ela serve. Quem chama diz em `perto` que versão é a malha: a de perto sem dedo nenhum é defeito, e a de longe com
 * dedos também, e pela malha só não se sabe qual das duas era para ser. */
export function recusasDaMao(malha, { perto, limites = LIMITES_DA_MAO } = {}) {
  if (typeof perto !== 'boolean') throw new Error('corpo: diga em `perto` se a malha é a de perto, que tem dedos, ou a de longe, que não tem');
  const medida = medirMao(malha); if (!perto) return medida ? ['mão: a malha de longe tem dedos, e eles são só da de perto'] : []; if (!medida) return ['mão: a malha de perto não tem dedo nenhum'];
  return Object.entries(medida).flatMap(([lado, m]) => {
    const r = [], f = (x) => x.toFixed(1); const faltam = DEDOS.filter((d) => !m.dedos.includes(d)); if (faltam.length) r.push(`falta o dedo ${faltam.join(', ')}`);
    for (const [d, t] of Object.entries(m.tamanhos)) { if (!(t.longo >= limites.longo)) r.push(`o dedo ${d} tem ${f(t.longo)} mm de comprimento, e o piso é ${limites.longo}`); if (!(t.grosso >= limites.grosso)) r.push(`o dedo ${d} tem ${f(t.grosso)} mm de grossura, e o piso é ${limites.grosso}; engrosse-o`); }
    if (m.fora) r.push(`${m.fora} pontos dos dedos não são só do osso da mão, e ficariam para trás quando ela se move`);
    if (m.cruzam) r.push(`${m.cruzam} pares de faces se atravessam; abra os dedos ou afine-os`); if (!(m.vao >= limites.vao)) r.push(`dois dedos vizinhos ficam a ${f(m.vao)} mm, e o piso é ${limites.vao}; abra-os ou afine-os`);
    if (!(m.polegar >= limites.polegar)) r.push(`o polegar fica a ${f(m.polegar)} mm do indicador, e o piso é ${limites.polegar}; leve a ponta dele para fora`); if (!(m.fina >= limites.fina)) r.push(`há face com ${m.fina.toFixed(2)} mm de altura, e o piso é ${limites.fina}`);
    if (!(m.degrau <= limites.degrau)) r.push(`o punho quebra ${m.degrau.toFixed(0)} graus, e o teto é ${limites.degrau}; aproxime a palma da largura do punho`); return r.map((x) => `mão.${lado}: ${x}`);
  });
}
