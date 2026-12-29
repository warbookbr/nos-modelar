#!/usr/bin/env node
/* corpo.mjs — mede, exporta, fotografa e mostra os corpos da família `corpo` com os movimentos do zumbi. O que ele gera sai em `tmp/movimento/`, que não é versionado;
 * só `guardar` escreve no repositório, nas fichas de `personagens/`.
 * As medidas são de `procedural/familias/corpo/medidas.js`; a malha que não serve e a junta abaixo do piso de `limites.js` saem com código 1. O que se atravessa
 * nos clipes só informa: a correção seria no movimento, e o movimento a pessoa aprovou. */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { abaixoDoPiso, acimaDoEsticao, recusasDoOsso } from '../../procedural/familias/corpo/limites.js';
import { atravessamentos, conferirPele, diferencaDePeso, juntasDaMalha, medirPostura, ossosDasFaces, posturaDosGiros, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { QUADROS_POR_SEGUNDO, medirNoClipe } from '../../procedural/familias/corpo/conferencia.js';
import { comprimentosDaMalha, medirComprimentos, pioresDoOsso } from '../../procedural/familias/corpo/medidas-do-osso.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { COM_IMAGEM, CORPOS, DO_ZUMBI, clipesDoZumbi, exportarCorpo } from './biblioteca.mjs';
import { conferirSalvas, guardar, lerFicha, mostrar, nomesSalvos } from './fichas.mjs';
import { malhaDaFicha } from '../../procedural/familias/corpo/ficha.js';
import { ROSTO_DO_CORPO } from '../../procedural/familias/corpo/perfis.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SAIDA = join(REPO, 'tmp/movimento');
const FAIXA = contrato.parametros.transicao;
export const AJUDA = `npm run corpo -- <medir|exportar|imagens|pagina|primeiro|ficha|guardar|conferir> [corpo ou ficha] [opções]

  medir      um corpo, uma ficha salva ou o arquivo .json de uma ficha, nas poses extremas e nos 13 movimentos: volume, seção e cintura de cada junta contra o repouso, faces que viram ou somem, partes que se
             atravessam, e 2 contra 4 ossos por vértice. Sai com código 1 quando uma junta fica abaixo do piso
  exportar   grava corpo-<corpo>.glb e o arquivo de movimentos ao lado
  imagens    grava as poses extremas, as tiras de andar, perseguir e golpear e os piores instantes em tmp/movimento/corpo/
  pagina     grava a página que toca os corpos exportados em tmp/movimento/corpo.html
  primeiro   grava tmp/movimento/primeiro-zumbi.html: o Zumbi B pintado nos 13 movimentos, com os candidatos de movimento ao lado dos aprovados
  ficha      mostra a ficha salva de um personagem, resolvida, com as medidas
  guardar    confere a ficha inteira, nas poses e nos 13 movimentos, e a grava com o sha256 das malhas, das cores e da imagem pintada; sem nome, todas. A que muda volta a sem-aprovacao
  conferir   sai com código 1 quando um personagem salvo mudou de malha, cores ou imagem, ou fica abaixo do piso nas poses ou nos 13 movimentos
  --de=<arquivo>    em guardar: cria o personagem de nome dado a partir desse arquivo
  --substituir      em guardar: sobrescreve ficha escolhida ou aprovada
  --aceite=<texto>  em guardar, com o nome: a pessoa aceitou o que mudou no movimento, dito com a data; mantém a aprovação só se o repouso, as faces, as
                    cores e a imagem são os da aprovada

  corpo      neutro ou zumbi (em exportar, também os que terminam em -longe e -rigido); sem ele, todos. A página leva sempre os seis
  --transicao=<n>   em medir: a meia largura da troca de peso, em raios da junta, de ${FAIXA.minimo} a ${FAIXA.maximo} (padrão ${FAIXA.padrao})
  --detalhe=<d>     em medir: ${contrato.parametros.detalhe.opcoes.join(' ou ')} (padrão ${contrato.parametros.detalhe.padrao})
  --xadrez          em exportar: põe no corpo a imagem de quadrados numerados, que mostra onde cada parte cai na imagem, e grava
                    corpo-<corpo>-xadrez.glb; só neutro e zumbi, porque o de longe e o em partes não têm lugar na imagem
  --pintado         em exportar: põe no corpo a pintura do personagem dele (pessoa-1 no neutro, zumbi-b no zumbi) e grava corpo-<corpo>-pintado.glb; a cor lisa
                    segue sendo o padrão
  --json            em medir: o resultado inteiro em JSON
  --ajuda           esta mensagem`;

const preparar = () => prepararEsqueleto(ESQUELETO_DO_CORPO);
/* `qual` é o nome de um corpo da família ou uma ficha */
const malhaDe = (qual, { transicao = 1, detalhe = 'perto' }, ossosPorVertice = 2) => (typeof qual === 'string' ? corpo({ corpo: qual, nivel: 1, transicao, ossosPorVertice, detalhe }) : malhaDaFicha(qual, { transicao, ossosPorVertice, detalhe }));
const ATRAVESSA_A_CADA = 2;
export { QUADROS_POR_SEGUNDO };

/** As medidas das poses extremas de um corpo, com 2 e com 4 ossos por vértice. */
export function medirCorpo(qual, opcoes = {}) {
  const prep = preparar(), [dois, quatro] = [2, 4].map((n) => malhaDe(qual, opcoes, n));
  conferirPele(dois, ESQUELETO_DO_CORPO); conferirPele(quatro, ESQUELETO_DO_CORPO); const juntas = juntasDaMalha(dois, ESQUELETO_DO_CORPO), comprimentos = comprimentosDaMalha(dois, ESQUELETO_DO_CORPO);
  return {
    corpo: qual.id ?? qual, triangulos: dois.faces.length, vertices: dois.vertices.length,
    poses: POSES_EXTREMAS.map((p) => {
      const postura = posturaDosGiros(prep, p.giros); const { vertices: D, ...m } = medirPostura(dois, prep, postura, juntas); const m4 = medirPostura(quatro, prep, postura, juntas, { cruzamento: false });
      const com4 = (o) => { const { volume, secao, cintura } = m4.juntas.find((x) => x.osso === o); return { volume, secao, cintura }; };
      return { pose: p.id, ...m, juntas: m.juntas.map((j) => ({ ...j, com4: com4(j.osso) })), diferenca2e4: diferencaDePeso(dois, quatro, prep, postura), recusas: [...abaixoDoPiso(p.id, m.juntas), ...acimaDoEsticao(p.id, m.esticao), ...recusasDoOsso(p.id, pioresDoOsso(new Map(), medirComprimentos(comprimentos, prep, postura, D)).values())] };
    }),
  };
}

/** O pior instante de cada junta nos clipes, a 30 quadros por segundo, e o mais fundo que uma parte entra na outra, a 15. Sem `atravessa`, mede só as juntas. */
export function medirClipes(qual, resolvidas, { atravessa = true, ...opcoes } = {}) {
  const prep = preparar(), m = malhaDe(qual, opcoes), juntas = juntasDaMalha(m, ESQUELETO_DO_CORPO), donos = ossosDasFaces(m, ESQUELETO_DO_CORPO);
  return resolvidas.map(({ clipe, grupo, letra }) => {
    const fundo = new Map();
    const visitar = (r, t) => { if (r.longe.length) for (const a of atravessamentos(r.vertices, m.faces, donos, r.longe)) { const k = a.ossos.join(' x '), q = fundo.get(k); if (!q || a.profundidade > q.profundidade || (a.profundidade === q.profundidade && a.pares > q.pares)) fundo.set(k, { ...a, instante: t }); } };
    const r = medirNoClipe(m, prep, clipe, juntas, { cruzaACada: atravessa ? ATRAVESSA_A_CADA : 0, visitar });
    return { clipe: clipe.id, grupo: grupo.id, letra, titulo: grupo.titulo, duracao: clipe.duracao, ...r, atravessa: [...fundo.values()].sort((a, b) => b.profundidade - a.profundidade) };
  });
}

const n2 = (x) => (x === null || x === undefined ? '-' : x.toFixed(2));
const tresDe = (j) => `${n2(j.volume)}/${n2(j.secao)}/${n2(j.cintura)}`;
/* os dois lados numa entrada só quando os números são os mesmos */
function porLado(juntas, escrever) {
  const l = new Map(); for (const j of juntas) { const base = j.osso.replace(/\.[ED]$/, ''), k = `${base} ${escrever(j)}`; if (!l.has(k)) l.set(k, { base, lados: [], texto: escrever(j) }); if (base !== j.osso) l.get(k).lados.push(j.osso.at(-1)); }
  return [...l.values()].map((x) => `${x.base}${x.lados.length ? `.${x.lados.join('+')}` : ''} ${x.texto}`).join('; ');
}
export function tabela(m) {
  return [`${m.corpo}: ${m.triangulos} triângulos, ${m.vertices} vértices. Cada junta: volume/seção/cintura, em fração do repouso; entre parênteses, com 4 ossos por vértice`, ...m.poses.map((p) => `  ${p.pose.padEnd(15)} viram ${p.virados.length}, somem ${p.sumidos.length}, cruzam longe ${p.longe.length} e perto ${p.perto}, 2 contra 4 ossos ${p.diferenca2e4.maior.toFixed(1)} mm; ${porLado(p.juntas, (j) => `${j.graus.toFixed(0)}° ${tresDe(j)} (${tresDe(j.com4)})`)}`)].join('\n');
}
const PIOR_QUE = 0.85;
export function tabelaDosClipes(qual, clipes) {
  return [`${qual}, pior instante de cada junta nos clipes (só as que descem de ${PIOR_QUE}), com o instante do menor volume:`, ...clipes.map((c) => {
    const l = c.juntas.filter((j) => [j.volume, j.secao, j.cintura].some((x) => x !== null && x < PIOR_QUE));
    return `  ${c.clipe.padEnd(12)} viram até ${c.virados}; ${porLado(l, (j) => `${j.graus.toFixed(0)}° ${tresDe(j)} em ${n2(j.em.volume)} s`) || 'nenhuma'}${c.atravessa.filter((a) => a.profundidade >= 5).map((a) => `\n${' '.repeat(15)}atravessa: ${a.ossos.join(' x ')}, ${a.profundidade.toFixed(0)} mm em ${a.instante.toFixed(2)} s`).join('')}`;
  })].join('\n');
}

const PARTES = { mao: 'mão', antebraco: 'antebraço', braco: 'braço', coxa: 'coxa', canela: 'canela', torax: 'peito', lombar: 'cintura', quadril: 'bacia', cabeca: 'cabeça', pe: 'pé', pescoco: 'pescoço', ombro: 'ombro' };
const parteDe = (o) => PARTES[o.replace(/\.[ED]$/, '')];
/** Os piores instantes que a página mostra: onde a mão ou o antebraço mais entra noutra parte, e onde o ombro e o joelho mais perdem volume. */
export function pioresInstantes(clipes) {
  const comum = (c, instante, ossos) => ({ clipe: c.clipe, item: c.grupo, letra: c.letra, instante, posicao: instante / c.duracao, ossos }); const nome = (c) => `${c.titulo} ${c.letra}`;
  const entra = clipes.flatMap((c) => c.atravessa.filter((a) => a.profundidade >= 5 && a.ossos.some((o) => /^(mao|antebraco)/.test(o)) && !a.ossos.every((o) => /^(mao|antebraco|braco)/.test(o) && o.endsWith(a.ossos[0].slice(-1)))).map((a) => {
    const [x, y] = a.ossos[0].startsWith('mao') || !a.ossos[1].startsWith('mao') ? a.ossos : [...a.ossos].reverse();
    return { ...comum(c, a.instante, a.ossos), fundo: a.profundidade, titulo: `${nome(c)}: ${parteDe(x)} entra ${a.profundidade.toFixed(0)} mm ${parteDe(x) === parteDe(y) ? 'na outra' : `em: ${parteDe(y)}`}` };
  })).sort((a, b) => b.fundo - a.fundo).filter((x, i, l) => l.findIndex((y) => y.clipe === x.clipe && y.titulo.split(' entra ')[0] === x.titulo.split(' entra ')[0] && y.ossos.some((o) => x.ossos.includes(o))) === i).slice(0, 6);
  const perde = (base, quantos) => clipes.map((c) => ({ c, j: c.juntas.filter((j) => j.osso.startsWith(base)).sort((a, b) => a.volume - b.volume)[0] })).filter((x) => x.j).sort((a, b) => a.j.volume - b.j.volume).slice(0, quantos)
    .map(({ c, j }) => ({ ...comum(c, j.em.volume, [j.osso]), titulo: `${nome(c)}: ${base === 'braco' ? 'ombro' : 'joelho'} com ${Math.round(100 * j.volume)}% do volume` }));
  return [...perde('braco', 4), ...perde('canela', 1), ...entra].map((x, i) => ({ id: `pior-${i + 1}`, ...x }));
}

const FRENTE = 0, LADO = -Math.PI / 2, TRES = -Math.PI / 4, COSTAS = Math.PI * 0.8;
/** As folhas de fotos de um corpo: o repouso, as poses extremas, cada uma de dois lados, as tiras dos três clipes e os piores instantes, de perto e de quatro lados. */
export function folhasDoCorpo(qual, piores) {
  const rumo = { frente: [FRENTE, COSTAS], tres: [TRES, FRENTE], lado: [LADO, TRES] };
  return [
    { nome: `${qual}-repouso`, colunas: 4, largura: 420, altura: 620, fotos: [[FRENTE, 'frente'], [TRES, 'três quartos'], [LADO, 'lado'], [Math.PI, 'costas']].map(([r, t]) => ({ corpo: qual, item: null, rumo: r, texto: `repouso, ${t}` })) },
    { nome: `${qual}-poses`, colunas: 5, largura: 400, altura: 440, fotos: [0, 1].flatMap((k) => [0, 5, 10].map((de) => [k, de])).sort((a, b) => a[1] - b[1]).flatMap(([k, de]) => POSES_EXTREMAS.slice(de, de + 5).map((p) => ({ corpo: qual, item: p.id, rumo: rumo[p.vista][k], altura: 0.12, texto: p.id }))) },
    { nome: `${qual}-perto`, colunas: 5, largura: 400, altura: 400, fotos: [
      ['ombro-90', [0.2, 1.42, 0], FRENTE], ['ombro-150', [0.2, 1.48, 0], FRENTE], ['ombro-150', [0.2, 1.45, 0], COSTAS], ['braco-a-frente', [0.18, 1.4, 0.12], TRES], ['braco-a-frente', [0.2, 1.4, 0.1], -LADO],
      ['cotovelo-90', [0.27, 1.22, 0.05], FRENTE], ['cotovelo-130', [0.27, 1.22, 0.05], TRES * -1.6], ['joelho-130', [0.1, 0.62, 0.22], -LADO], ['quadril-90', [0.09, 0.92, 0.08], TRES * -1.2], ['quadril-90', [0.05, 0.9, 0], COSTAS],
    ].map(([item, foco, r]) => ({ corpo: qual, item, foco, rumo: r, altura: 0.1, zoom: 3.2, texto: item })) },
    { nome: `${qual}-piores`, colunas: 4, largura: 400, altura: 400, fotos: piores.flatMap((p) => [[FRENTE, 'frente'], [LADO, 'direita dele'], [-LADO, 'esquerda dele'], [Math.PI, 'costas']].map(([r, t]) => ({ corpo: qual, item: p.item, letra: p.letra, t: p.posicao, osso: p.ossos[0], rumo: r, altura: 0.12, zoom: 2.6, texto: `${p.clipe} ${p.instante.toFixed(2)} s, ${t}` }))) },
    { nome: `${qual}-rosto`, colunas: 5, largura: 400, altura: 400, fotos: [...DO_ZUMBI.map((item) => [item, 'A', 0.35, TRES]), ...DO_ZUMBI.map((item) => [item, 'A', 0.6, LADO])].map(([item, letra, t, r]) => ({ corpo: qual, item, letra, t, rumo: r, altura: 0.05, olhar: 'rosto', texto: item })) },
    ...[['arrastado', 'a'], ['correr', 'a'], ['golpe', 'c']].map(([item, l]) => ({ nome: `${qual}-${item}-${l}`, colunas: 8, largura: 260, altura: 380, fotos: [LADO, TRES].flatMap((r) => Array.from({ length: 8 }, (_, i) => ({ corpo: qual, item, letra: l.toUpperCase(), t: i / (item === 'golpe' ? 7 : 8), rumo: r, texto: String(i + 1) }))) })),
  ];
}

async function montar(quais, resolvidas, imagem = null) {
  const { montarPagina } = await import('./pagina.mjs'), prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  const corpos = CORPOS.filter((c) => quais.includes(c.id)).map((c) => { const { bytes, movimentos } = exportarCorpo(c.id, resolvidas, { imagem: COM_IMAGEM.includes(c.id) ? imagem?.(c.id) : null }); return { ...c, bytes, movimentos, versao: createHash('sha256').update(bytes).digest('hex').slice(0, 8) }; });
  const poses = POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: Object.fromEntries(prep.nomes.map((n, i) => [n, posturaDosGiros(prep, p.giros).giros[i]])) }));
  return { corpos, html: (piores) => montarPagina(REPO, { corpos, poses, resolvidas, piores }) };
}

