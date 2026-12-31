#!/usr/bin/env node
/* corpo.mjs — mede, exporta, desenha e mostra os corpos da família `corpo` com os movimentos do zumbi. O que ele gera sai em `tmp/movimento/`, que não é versionado;
 * só `guardar` escreve no repositório, nas fichas de `personagens/`.
 * As medidas são de `procedural/familias/corpo/medidas.js`; a malha que não serve e a junta abaixo do piso de `limites.js` saem com código 1. O que se atravessa
 * nos clipes só informa: a correção seria no movimento, e o movimento a pessoa aprovou. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ESQUELETO_DO_CORPO, corpo } from '../../procedural/familias/corpo/corpo.js';
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { abaixoDoPiso, acimaDoEsticao, recusasDoOsso } from '../../procedural/familias/corpo/limites.js';
import { atravessamentos, conferirPele, diferencaDePeso, juntasDaMalha, medirPostura, ossosDasFaces, posturaDosGiros, prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { QUADROS_POR_SEGUNDO, medirNoClipe } from '../../procedural/familias/corpo/conferencia.js';
import { comprimentosDaMalha, medirComprimentos, pioresDoOsso } from '../../procedural/familias/corpo/medidas-do-osso.js';
import { POSES_EXTREMAS } from '../../procedural/familias/corpo/poses-extremas.js';
import { SELETOR, compararVersoes, ehEnsaio, gravarVersao, lerVersao, relatorio } from './comparacao.mjs';
import { proporcaoDe, resumoDaProporcao } from './proporcao.mjs';
import { COMPLEICOES_COM_ALVO } from '../../procedural/familias/corpo/proporcao.js';
import { cobertura, conferirCorpoEmEnsaio, conferirCorpoInteiro, quedasAParte, resumoDaConferencia } from './conferencia.mjs';
import { COM_IMAGEM, CORPOS, clipesDoCorpo, clipesDoZumbi, exportarBase2, exportarCorpo } from './biblioteca.mjs';
import { NOMES_DA_BASE_2, ehBase2, nomeDeArquivo } from './base-2.mjs';
import { conferirSalvas, guardar, lerFicha, mostrar, nomesSalvos } from './fichas.mjs';
import { malhaDaFicha } from '../../procedural/familias/corpo/ficha.js';
import { ROSTO_DO_CORPO } from '../../procedural/familias/corpo/perfis.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SAIDA = join(REPO, 'tmp/movimento');
const FAIXA = contrato.parametros.transicao;
export const AJUDA = `npm run corpo -- <medir|exportar|imagens|juri|veredito|pagina|primeiro|ficha|guardar|conferir> [corpo ou ficha] [opções]

  medir      um corpo, uma ficha salva, o arquivo .json de uma ficha ou um corpo em ensaio, nas poses extremas e em todos os movimentos da biblioteca que são do corpo: volume, seção e cintura de cada junta
             contra o repouso, faces que viram ou somem, partes que se atravessam e 2 contra 4 ossos por vértice (o corpo em ensaio só tem a conferência). Depois, a conferência completa de todas as
             versões: triângulos, ossos por ponto, as recusas, as quedas à parte e o que ficou sem medir. Por fim, a proporção do corpo parado de perto (alturas,
             larguras, voltas, perfil de lado e cabeças de altura) contra procedural/familias/corpo/alvos-de-proporcao.json; alvo e faixa só avisam, e só o limite
             lido no original recusa. Sai com código 1 quando há recusa; a das quedas não conta
  exportar   grava corpo-<corpo>.glb e o arquivo de movimentos ao lado
             medir, imagens, juri e exportar também recebem a base 2 pelo nome: ${NOMES_DA_BASE_2.join(', ')}; depois de dois pontos vai a compleição, magro, medio,
             forte, pesado ou gordura=<-1 a 1>,musculo=<0 a 1> (base2-alto:pesado, base2-leve:gordura=0.5,musculo=0.3)
  imagens    grava a folha de imagens padrão de um perfil, de uma ficha salva, do arquivo .json de uma ficha ou de um corpo em ensaio em tmp/movimento/corpo/<nome>/:
             repouso na luz de estúdio, silhueta, cabeça e nuca, mãos e pés, o tamanho da tela a 4, 15 e 25 m, as posturas do exame, os piores instantes que a medida achou e
             os quadros seguidos dos movimentos deles. No alto de cada figura vão o nome e o sha256 da ficha
  --critico         em imagens: figuras sem texto, com versões e instantes embaralhados, e o pedido.md com as perguntas, em critico-<conteúdo>/; o índice fica ao lado
  --semente=<n>     em imagens e juri: a semente das vistas sorteadas e do embaralhamento (padrão 1)
  --pasta=<pasta>   em imagens e juri: onde gravar, no lugar de tmp/movimento/corpo ou tmp/movimento/juri
  juri       julgamento cego de 2 a 8 corpos (os mesmos de imagens): figuras lado a lado em tmp/movimento/juri/juri-<conteúdo>/, uma linha por corpo com só uma letra, em
             ordem1 e ordem2; a chave fica ao lado, fora das pastas. Entre os corpos entra um já julgado (procedural/familias/corpo/corpos-julgados.json), de âncora
  veredito   veredito <pasta do júri> <notas.json> --anterior=<corpo>: notas.json é {"ordem1":{"A":6.5,...},"ordem2":{...}}. Compara cada corpo com o anterior crítico a crítico e diz
             quem fica acima, igual (dentro de meio ponto ou do quanto os críticos divergem) ou abaixo, ou sem veredito; sai com código 1 no abaixo e no sem veredito. Nenhuma nota aprova forma
  --anterior=<corpo>  em veredito: um corpo do júri, ou o nome de um já julgado
  --registrar         em veredito: grava em corpos-julgados.json o sha256, as notas e a data dos corpos que ainda não estão lá; pede --data=AAAA-MM-DD
  pagina     grava a página que toca os corpos exportados em tmp/movimento/corpo.html
  primeiro   grava tmp/movimento/primeiro-zumbi.html: o Zumbi B pintado nos 13 movimentos, com os candidatos de movimento ao lado dos aprovados
  ficha      mostra a ficha salva de um personagem, resolvida, com as medidas
  guardar    faz a conferência completa da ficha, com as quedas à parte, e a grava com o sha256 das malhas, das cores e da imagem pintada; sem nome, todas. A que muda volta a sem-aprovacao
  conferir   sai com código 1 quando um personagem salvo mudou de malha, cores ou imagem, ou é recusado na conferência completa; as quedas saem à parte
  --de=<arquivo>    em guardar: cria o personagem de nome dado a partir desse arquivo
  --substituir      em guardar: sobrescreve ficha escolhida ou aprovada
  --aceite=<texto>  em guardar, com o nome: a pessoa aceitou o que mudou no movimento, dito com a data; mantém a aprovação só se o repouso, as faces, as
                    cores e a imagem são os da aprovada

  corpo      neutro ou zumbi (em exportar, também os que terminam em -longe e -rigido); sem ele, todos. A página leva sempre os seis
  --contra=<antes>  em medir: compara o corpo dado, o depois, com <antes>. Diz quanto a forma parada se deslocou e, por junta e por osso, o que piorou e o que
                    melhorou nas poses e em todos os movimentos da biblioteca. Os dois lados são ficha salva, arquivo de ficha, perfil ou corpo em ensaio (arquivo
                    .json ou .json.gz com as malhas e os pesos; formato no começo de tools/corpo/comparacao.mjs). Sai com código 0 quando compara
  --gravar=<arquivo> em medir: grava o corpo dado como corpo em ensaio, para servir de antes depois que o gerador mudar
  --compleicao=<c>  em medir: a compleição cujos alvos a proporção usa, ${COMPLEICOES_COM_ALVO.join(', ')}; sem ela, a do nome da malha do corpo em ensaio, ou medio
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
export function medirClipes(qual, resolvidas, { atravessa = true, manga = false, ...opcoes } = {}) {
  const prep = preparar(), m = malhaDe(qual, opcoes), juntas = juntasDaMalha(m, ESQUELETO_DO_CORPO), donos = ossosDasFaces(m, ESQUELETO_DO_CORPO);
  return resolvidas.map(({ clipe, grupo, letra }) => {
    const fundo = new Map();
    const visitar = (r, t) => { if (r.longe.length) for (const a of atravessamentos(r.vertices, m.faces, donos, r.longe)) { const k = a.ossos.join(' x '), q = fundo.get(k); if (!q || a.profundidade > q.profundidade || (a.profundidade === q.profundidade && a.pares > q.pares)) fundo.set(k, { ...a, instante: t }); } };
    const r = medirNoClipe(m, prep, clipe, juntas, { cruzaACada: atravessa ? ATRAVESSA_A_CADA : 0, visitar, manga });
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

async function montar(quais, resolvidas, imagem = null) {
  const { montarPagina } = await import('./pagina.mjs'), prep = prepararEsqueleto(ESQUELETO_DO_CORPO);
  const corpos = CORPOS.filter((c) => quais.includes(c.id)).map((c) => { const { bytes, movimentos } = exportarCorpo(c.id, resolvidas, { imagem: COM_IMAGEM.includes(c.id) ? imagem?.(c.id) : null }); return { ...c, bytes, movimentos, versao: createHash('sha256').update(bytes).digest('hex').slice(0, 8) }; });
  const poses = POSES_EXTREMAS.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, postura: Object.fromEntries(prep.nomes.map((n, i) => [n, posturaDosGiros(prep, p.giros).giros[i]])) }));
  return { corpos, html: (piores) => montarPagina(REPO, { corpos, poses, resolvidas, piores }) };
}

/* a cobertura é quase sempre a mesma entre fichas: uma vez, com os nomes de quem a tem */
function coberturas(feitas) {
  const g = new Map(); for (const { nome, conferencia } of feitas) { const t = cobertura(conferencia); g.set(t, [...(g.get(t) ?? []), nome]); }
  return [...g].map(([t, nomes]) => `cobertura de ${nomes.join(', ')}:\n${t}`).join('\n');
}

