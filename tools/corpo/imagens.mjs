/* imagens.mjs — `npm run corpo -- imagens <ficha ou ensaio>`: grava a folha de imagens padrão de qualquer ficha, perfil ou corpo em ensaio. As folhas são de
 * `procedural/familias/corpo/folha.js`. Na versão comum, cada folha traz no alto o nome e o sha256 da ficha, e cada célula diz o que é. Com `--critico`, a imagem não
 * tem texto, as versões e os instantes entram embaralhados, a pasta leva o nome do conteúdo e recebe o `pedido.md` com as perguntas do `familia.json` e do guia de
 * qualidade; o índice, que diz o que é cada célula, fica fora dela. A luz é a de `luz-de-estudio.js`; ao crítico não vai o instante de pose extrema, que ninguém faz. `conferirPastaDoCritico` recusa a pasta com nome de movimento, de ficha ou de versão, sem contar o
 * texto fixo do pedido, e a pasta recusada é apagada. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import contrato from '../../procedural/familias/corpo/familia.json' with { type: 'json' };
import { acabaNoChao } from '../../procedural/familias/corpo/conferencia.js';
import { embaralhar, folhasDoCorpo, pioresInstantesDaMedida, sorteio } from '../../procedural/familias/corpo/folha.js';
import { desenharNoEstudio } from '../../procedural/familias/corpo/luz-de-estudio.js';
import { prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { PERFIS } from '../../procedural/familias/corpo/perfis.js';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { GRUPOS } from '../../procedural/movimentos/index.js';
import { Quadro } from '../modelar/imagem-de-medida.mjs';
import { clipesDoCorpo } from './biblioteca.mjs';
import { SELETOR, lerVersao, medirMalhas } from './comparacao.mjs';
import { ARQUIVO_DAS_COMPLEICOES, arquivoDaBase2, ehBase2, lerNomeDaBase2, nomeDeArquivo } from './base-2.mjs';
import { PASTA, nomesSalvos } from './fichas.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const GUIA = join(REPO, 'docs/modelar/guias/qualidade-de-corpo-com-ossos.md');
const sha = (x) => createHash('sha256').update(x).digest('hex');

/* o sha256 do arquivo da ficha, com o fim de linha em LF para dar o mesmo em qualquer máquina */
function shaDe(qual) {
  if (Object.hasOwn(PERFIS, qual)) return sha(JSON.stringify(PERFIS[qual]));
  /* com compleição, o que o corpo usa é também a alta, o dado dos campos e os dois números */
  if (ehBase2(qual)) { const { compleicao } = lerNomeDaBase2(qual), forma = readFileSync(arquivoDaBase2(qual)); return sha(compleicao ? Buffer.concat([forma, readFileSync(arquivoDaBase2('base2-alto')), readFileSync(ARQUIVO_DAS_COMPLEICOES), Buffer.from(JSON.stringify(compleicao))]) : forma); }
  const arquivo = SELETOR.exec(qual)?.[1] ?? join(PASTA, `${qual}.json`), bytes = readFileSync(arquivo);
  return sha(arquivo.endsWith('.gz') ? bytes : bytes.toString().replace(/\r\n/g, '\n'));
}
/** As versões que entram na folha, cada uma com a malha de perto e a de longe: `{ nome, esqueleto, versoes }`. A versão em partes não entra. */
export function versoesDaFolha(qual, opcoes) {
  const { esqueleto, malhas } = lerVersao(qual, opcoes), nomes = Object.keys(malhas).filter((k) => !/longe|rigido/.test(k));
  const arquivo = SELETOR.exec(qual)?.[1], nome = arquivo ? basename(arquivo).replace(/\.json(\.gz)?$/, '') : nomeDeArquivo(qual);
  const versoes = (nomes.length ? nomes : Object.keys(malhas)).map((k) => {
    const par = k.includes('perto') ? k.replace('perto', 'longe') : null, curto = k.replace(/-?perto$/, '');
    return { nome: curto || nome, perto: malhas[k], longe: par ? malhas[par] : undefined };
  });
  return { nome, esqueleto, versoes };
}