const USA = { medir: ['transicao', 'detalhe', 'json'], exportar: ['xadrez', 'pintado'], imagens: [], pagina: [], primeiro: [], ficha: [], guardar: ['de', 'substituir', 'aceite'], conferir: [] };
const DE_FICHA = ['ficha', 'guardar'];
/** A linha de comando conferida: `{ comando, quais, opcoes }`, ou a recusa com o que serve. */
export function lerArgumentos(argumentos) {
  const opcoes = {}, soltos = [], nao = (m) => { throw new Error(`${m}; veja npm run corpo -- --ajuda`); };
  for (const a of argumentos) { if (!a.startsWith('--')) { soltos.push(a); continue; } const [k, ...v] = a.slice(2).split('='); if (Object.hasOwn(opcoes, k)) nao(`--${k} aparece duas vezes`); opcoes[k] = v.length ? v.join('=') : true; }
  if (opcoes.ajuda) return { comando: 'ajuda' };
  const [comando, qual, ...mais] = soltos;
  if (!Object.hasOwn(USA, comando ?? '')) nao(`comando "${comando ?? ''}" não existe; use ${Object.keys(USA).join(', ')}`);
  for (const k of Object.keys(opcoes)) if (!USA[comando].includes(k)) nao(Object.values(USA).flat().includes(k) ? `${comando} não usa --${k}` : `opção --${k} não existe`);
  const aceitos = comando === 'exportar' ? CORPOS.map((c) => c.id) : ['pagina', 'primeiro', 'conferir'].includes(comando) ? [] : DE_FICHA.includes(comando) ? nomesSalvos() : ['neutro', 'zumbi'];
  /* medir também recebe uma ficha; guardar com --de, o nome novo */
  const livre = (comando === 'medir' && (qual?.endsWith('.json') || nomesSalvos().includes(qual))) || (comando === 'guardar' && opcoes.de !== undefined);
  if (opcoes.de === true || (opcoes.de !== undefined && qual === undefined)) nao('--de pede o arquivo e o nome do personagem novo');
  if (opcoes.substituir !== undefined && opcoes.substituir !== true) nao('--substituir não recebe valor');
  if (qual !== undefined && !livre && !aceitos.includes(qual)) nao(aceitos.length ? `${DE_FICHA.includes(comando) ? 'ficha' : 'corpo'} "${qual}" não existe em ${comando}; existem: ${aceitos.join(', ')}` : `${comando} não recebe corpo, e veio "${qual}"`);
  if (comando === 'ficha' && qual === undefined) nao(`ficha precisa do nome de uma: ${aceitos.join(', ')}`);
  if (mais.length) nao(`nome a mais: "${mais.join(' ')}"; ${comando} recebe no máximo um corpo`);
  if (opcoes.aceite !== undefined && (opcoes.aceite === true || opcoes.aceite.trim() === '' || qual === undefined)) nao('--aceite pede o texto com a data e o nome de um personagem');
  if (opcoes.json !== undefined && opcoes.json !== true) nao('--json não recebe valor');
  if (opcoes.xadrez !== undefined && opcoes.xadrez !== true) nao('--xadrez não recebe valor');
  if (opcoes.pintado !== undefined && opcoes.pintado !== true) nao('--pintado não recebe valor'); if (opcoes.xadrez && opcoes.pintado) nao('use --xadrez ou --pintado, um de cada vez');
  const comImagem = opcoes.xadrez ? 'xadrez' : opcoes.pintado ? 'pintado' : null;
  if (comImagem && qual !== undefined && !COM_IMAGEM.includes(qual)) nao(`"${qual}" não leva imagem; --${comImagem} serve a ${COM_IMAGEM.join(' e ')}`);
  let transicao = FAIXA.padrao;
  if (opcoes.transicao !== undefined) { transicao = opcoes.transicao === true || opcoes.transicao.trim() === '' ? NaN : Number(opcoes.transicao); if (!(transicao >= FAIXA.minimo && transicao <= FAIXA.maximo)) nao(`--transicao é ${opcoes.transicao === true ? 'vazia' : opcoes.transicao}; use um número de ${FAIXA.minimo} a ${FAIXA.maximo}`); }
  const { detalhe = contrato.parametros.detalhe.padrao } = opcoes; if (!contrato.parametros.detalhe.opcoes.includes(detalhe)) nao(`--detalhe é ${detalhe === true ? 'vazio' : detalhe}; use ${contrato.parametros.detalhe.opcoes.join(' ou ')}`);
  return { comando, quais: qual ? [qual] : comImagem ? COM_IMAGEM : aceitos, transicao, detalhe, json: Boolean(opcoes.json), ...(opcoes.xadrez ? { xadrez: true } : {}), ...(opcoes.pintado ? { pintado: true } : {}), ...(comando === 'guardar' ? { de: opcoes.de, substituir: Boolean(opcoes.substituir), ...(opcoes.aceite !== undefined ? { aceite: opcoes.aceite } : {}) } : {}) };
}

