#!/usr/bin/env node
/* censo.mjs — o censo da gaiola da chapa do furgão realista (`procedural/pecas/furgao-realista/receita/gaiola.js`): cada anel e cada coluna, de onde vem,
 * a largura das faixas e quais são estruturais (têm ponto citado por vinco, porta, vão, luz, canto ou outra operação) e quais são de enchimento.
 *
 *   node docs/modelar/banco-de-provas/gaiola-rala-2026-11-30/censo.mjs        escreve censo.json e censo.md
 *
 * "Citado" é o ponto da gaiola que alguma coisa fora da lista de faces do passo da chapa nomeia: os vincos e os cantos do próprio passo, as voltas das portas,
 * dos vãos e das luzes (que o `friso` e a abertura leem) e qualquer texto dos outros passos, dos vãos, dos contatos e das ilhas da receita que seja o nome de um
 * ponto. O ponto citado não pode sair numa raleação. A coluna é estrutural quando é uma linha de porta, de vão ou de vinco (três ou mais pontos citados por porta, vão ou vinco, ou grupo porta ou costura); a de enchimento só cruza essas linhas (um ou dois pontos citados). A origem do anel vem do nome (a lista de alturas-chave de `aneisHorizontais` e as nomeadas
 * `<anel><n>` que o passo de enchimento põe entre elas); a da coluna, do nome da coluna (`gaiola.js`, o bloco das colunas). */
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(AQUI, '../../../..');
const imp = (p) => import(pathToFileURL(resolve(REPO, p)).href);

/** Os nomes de ponto da gaiola citados fora da lista de faces do passo da chapa, com o motivo. */
export function citacoes(receita, d) {
  const nomes = new Set(d.passo.vertices); const motivo = new Map();
  const marcar = (n, m) => { if (nomes.has(n)) { if (!motivo.has(n)) motivo.set(n, new Set()); motivo.get(n).add(m); } };
  for (const v of d.passo.vincos) for (const n of v.pontos) marcar(n, `vinco:${v.nome.replace(/\d+(_[ed])?$/, '').replace(/_[ed]$/, '')}`);
  for (const n of d.passo.cantos) marcar(n, 'canto');
  for (const v of d.portas) for (const n of v.volta) marcar(n, `porta:${v.nome.replace(/(Esquerda|Direita)$/, '')}`);
  for (const v of d.vidros) for (const n of v.volta) marcar(n, 'vao:vidro');
  for (const v of d.luzes) for (const n of v.volta) marcar(n, 'vao:luz');
  for (const a of d.abasDosArcos) for (const n of a.pontos) marcar(n, 'aba-do-arco');
  for (const n of d.bordaDeBaixo) marcar(n, 'borda-de-baixo');
  const folhas = (x, fn) => { if (typeof x === 'string') fn(x); else if (Array.isArray(x)) x.forEach((y) => folhas(y, fn)); else if (x && typeof x === 'object') Object.values(x).forEach((y) => folhas(y, fn)); };
  receita.PASSOS.forEach(([op, args], i) => { if (i === 0) return; folhas(args, (s) => marcar(s, `passo:${op}`)); });
  for (const campo of ['vaos', 'contatos', 'ilhas']) folhas(receita[campo], (s) => marcar(s, `receita:${campo}`));
  return motivo;
}