const USA = { medir: ['transicao', 'detalhe', 'json', 'contra', 'gravar', 'compleicao'], exportar: ['xadrez', 'pintado'], imagens: ['critico', 'semente', 'pasta'], juri: ['semente', 'pasta'], veredito: ['anterior', 'registrar', 'data'], pagina: [], primeiro: [], ficha: [], guardar: ['de', 'substituir', 'aceite'], conferir: [] };
const DE_FICHA = ['ficha', 'guardar'];
/** A linha de comando conferida: `{ comando, quais, opcoes }`, ou a recusa com o que serve. */
export function lerArgumentos(argumentos) {
  const opcoes = {}, soltos = [], nao = (m) => { throw new Error(`${m}; veja npm run corpo -- --ajuda`); };
  for (const a of argumentos) { if (!a.startsWith('--')) { soltos.push(a); continue; } const [k, ...v] = a.slice(2).split('='); if (Object.hasOwn(opcoes, k)) nao(`--${k} aparece duas vezes`); opcoes[k] = v.length ? v.join('=') : true; }
  if (opcoes.ajuda) return { comando: 'ajuda' };
  const [comando, qual, ...mais] = soltos;
  if (!Object.hasOwn(USA, comando ?? '')) nao(`comando "${comando ?? ''}" não existe; use ${Object.keys(USA).join(', ')}`);
  for (const k of Object.keys(opcoes)) if (!USA[comando].includes(k)) nao(Object.values(USA).flat().includes(k) ? `${comando} não usa --${k}` : `opção --${k} não existe`);
  if (comando === 'veredito') {
    if (qual === undefined || mais.length !== 1) nao('veredito pede a pasta do júri e o arquivo de notas');
    if (typeof opcoes.anterior !== 'string' || !opcoes.anterior) nao('veredito pede --anterior=<corpo>');
    if (opcoes.registrar !== undefined && opcoes.registrar !== true) nao('--registrar não recebe valor');
    if (opcoes.registrar ? !/^\d{4}-\d{2}-\d{2}$/.test(String(opcoes.data)) : opcoes.data !== undefined) nao('--registrar e --data=AAAA-MM-DD vão juntos');
    return { comando, juri: qual, notas: mais[0], anterior: opcoes.anterior, registrar: Boolean(opcoes.registrar), ...(opcoes.data ? { data: opcoes.data } : {}) };
  }
  if (comando === 'juri') {
    const quais = qual === undefined ? [] : [qual, ...mais]; if (quais.length < 2 || quais.length > 8) nao(`juri pede de 2 a 8 corpos, e vieram ${quais.length}`);
    for (const q of quais) if (!SELETOR.test(q) && !ehBase2(q) && !['neutro', 'zumbi', ...nomesSalvos()].includes(q)) nao(`corpo "${q}" não existe em juri`);
    if (opcoes.semente !== undefined && !/^\d+$/.test(String(opcoes.semente))) nao('--semente pede um número inteiro'); if (opcoes.pasta === true || opcoes.pasta === '') nao('--pasta pede a pasta');
    return { comando, quais, semente: Number(opcoes.semente ?? 1), pasta: opcoes.pasta ?? join(SAIDA, 'juri') };
  }
  const aceitos = comando === 'exportar' ? [...CORPOS.map((c) => c.id), ...NOMES_DA_BASE_2] : ['pagina', 'primeiro', 'conferir'].includes(comando) ? [] : DE_FICHA.includes(comando) ? nomesSalvos() : ['neutro', 'zumbi'];
  /* medir também recebe uma ficha; guardar com --de, o nome novo */
  const livre = ((comando === 'medir' || comando === 'imagens') && (SELETOR.test(qual ?? '') || ehBase2(qual) || nomesSalvos().includes(qual))) || (comando === 'exportar' && ehBase2(qual)) || (comando === 'guardar' && opcoes.de !== undefined);
  if (opcoes.de === true || (opcoes.de !== undefined && qual === undefined)) nao('--de pede o arquivo e o nome do personagem novo');
  if (opcoes.substituir !== undefined && opcoes.substituir !== true) nao('--substituir não recebe valor');
  if (qual !== undefined && !livre && !aceitos.includes(qual)) nao(aceitos.length ? `${DE_FICHA.includes(comando) ? 'ficha' : 'corpo'} "${qual}" não existe em ${comando}; existem: ${aceitos.join(', ')}` : `${comando} não recebe corpo, e veio "${qual}"`);
  if (comando === 'ficha' && qual === undefined) nao(`ficha precisa do nome de uma: ${aceitos.join(', ')}`);
  if (mais.length) nao(`nome a mais: "${mais.join(' ')}"; ${comando} recebe no máximo um corpo`);
  if (opcoes.aceite !== undefined && (opcoes.aceite === true || opcoes.aceite.trim() === '' || qual === undefined)) nao('--aceite pede o texto com a data e o nome de um personagem');
  if (opcoes.json !== undefined && opcoes.json !== true) nao('--json não recebe valor');
  for (const k of ['contra', 'gravar']) {
    if (opcoes[k] === undefined) continue; if (opcoes[k] === true || opcoes[k] === '') nao(`--${k} pede ${k === 'contra' ? 'a versão de antes' : 'o arquivo'}`);
    if (qual === undefined) nao(`--${k} pede o corpo: npm run corpo -- medir <corpo> --${k}=...`); if (opcoes.detalhe !== undefined) nao(`--${k} leva as versões de perto e de longe; tire --detalhe`);
  }
  if (opcoes.compleicao !== undefined) {
    if (!COMPLEICOES_COM_ALVO.includes(opcoes.compleicao)) nao(`--compleicao é ${opcoes.compleicao === true ? 'vazia' : opcoes.compleicao}; use ${COMPLEICOES_COM_ALVO.join(', ')}`);
    if (opcoes.contra !== undefined || opcoes.gravar !== undefined) nao('--compleicao é da proporção; tire --contra ou --gravar');
  }
  if (opcoes.contra !== undefined && opcoes.gravar !== undefined) nao('use --contra ou --gravar, um de cada vez');
  if (opcoes.critico !== undefined && opcoes.critico !== true) nao('--critico não recebe valor');
  if (opcoes.semente !== undefined && !/^\d+$/.test(String(opcoes.semente))) nao(`--semente é ${opcoes.semente === true ? 'vazia' : opcoes.semente}; use um número inteiro`);
  if (opcoes.pasta === true || opcoes.pasta === '') nao('--pasta pede a pasta');
  if (opcoes.xadrez !== undefined && opcoes.xadrez !== true) nao('--xadrez não recebe valor');
  if (opcoes.pintado !== undefined && opcoes.pintado !== true) nao('--pintado não recebe valor'); if (opcoes.xadrez && opcoes.pintado) nao('use --xadrez ou --pintado, um de cada vez');
  const comImagem = opcoes.xadrez ? 'xadrez' : opcoes.pintado ? 'pintado' : null;
  if (comImagem && qual !== undefined && !COM_IMAGEM.includes(qual)) nao(`"${qual}" não leva imagem; --${comImagem} serve a ${COM_IMAGEM.join(' e ')}`);
  let transicao = FAIXA.padrao;
  if (opcoes.transicao !== undefined) { transicao = opcoes.transicao === true || opcoes.transicao.trim() === '' ? NaN : Number(opcoes.transicao); if (!(transicao >= FAIXA.minimo && transicao <= FAIXA.maximo)) nao(`--transicao é ${opcoes.transicao === true ? 'vazia' : opcoes.transicao}; use um número de ${FAIXA.minimo} a ${FAIXA.maximo}`); }
  const { detalhe = contrato.parametros.detalhe.padrao } = opcoes; if (!contrato.parametros.detalhe.opcoes.includes(detalhe)) nao(`--detalhe é ${detalhe === true ? 'vazio' : detalhe}; use ${contrato.parametros.detalhe.opcoes.join(' ou ')}`);
  return { comando, quais: qual ? [qual] : comImagem ? COM_IMAGEM : aceitos.filter((c) => !ehBase2(c)), transicao, detalhe, json: Boolean(opcoes.json), ...(opcoes.compleicao ? { compleicao: opcoes.compleicao } : {}), ...(opcoes.contra ? { contra: opcoes.contra } : {}), ...(opcoes.gravar ? { gravar: opcoes.gravar } : {}), ...(opcoes.xadrez ? { xadrez: true } : {}), ...(comando === 'imagens' ? { critico: Boolean(opcoes.critico), semente: Number(opcoes.semente ?? 1), ...(opcoes.pasta ? { pasta: opcoes.pasta } : {}) } : {}), ...(opcoes.pintado ? { pintado: true } : {}), ...(comando === 'guardar' ? { de: opcoes.de, substituir: Boolean(opcoes.substituir), ...(opcoes.aceite !== undefined ? { aceite: opcoes.aceite } : {}) } : {}) };
}