async function principal(argumentos) {
  const { comando, quais, transicao, detalhe, json, de, substituir, aceite, xadrez = false, pintado = false } = lerArgumentos(argumentos); if (comando === 'ajuda') { console.log(AJUDA); return 0; }
  if (comando === 'ficha') { console.log(mostrar(quais[0])); return 0; }
  if (comando === 'guardar') {
    for (const nome of quais) { const { arquivo, mudou, aviso } = guardar(nome, { de, substituir, aceite }); console.log(`${arquivo}${mudou.length ? `: sha256 novo em ${mudou.join(', ')}` : ': malha, cores e imagem iguais'}`); if (aviso) console.error(`aviso: ${aviso}`); } return 0;
  }
  if (comando === 'conferir') {
    const l = conferirSalvas(); for (const x of l) (x.recusa ? console.error : console.log)(`${x.nome}: ${x.recusa ?? 'a mesma malha'}`); return l.some((x) => x.recusa) ? 1 : 0;
  }
  if (comando === 'primeiro') {
    const { montarPrimeiroZumbi } = await import('./primeiro-zumbi.mjs'), texto = await montarPrimeiroZumbi(REPO), arquivo = join(SAIDA, 'primeiro-zumbi.html'); mkdirSync(SAIDA, { recursive: true }); writeFileSync(arquivo, texto); console.log(`${arquivo} (${(texto.length / 1e6).toFixed(2)} MB)`); return 0;
  }
  const resolvidas = clipesDoZumbi();
  if (comando === 'medir') {
    const l = quais.map((q) => (['neutro', 'zumbi'].includes(q) ? q : lerFicha(q))).map((c) => ({ ...medirCorpo(c, { transicao, detalhe }), clipes: medirClipes(c, resolvidas, { transicao, detalhe }) })); const recusas = l.flatMap((m) => [...m.poses, ...m.clipes].flatMap((x) => x.recusas.map((q) => `${m.corpo}, ${q}`)));
    console.log(json ? JSON.stringify(l, (k, v) => (v instanceof Map ? [...v] : v), 1) : l.map((m) => `${tabela(m)}\n${tabelaDosClipes(m.corpo, m.clipes)}`).join('\n'));
    if (recusas.length) console.error(`abaixo do piso (${recusas.length}):\n  ${recusas.join('\n  ')}`); return recusas.length ? 1 : 0;
  }
  const { corpos, html } = await montar(comando === 'exportar' ? quais : CORPOS.map((c) => c.id), resolvidas, xadrez ? () => ({ gerador: 'xadrez' }) : pintado ? (id) => ({ gerador: 'personagem', ficha: lerFicha(ROSTO_DO_CORPO[id]) }) : null); mkdirSync(join(SAIDA, 'corpo'), { recursive: true });
  if (comando === 'exportar') {
    for (const c of corpos) { const base = join(SAIDA, `corpo-${c.id}${xadrez ? '-xadrez' : ''}${pintado ? '-pintado' : ''}`); writeFileSync(`${base}.glb`, c.bytes); writeFileSync(`${base}.movimentos.json`, `${JSON.stringify(c.movimentos, null, 1)}\n`); console.log(`${base}.glb (${(c.bytes.length / 1024).toFixed(0)} KB, versão ${c.versao})`); }
    return 0;
  }
  const texto = await html(pioresInstantes(medirClipes('zumbi', resolvidas)));
  if (comando === 'pagina') { const arquivo = join(SAIDA, 'corpo.html'); writeFileSync(arquivo, texto); console.log(`${arquivo} (${(texto.length / 1e6).toFixed(2)} MB)`); return 0; }
  const { ARGS_DO_NAVEGADOR, abrirNavegador, carregarPlaywright } = await import('../bancadas/ambiente-das-guardas.mjs');
  const playwright = await carregarPlaywright(REPO); if (!playwright) throw new Error('o Playwright não está instalado; rode npm ci e npx playwright install chromium');
  const navegador = await abrirNavegador(playwright, { args: ARGS_DO_NAVEGADOR });
  try {
    const pagina = await navegador.newPage(); pagina.on('pageerror', (e) => console.error(`página: ${e.message}`));
    const arquivo = join(SAIDA, 'corpo', 'para-fotografar.html'); writeFileSync(arquivo, texto); await pagina.goto(pathToFileURL(arquivo).href); await pagina.waitForSelector('body[data-pronto=sim]', { timeout: 60000 });
    for (const qual of quais) for (const { nome, fotos, ...folha } of folhasDoCorpo(qual, pioresInstantes(medirClipes(qual, resolvidas)))) {
      const url = await pagina.evaluate(([f, o]) => window.fotografar(f, o), [fotos, folha]); const png = join(SAIDA, 'corpo', `${nome}.png`); writeFileSync(png, Buffer.from(url.split(',')[1], 'base64')); console.log(png);
    }
  } finally { await navegador.close(); }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