const CHAVES = {
  soleira: 'a soleira, a borda de baixo da chapa (y do perfil)', portaBase: 'a linha de baixo das portas (porta_base_y), com fresta', faixaTopo: 'o topo da faixa de plástico de baixo (faixa_topo_y)',
  degrauTras: 'o degrau de trás, começo da rampa (vinco)', degrauTrasTopo: 'o degrau de trás, fim da rampa (vinco)', portaTraseiraBase: 'a linha de baixo das portas traseiras, com fresta',
  parachoque: 'o topo do para-choque (vinco da dobra)', degrauFrente: 'o degrau da frente (vinco vivo)', boca: 'a boca do capô (vinco)', cinturaBaixo: 'a borda de baixo do friso da cintura',
  cintura: 'o friso da cintura (vinco vivo)', cinturaCima: 'a borda de cima do friso da cintura', paraBrisaBase: 'a base do vão do para-brisa', vidroCabineBase: 'a base do vidro da cabine',
  retaLateral: 'o fim da lateral reta (lateral_reta_ate_y)', vidroTraseiroBase: 'a base do vão do vidro traseiro', vidroCabineTopo: 'o topo do vidro da cabine',
  portaCabineTopo: 'o topo da porta da cabine, com fresta', paraBrisaTopo: 'o topo do vão do para-brisa', topoVidro: 'o topo do vidro (f.topoVidro)', portaCorrerTopo: 'o topo da porta de correr, com fresta',
  ombro: 'o começo do ombro curvo (ombro_y)', teto: 'o anel do teto, no fim do ombro',
};
const origemDoAnel = (nome) => {
  if (CHAVES[nome]) return { classe: 'chave', origem: CHAVES[nome] };
  const m = nome.match(/^(.*?)(\d+)$/);
  if (m && m[1] === 'ombro') return { classe: 'ombro', origem: `o ${m[2]}º anel da curva do ombro (aneis_do_ombro)` };
  if (m && CHAVES[m[1]]) return { classe: 'enchimento', origem: `enchimento nº ${m[2]} depois de ${m[1]} (passo_anel, passo_perfil ou graduação)` };
  return { classe: '?', origem: '?' };
};
const origemDaColuna = (col) => {
  const t = [
    [/^f\d+$/, 'frente', 'a coluna da frente: partes iguais do meio à quina, e nas nervuras do teto'], [/^q[123]$/, 'frente', 'a quina da frente, em quartos até E'], [/^E$/, 'frente', 'o fim da quina da frente (E)'],
    [/^p\d+$/, 'frente', 'a coluna entre a quina e a D, a passo_p'], [/^D$/, 'porta', 'a frente da porta da cabine (D)'], [/^(b[12]|S0)$/, 'porta', 'a coluna depois da D (b1, b2, S0), alcance_coluna_porta'],
    [/^arco[DT]_j\d+[ft]$/, 'arco', 'a junção do arco de roda com um anel horizontal'], [/^arco[DT]_[ft]$/, 'arco', 'a junção do arco de roda com a soleira (canto da chapa)'], [/^arco[DT]_c\d+$/, 'arco', 'o ponto de enchimento do arco de roda, a passo_arco_graus'],
    [/^l-?\d+$/, 'enchimento', 'a coluna de enchimento da lateral, a passo_lado'], [/^F\d+$/, 'enchimento', 'a coluna do capô que sobe com o fim da quina (colunas_do_capo)'],
    [/^(portaCorrerTras|portaCorrerFrente|portaCabineTras|vidroCabineTras)$/, 'porta', 'a linha vertical de porta ou de vidro da lateral (âncora)'],
    [/^(RS|rq1|RM|rq3)$/, 'tras', 'a quina de trás'], [/^r\d+$/, 'tras', 'a coluna da traseira (bordas dos vidros e das portas traseiras, miolo)'], [/^[fr]0$/, 'costura', 'a costura do meio do veículo'],
  ];
  for (const [re, grupo, origem] of t) if (re.test(col)) return { grupo, origem };
  return { grupo: '?', origem: '?' };
};