/** O que a pasta do crítico não pode dizer: os movimentos da biblioteca, as fichas, os perfis, a ficha dada e as versões dela. */
export function nomesProibidos(qual, versoes = []) {
  const arquivo = SELETOR.exec(qual ?? '')?.[1];
  const daqui = arquivo ? [basename(arquivo), basename(arquivo).replace(/\.json(\.gz)?$/, ''), basename(dirname(resolve(arquivo)))] : [qual];
  const todos = [...clipesDoCorpo().map((r) => r.clipe.id), ...GRUPOS.map((g) => g.id), ...nomesSalvos(), ...Object.keys(PERFIS), ...daqui, ...versoes.map((v) => v.nome)];
  return [...new Set(todos.filter(Boolean).map((n) => n.toLowerCase()))];
}
/* o texto do pedido que vem do guia, do `familia.json` e deste arquivo, linha a linha e sem o número, da mais comprida para a mais curta. Ele fala de corpo e de tronco,
   e a ficha ou a versão com um nome desses não pode recusar a própria pasta */
function textoFixo() {
  const todas = [...Object.keys(DO_GUIA), 'posicoes'].map((grupo) => ({ grupo, arquivo: '00.png' }));
  return pedidoDoCritico(todas).split('\n').map((l) => l.replace(/^\d+\. /, '')).filter((l) => l && !/^## \d/.test(l)).sort((a, b) => b.length - a.length);
}
/* o que sobra do pedido sem o texto fixo, os cabeçalhos de figura e a numeração */
const semOFixo = (texto) => textoFixo().reduce((t, l) => t.split(l).join(' '), texto.replace(/\r\n/g, '\n').replace(/^## \d+\.png(, \d+\.png)*$/gm, ' ').replace(/^\d+\. /gm, ' '));
/* os arquivos que a própria ferramenta nomeia */
const DA_FERRAMENTA = /^(\d\d\.png|pedido\.md)$/;
/** Os defeitos de uma pasta que vai ao crítico: nome proibido no nome de um arquivo ou no texto, arquivo de outro tipo, PNG com bloco além da imagem. */
export function conferirPastaDoCritico(pasta, proibidos) {
  const defeitos = [], inteiro = (n) => new RegExp(`(^|[^a-z0-9à-ú])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9à-ú])`, 'i');
  /* o nome de quatro letras ou mais também se procura colado a outra letra e sem o hífen: `zumbib`, `golpeA` */
  const junto = (s) => s.toLowerCase().replace(/[-_ ]/g, ''), colado = (n, texto) => junto(n).length >= 4 && junto(texto).includes(junto(n));
  const acusar = (onde, texto) => { for (const n of proibidos) if (inteiro(n).test(texto) || colado(n, texto)) defeitos.push(`${onde}: tem o nome '${n}'`); };
  for (const e of readdirSync(pasta, { withFileTypes: true })) {
    if (!DA_FERRAMENTA.test(e.name)) acusar(`o nome de ${e.name}`, e.name);
    if (!e.isFile() || !/\.(png|md)$/.test(e.name)) { defeitos.push(`${e.name}: não é figura nem o pedido`); continue; }
    const bytes = readFileSync(join(pasta, e.name));
    if (e.name.endsWith('.md')) { acusar(e.name, semOFixo(bytes.toString())); continue; }
    for (let o = 8; o + 8 <= bytes.length; o += 12 + bytes.readUInt32BE(o)) { const tipo = bytes.toString('latin1', o + 4, o + 8); if (!['IHDR', 'PLTE', 'IDAT', 'IEND'].includes(tipo)) defeitos.push(`${e.name}: tem o bloco ${tipo}, que pode levar texto`); }
  }
  return defeitos;
}

/** Recusa a pasta do crítico com defeito e a apaga, para não ficar no disco com aparência de pronta. */
export function recusarPasta(pasta, proibidos) {
  const defeitos = conferirPastaDoCritico(pasta, proibidos); if (!defeitos.length) return;
  rmSync(pasta, { recursive: true, force: true });
  throw new Error(`corpo: a pasta do crítico '${pasta}' dizia o que não pode, e foi apagada:\n  ${defeitos.join('\n  ')}`);
}

/* o bloco de perguntas do guia, por grupo de imagem: cada grupo começa numa linha entre colchetes */
function perguntasDoGuia(texto = readFileSync(GUIA, 'utf8')) {
  const bloco = /## As perguntas para o olho[\s\S]*?```text\r?\n([\s\S]*?)```/.exec(texto)?.[1]; if (!bloco) throw new Error(`corpo: o guia ${GUIA} não tem o bloco de perguntas para o olho`);
  const [abertura, ...partes] = bloco.split(/^\[(.+)\]\s*$/m); const grupos = [];
  for (let i = 0; i < partes.length; i += 2) grupos.push({ titulo: partes[i], perguntas: partes[i + 1].split(/\r?\n/).map((l) => l.replace(/^\d+\.\s*/, '').trim()).filter(Boolean) });
  return { abertura: abertura.trim(), grupos };
}
/* a palavra do cabeçalho do guia que diz a que folha o grupo serve */
const DO_GUIA = { corpo: /corpo/i, cabeca: /cabeça/i, pontas: /mão|pé/i, dois: /dois/i, movimento: /quadros seguidos de um movimento/i, tela: /tela do jogo/i };
/* o componente de `familia.json` que não está aqui vai com o corpo inteiro */
const DA_FAMILIA = { cabeca: 'cabeca', mao: 'pontas', pe: 'pontas' };
const SEMPRE = /^Sempre, no fim:\s*/, SOLTA = /muda de forma/;

/** O pedido ao crítico: as figuras, cada grupo com as suas perguntas, do guia e do `familia.json`, e a de fim. */
export function pedidoDoCritico(figuras) {
  const { abertura, grupos } = perguntasDoGuia(); let fim = null; const doGuia = new Map();
  for (const g of grupos) {
    const chave = Object.keys(DO_GUIA).find((k) => DO_GUIA[k].test(g.titulo)); if (!chave) throw new Error(`corpo: o grupo '[${g.titulo}]' do guia não tem folha; ligue-o em tools/corpo/imagens.mjs`);
    doGuia.set(chave, g.perguntas.filter((p) => { if (!SEMPRE.test(p)) return true; fim = p.replace(SEMPRE, ''); return false; }));
  }
  const daFamilia = new Map(); for (const [c, l] of Object.entries(contrato.perguntas)) { const k = DA_FAMILIA[c] ?? 'corpo'; daFamilia.set(k, [...(daFamilia.get(k) ?? []), ...l]); }
  /* as poses e os piores instantes são posições soltas: das perguntas do movimento só servem as que não pedem quadros seguidos */
  doGuia.set('posicoes', (doGuia.get('movimento') ?? []).filter((p) => SOLTA.test(p))); if (!doGuia.get('posicoes').length) throw new Error('corpo: o guia não tem, no grupo dos quadros, pergunta que sirva a uma posição solta (muda de forma)');
  const saida = ['# Pedido de crítica', '', abertura, 'Cite a figura em cada resposta. Em cada figura as células se contam por linha, de cima para baixo, e por coluna, da esquerda para a direita.', ''];
  let n = 0;
  for (const chave of [...Object.keys(DO_GUIA), 'posicoes']) {
    const minhas = figuras.filter((f) => f.grupo === chave); if (!minhas.length) continue;
    saida.push(`## ${minhas.map((f) => f.arquivo).join(', ')}`, '');
    for (const p of [...(doGuia.get(chave) ?? []), ...(daFamilia.get(chave) ?? [])]) { n += 1; saida.push(`${n}. ${p}`); }
    saida.push('');
  }
  if (fim) saida.push('## Todas as figuras', '', `${n + 1}. ${fim[0].toUpperCase()}${fim.slice(1)}`, '');
  return saida.join('\n');
}

/* a fonte não tem acento, e a minúscula `m` dela é o metro: o resto vai em maiúscula */
const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(?<!\d )m/g, 'M');
const LINHA = 12;
/** A figura de uma folha, em PNG. `cabecalho`, com as linhas do alto, liga o texto: sem ele a imagem não tem letra. */
export function figura(folha, cabecalho = null) {
  const { w, h, linhas } = folha, colunas = Math.max(...linhas.map((l) => l.length)), alto = cabecalho ? cabecalho.length * LINHA + 8 : 0, pe = cabecalho ? 2 * LINHA : 0;
  const largura = Math.max(w * colunas, ...(cabecalho ?? []).map((t) => t.length * 6 + 16)), q = new Quadro(largura, alto + (h + pe) * linhas.length, [255, 255, 255]), img = { largura, altura: q.H, rgba: q.d };
  cabecalho?.forEach((t, i) => q.texto(8, 6 + i * LINHA, semAcento(t), { escala: 1 }));
  linhas.forEach((l, i) => l.forEach((c, j) => {
    const x = j * w, y = alto + i * (h + pe); desenharNoEstudio(img, x, y, w, h, c);
    if (cabecalho) c.legenda.forEach((t, k) => q.texto(x + 4, y + h + 1 + k * LINHA, semAcento(t).slice(0, Math.floor((w - 8) / 6)), { escala: 1 }));
  }));
  return pngInteiro(img);
}

/**
 * Grava a folha de `qual` em `pasta`: `<pasta>/<nome>/`, ou, para o crítico, `<pasta>/critico-<8 do conteúdo>/` com o índice ao lado. `clipes` recorta a
 * biblioteca e `so` recorta as folhas pelo id; os dois servem ao teste. Devolve `{ destino, arquivos, instantes, indice? }`.
 */
export async function gravarFolha(qual, { pasta, critico = false, semente = 1, transicao = 1, clipes, so } = {}) {
  const lidas = versoesDaFolha(qual, { transicao }), { esqueleto } = lidas, prep = prepararEsqueleto(esqueleto);
  const resolvidos = clipes ?? clipesDoCorpo().map((r) => r.clipe), quedas = new Set(resolvidos.filter((c) => acabaNoChao(prep, c)).map((c) => c.id));
  const tabelas = await medirMalhas(esqueleto, Object.fromEntries(lidas.versoes.map((v) => [v.nome, v.perto])), { clipes });
  const julgadas = critico ? Object.fromEntries(Object.entries(tabelas).map(([v, t]) => [v, Object.fromEntries(Object.entries(t).filter(([m]) => !m.startsWith('pose:')))])) : tabelas;
  let instantes = pioresInstantesDaMedida(julgadas, { quedas }), { versoes } = lidas;
  if (critico) { const r = sorteio(semente + 1); versoes = embaralhar(versoes, r); instantes = embaralhar(instantes, r); }
  let folhas = folhasDoCorpo({ versoes, esqueleto, prep, instantes, clipes: resolvidos, semente });
  if (so) folhas = folhas.filter((f) => so.includes(f.id));
  const hash = shaDe(qual);
  if (!critico) {
    const destino = join(pasta, lidas.nome); mkdirSync(destino, { recursive: true });
    const arquivos = folhas.map((f) => { const arquivo = join(destino, `${f.id}.png`); writeFileSync(arquivo, figura(f, [`${lidas.nome}: ${f.titulo}`, `sha256 ${hash}`, `semente ${semente}`])); return arquivo; });
    return { destino, arquivos, instantes };
  }
  const feitas = folhas.map((f, i) => ({ arquivo: `${String(i + 1).padStart(2, '0')}.png`, grupo: f.grupo, bytes: figura(f), folha: f }));
  const destino = join(pasta, `critico-${sha(Buffer.concat(feitas.map((f) => f.bytes))).slice(0, 8)}`); rmSync(destino, { recursive: true, force: true }); mkdirSync(destino, { recursive: true });
  for (const f of feitas) writeFileSync(join(destino, f.arquivo), f.bytes);
  writeFileSync(join(destino, 'pedido.md'), pedidoDoCritico(feitas));
  recusarPasta(destino, nomesProibidos(qual, lidas.versoes));
  const indice = `${destino}.indice.json`;
  writeFileSync(indice, `${JSON.stringify({ ficha: qual, sha256: hash, semente, figuras: feitas.map((f) => ({ arquivo: f.arquivo, folha: f.folha.id, titulo: f.folha.titulo, celulas: f.folha.linhas.map((l) => l.map((c) => c.legenda.join(' | '))) })) }, null, 1)}\n`);
  return { destino, arquivos: [...feitas.map((f) => join(destino, f.arquivo)), join(destino, 'pedido.md')], instantes, indice };
}