async function principal(argumentos) {
  const lidos = lerArgumentos(argumentos);
  if (lidos.comando === 'veredito') {
    const { veredito } = await import('./veredito.mjs'), r = veredito(lidos.juri, JSON.parse(readFileSync(lidos.notas, 'utf8')), lidos);
    console.log(r.texto); return r.codigo;
  }
  const { comando, quais, transicao, detalhe, json, de, substituir, aceite, contra, gravar, xadrez = false, pintado = false, critico, semente, compleicao, pasta = join(SAIDA, 'corpo') } = lidos; if (comando === 'ajuda') { console.log(AJUDA); return 0; }
  if (gravar) { console.log(gravarVersao(lerVersao(quais[0], { transicao }), gravar)); return 0; }
  if (contra) { const r = await compararVersoes(lerVersao(contra, { transicao }), lerVersao(quais[0], { transicao }), { emParalelo: true }); console.log(json ? JSON.stringify(r, null, 1) : relatorio(r)); return 0; }
  if (comando === 'ficha') { console.log(mostrar(quais[0])); return 0; }
  if (comando === 'guardar') {
    const feitas = [];
    for (const nome of quais) { const { arquivo, mudou, aviso, aParte, conferencia } = guardar(nome, { de, substituir, aceite }); console.log(`${arquivo}${mudou.length ? `: sha256 novo em ${mudou.join(', ')}` : ': malha, cores e imagem iguais'}\n${resumoDaConferencia(conferencia)}\n${quedasAParte(aParte)}`); if (aviso) console.error(`aviso: ${aviso}`); feitas.push({ nome, conferencia }); }
    console.log(coberturas(feitas)); return 0;
  }
  if (comando === 'conferir') {
    const l = conferirSalvas(); for (const x of l) (x.recusa ? console.error : console.log)(`${x.nome}: ${x.recusa ?? 'a mesma malha'}${x.conferencia ? `\n${resumoDaConferencia(x.conferencia)}\n${quedasAParte(x.aParte)}` : ''}`);
    console.log(coberturas(l.filter((x) => x.conferencia))); return l.some((x) => x.recusa) ? 1 : 0;
  }
  if (comando === 'primeiro') {
    const { montarPrimeiroZumbi } = await import('./primeiro-zumbi.mjs'), texto = await montarPrimeiroZumbi(REPO), arquivo = join(SAIDA, 'primeiro-zumbi.html'); mkdirSync(SAIDA, { recursive: true }); writeFileSync(arquivo, texto); console.log(`${arquivo} (${(texto.length / 1e6).toFixed(2)} MB)`); return 0;
  }
  if (comando === 'medir') {
    const doCorpo = clipesDoCorpo();
    const l = quais.map((q) => {
      /* o corpo em ensaio é só a malha: não há gerador que dê as tabelas de 2 contra 4 ossos */
      const proporcao = proporcaoDe(q, { compleicao, transicao });
      if (ehEnsaio(q)) return { corpo: q, conferencia: conferirCorpoEmEnsaio(q), proporcao };
      const c = ['neutro', 'zumbi'].includes(q) ? q : lerFicha(q); const m = { ...medirCorpo(c, { transicao, detalhe }), clipes: medirClipes(c, doCorpo, { transicao, detalhe, manga: true }) };
      return { ...m, conferencia: conferirCorpoInteiro(c, { transicao, medidos: { [detalhe]: m.clipes } }), proporcao };
    });
    const recusas = l.flatMap((m) => [...m.conferencia.versoes.flatMap((v) => v.recusas.map((q) => `${m.corpo}, ${v.nome}: ${q}`)), ...m.proporcao.flatMap((p) => p.recusas.map((q) => `${m.corpo}, proporção de ${p.malha}: ${q}`))]);
    const escrito = (m) => [...(m.poses ? [tabela(m), tabelaDosClipes(m.corpo, m.clipes)] : [`${m.corpo}: corpo em ensaio`]), 'conferência completa:', resumoDaConferencia(m.conferencia), quedasAParte(m.conferencia.versoes.flatMap((v) => v.aParte.map((q) => `${v.nome}: ${q}`))), cobertura(m.conferencia), resumoDaProporcao(m.proporcao)].join('\n');
    console.log(json ? JSON.stringify(l, (k, v) => (v instanceof Map ? [...v] : v), 1) : l.map(escrito).join('\n'));
    if (recusas.length) console.error(`recusas (${recusas.length}):\n  ${recusas.join('\n  ')}`); return recusas.length ? 1 : 0;
  }
  if (comando === 'juri') {
    const { gravarJuri } = await import('./juri.mjs'), r = gravarJuri(quais, { pasta, semente });
    console.log(`${r.destino}\nchave, que não vai a quem julga: ${r.chave}`); for (const a of r.avisos) console.error(`aviso: ${a}`); return 0;
  }
  if (comando === 'imagens') {
    const { gravarFolha } = await import('./imagens.mjs');
    for (const qual of quais) { const r = await gravarFolha(qual, { pasta, critico, semente, transicao }); console.log([...r.arquivos, ...(r.indice ? [`índice, que não vai ao crítico: ${r.indice}`] : [])].join('\n')); }
    return 0;
  }
  const resolvidas = clipesDoZumbi();
  if (comando === 'exportar' && ehBase2(quais[0])) {
    const { bytes, movimentos } = exportarBase2(quais[0], resolvidas), base = join(SAIDA, `corpo-${nomeDeArquivo(quais[0])}`); mkdirSync(SAIDA, { recursive: true });
    writeFileSync(`${base}.glb`, bytes); writeFileSync(`${base}.movimentos.json`, `${JSON.stringify(movimentos, null, 1)}\n`); console.log(`${base}.glb (${(bytes.length / 1024).toFixed(0)} KB, versão ${createHash('sha256').update(bytes).digest('hex').slice(0, 8)})`); return 0;
  }
  const { corpos, html } = await montar(comando === 'exportar' ? quais : CORPOS.map((c) => c.id), resolvidas, xadrez ? () => ({ gerador: 'xadrez' }) : pintado ? (id) => ({ gerador: 'personagem', ficha: lerFicha(ROSTO_DO_CORPO[id]) }) : null); mkdirSync(join(SAIDA, 'corpo'), { recursive: true });
  if (comando === 'exportar') {
    for (const c of corpos) { const base = join(SAIDA, `corpo-${c.id}${xadrez ? '-xadrez' : ''}${pintado ? '-pintado' : ''}`); writeFileSync(`${base}.glb`, c.bytes); writeFileSync(`${base}.movimentos.json`, `${JSON.stringify(c.movimentos, null, 1)}\n`); console.log(`${base}.glb (${(c.bytes.length / 1024).toFixed(0)} KB, versão ${c.versao})`); }
    return 0;
  }
  const texto = await html(pioresInstantes(medirClipes('zumbi', resolvidas)));
  const arquivo = join(SAIDA, 'corpo.html'); writeFileSync(arquivo, texto); console.log(`${arquivo} (${(texto.length / 1e6).toFixed(2)} MB)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