export async function censo() {
  const { receitaDoModulo } = await imp('tools/modelar/importar-receita.mjs');
  const receita = receitaDoModulo(await imp('procedural/pecas/furgao-realista/receita.js'));
  const { derivar } = await imp('procedural/pecas/furgao-realista/receita/gaiola.js');
  const T = receita.PARAMS; const d = derivar(T);
  const cit = citacoes(receita, d);
  const pos = (n) => d.pontosMm.get(n);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const nome = (anel, col) => (col === 'f0' || col === 'r0' ? `${anel}_${col}` : `${anel}_${col}_e`);
  const usados = new Set(d.passo.vertices);
  const aneis = d.aneis.map((a, i) => {
    const pts = a.colunas.map((c) => nome(a.nome, c)).filter((n) => usados.has(n));
    const citados = pts.filter((n) => cit.has(n));
    const motivos = {}; for (const n of citados) for (const m of cit.get(n)) motivos[m.split(':')[0]] = (motivos[m.split(':')[0]] ?? 0) + 1;
    const vizinhos = []; for (let k = 0; k + 1 < pts.length; k++) vizinhos.push(dist(pos(pts[k]), pos(pts[k + 1])));
    vizinhos.sort((x, y) => x - y);
    const prox = d.aneis[i + 1]; let dy = null;
    if (prox) { const ds = pts.map((n) => { const c = n.slice(a.nome.length + 1); const q = `${prox.nome}_${c}`; return usados.has(q) ? dist(pos(n), pos(q)) : null; }).filter((x) => x !== null).sort((x, y) => x - y); dy = ds.length ? { mediana: ds[ds.length >> 1], min: ds[0] } : null; }
    return { anel: a.nome, y: +a.y.toFixed(1), ...origemDoAnel(a.nome), pontos: pts.length, citados: citados.length, motivos, estrutural: origemDoAnel(a.nome).classe !== 'enchimento',
      arestaNoAnelMm: vizinhos.length ? { min: +vizinhos[0].toFixed(1), mediana: +vizinhos[vizinhos.length >> 1].toFixed(1) } : null, ateOProximoMm: dy ? { mediana: +dy.mediana.toFixed(1), min: +dy.min.toFixed(1) } : null };
  });
  const colunas = new Map();
  for (const a of d.aneis) for (const c of a.colunas) {
    const n = nome(a.nome, c); if (!usados.has(n)) continue;
    const o = colunas.get(c) ?? { coluna: c, ...origemDaColuna(c), aneis: 0, citados: 0, motivos: {}, yMin: Infinity, yMax: -Infinity };
    o.aneis++; o.yMin = Math.min(o.yMin, a.y); o.yMax = Math.max(o.yMax, a.y);
    if (cit.has(n)) { o.citados++; for (const m of cit.get(n)) { const k = m.split(':')[0]; o.motivos[k] = (o.motivos[k] ?? 0) + 1; } }
    colunas.set(c, o);
  }
  const listaCol = [...colunas.values()].map((o) => ({ ...o, yMin: +o.yMin.toFixed(0), yMax: +o.yMax.toFixed(0), estrutural: (o.motivos.porta ?? 0) + (o.motivos.vao ?? 0) >= 3 || (o.motivos.vinco ?? 0) >= 3 || ['costura', 'porta'].includes(o.grupo) }));
  /* a faixa de cada face: a menor aresta, e a contagem por classe do anel de baixo */
  let facesTotal = 0; let curtas = 0; const larguraPorFace = [];
  for (const fc of d.passo.faces) {
    const ps = fc.map(pos); let menor = Infinity; for (let k = 0; k < ps.length; k++) menor = Math.min(menor, dist(ps[k], ps[(k + 1) % ps.length]));
    facesTotal++; if (menor < 30) curtas++; larguraPorFace.push(menor);
  }
  const espacos = aneis.slice(0, -1).map((a) => a.ateOProximoMm?.mediana).filter((x) => x != null);
  const resumo = {
    pontos: d.passo.vertices.length, faces: facesTotal, vincos: d.passo.vincos.length, cantos: d.passo.cantos.length, aneis: aneis.length, colunas: listaCol.length,
    facesComMenorArestaAbaixoDe30mm: curtas, pctFacesCurtas: +(100 * curtas / facesTotal).toFixed(1),
    espacosEntreAneisAbaixoDe40mm: espacos.filter((x) => x < 40).length, espacosEntreAneis: espacos.length,
    pontosCitados: [...cit.keys()].length,
    aneisPorClasse: Object.fromEntries(['chave', 'ombro', 'enchimento'].map((c) => [c, aneis.filter((a) => a.classe === c).length])),
    colunasPorGrupo: Object.fromEntries([...new Set(listaCol.map((c) => c.grupo))].map((g) => [g, { colunas: listaCol.filter((c) => c.grupo === g).length, estruturais: listaCol.filter((c) => c.grupo === g && c.estrutural).length }])),
    passos: { passo_anel: T.passo_anel, passo_perfil: T.passo_perfil, passo_lado: T.passo_lado, passo_p: T.passo_p, passo_arco_graus: T.passo_arco_graus, folga_entre_aneis: T.folga_entre_aneis, fresta: T.fresta, fresta_borda_largura: T.fresta_borda_largura, margem_coluna: T.margem_coluna },
  };
  return { resumo, aneis, colunas: listaCol, citacoes: Object.fromEntries([...cit].map(([n, m]) => [n, [...m]])) };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const c = await censo();
  writeFileSync(resolve(AQUI, 'censo.json'), `${JSON.stringify({ resumo: c.resumo, aneis: c.aneis, colunas: c.colunas }, null, 1)}\n`);
  const linhas = ['# Censo da gaiola da chapa do furgão', '', '```json', JSON.stringify(c.resumo, null, 1), '```', '', '## Anéis', '', '| anel | y (mm) | classe | origem | pontos | citados | motivos | aresta no anel (min / mediana, mm) | até o próximo (mediana, mm) |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const a of c.aneis) linhas.push(`| ${a.anel} | ${a.y} | ${a.classe} | ${a.origem} | ${a.pontos} | ${a.citados} | ${Object.entries(a.motivos).map(([k, v]) => `${k} ${v}`).join(', ')} | ${a.arestaNoAnelMm ? `${a.arestaNoAnelMm.min} / ${a.arestaNoAnelMm.mediana}` : ''} | ${a.ateOProximoMm?.mediana ?? ''} |`);
  linhas.push('', '## Colunas', '', '| coluna | grupo | origem | anéis | y (mm) | pontos citados | motivos | classe |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const k of c.colunas) linhas.push(`| ${k.coluna} | ${k.grupo} | ${k.origem} | ${k.aneis} | ${k.yMin} a ${k.yMax} | ${k.citados} | ${Object.entries(k.motivos).map(([a, v]) => `${a} ${v}`).join(', ')} | ${k.estrutural ? 'estrutural' : 'enchimento'} |`);
  writeFileSync(resolve(AQUI, 'censo.md'), `${linhas.join('\n')}\n`);
  console.log(JSON.stringify(c.resumo, null, 1));
}
