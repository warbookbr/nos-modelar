#!/usr/bin/env node
/* Gera docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md a partir de
   docs/modelar/ferramentas-por-objeto.json e confere que o JSON cobre a fase
   atual de FAMILIAS-DE-OBJETOS.md, objeto por objeto. Com --check não escreve:
   sai 1 se faltar ou sobrar objeto, se um objeto citar ferramenta que não
   existe, se uma ferramenta não for usada ou se o documento não for o que o
   JSON gera. A análise anterior tinha documento e JSON divergentes porque nada
   conferia um contra o outro.
 *
 * ---
 * defeito: tabela de ferramentas por objeto divergente do JSON ou sem cobrir a lista de famílias
 * escopo: [docs/modelar/ferramentas-por-objeto.json, docs/modelar/pesquisas/FERRAMENTAS-POR-OBJETO.md]
 * camada: rapido
 * teto: 3
 * origem: documento e JSON divergentes, 2026-10-06
 * prova: tools/modelar/ferramentas-por-objeto.test.mjs, caso "recusa outro valor, dizendo a ferramenta e o que veio"
 * --- */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DOCS = path.join(raiz, 'docs/modelar');
const CAMINHO = 'docs/modelar/ferramentas-por-objeto.json';
const ARQ_JSON = path.join(raiz, CAMINHO);
const ARQ_FAMILIAS = path.join(DOCS, 'decisoes/FAMILIAS-DE-OBJETOS.md');
const ARQ_MD = path.join(DOCS, 'pesquisas/FERRAMENTAS-POR-OBJETO.md');

export function familiasDaFaseAtual(texto) {
  const inicio = texto.indexOf('## Fase atual');
  const fim = texto.indexOf('## Fase posterior');
  if (inicio < 0 || fim < 0) throw new Error('FAMILIAS-DE-OBJETOS.md sem "## Fase atual" ou "## Fase posterior"');
  const familias = {};
  for (const paragrafo of texto.slice(inicio, fim).split(/\n\s*\n/)) {
    const m = paragrafo.replace(/\s+/g, ' ').trim().match(/^\*\*(.+?)\*\*:\s*(.+?)\.?$/);
    if (!m) continue;
    familias[m[1]] = m[2].split(', ').map((s) => s.trim());
  }
  return familias;
}

const ORDEM_AQUI = { não: 0, parcial: 1, tem: 2 };

export function conferir(dados, familias) {
  const erros = [];
  const ids = new Set(Object.keys(dados.ferramentas));
  const usadas = new Set();
  for (const [familia, objetos] of Object.entries(familias)) {
    const doJson = dados.objetos[familia];
    if (!doJson) { erros.push(`família sem entrada no JSON: ${familia}`); continue; }
    for (const o of objetos) if (!doJson[o]) erros.push(`${familia}: objeto sem ferramentas: ${o}`);
    for (const o of Object.keys(doJson)) if (!objetos.includes(o)) erros.push(`${familia}: objeto que não está na lista de famílias: ${o}`);
  }
  for (const familia of Object.keys(dados.objetos)) if (!familias[familia]) erros.push(`família que não está na lista: ${familia}`);
  for (const [familia, objetos] of Object.entries(dados.objetos)) {
    for (const [o, fs] of Object.entries(objetos)) {
      if (!fs.length) erros.push(`${familia}: ${o} sem ferramenta`);
      for (const f of fs) { if (!ids.has(f)) erros.push(`${familia}: ${o} cita ferramenta inexistente: ${f}`); usadas.add(f); }
    }
  }
  for (const id of ids) if (!usadas.has(id)) erros.push(`ferramenta que nenhum objeto usa: ${id}`);
  /* "aqui" é não, parcial ou tem: a roda gravada com "sim" saía na lista do que falta e sem lugar na ordem por estado */
  for (const [id, f] of Object.entries(dados.ferramentas)) if (!(f.aqui in ORDEM_AQUI)) erros.push(`ferramenta ${id}: "aqui" é ${Object.keys(ORDEM_AQUI).join(', ')} (veio ${JSON.stringify(f.aqui)})`);
  return erros;
}


export function gerar(dados) {
  const uso = {};
  for (const id of Object.keys(dados.ferramentas)) uso[id] = { objetos: 0, familias: new Set() };
  let total = 0;
  for (const [familia, objetos] of Object.entries(dados.objetos)) {
    for (const fs of Object.values(objetos)) {
      total++;
      for (const f of fs) { uso[f].objetos++; uso[f].familias.add(familia); }
    }
  }
  const nFamilias = Object.keys(dados.objetos).length;
  const ordem = Object.keys(dados.ferramentas).sort((a, b) => uso[b].objetos - uso[a].objetos || a.localeCompare(b));
  const pct = (n) => `${Math.round((100 * n) / total)}%`;
  const L = [];
  L.push('# Ferramentas por objeto');
  L.push('');
  L.push('<!-- Gerado por `npm run ferramentas:gerar` a partir de `ferramentas-por-objeto.json`. Não edite à mão; `ferramentas:check` reprova a divergência. -->');
  L.push('');
  L.push(`Este documento responde que ferramentas o Modelar precisa ter para a IA modelar os objetos da [lista de famílias](../decisoes/FAMILIAS-DE-OBJETOS.md) sem reconstruir cada forma a partir de primitivas. Cada um dos ${total} objetos das ${nFamilias} famílias da fase atual recebeu as ferramentas que tirariam dela a maior parte do trabalho, e as ferramentas estão ordenadas pelo número de objetos que atendem. A referência diz de onde vem a ideia (addon ou modificador do Blender, CAD por código, bancada de CAD ou catálogo), e a coluna "aqui" diz o que o esboço e o núcleo já fazem. Os dados estão em [\`ferramentas-por-objeto.json\`](../ferramentas-por-objeto.json).`);
  L.push('');
  L.push(dados.criterio);
  L.push('');
  L.push('Os tipos são três. O modificador age sobre uma forma que já existe; o gerador cria uma forma geral a partir de poucos parâmetros; o especializado gera uma peça mecânica padronizada, que costuma virar família do catálogo.');
  L.push('');
  L.push('## Ferramentas, por objetos atendidos');
  L.push('');
  L.push('| # | Ferramenta | Tipo | Objetos | Famílias | Aqui | O que automatiza |');
  L.push('|---|---|---|---|---|---|---|');
  ordem.forEach((id, i) => {
    const f = dados.ferramentas[id];
    L.push(`| ${i + 1} | ${f.nome} (\`${id}\`) | ${f.tipo} | ${uso[id].objetos} (${pct(uso[id].objetos)}) | ${uso[id].familias.size} | ${f.aqui} | ${f.automatiza} |`);
  });
  L.push('');
  L.push('## O que falta, por objetos atendidos');
  L.push('');
  L.push('As ferramentas que não existem ou existem em parte, na mesma ordem, com o que já há.');
  L.push('');
  for (const id of ordem) {
    const f = dados.ferramentas[id];
    if (f.aqui === 'tem') continue;
    L.push(`- ${f.nome} (\`${f.aqui}\`, ${uso[id].objetos} objetos): ${f.onde}.`);
  }
  L.push('');
  L.push('## Cada ferramenta');
  L.push('');
  for (const id of [...ordem].sort((a, b) => ORDEM_AQUI[dados.ferramentas[a].aqui] - ORDEM_AQUI[dados.ferramentas[b].aqui] || uso[b].objetos - uso[a].objetos)) {
    const f = dados.ferramentas[id];
    L.push(`### ${f.nome} (\`${id}\`)`);
    L.push('');
    L.push(`${f.automatiza[0].toUpperCase()}${f.automatiza.slice(1)}. Parâmetros: ${f.parametros}. Referências: ${f.referencias.join('; ')}. Aqui: ${f.aqui}, ${f.onde}. Atende ${uso[id].objetos} objetos em ${uso[id].familias.size} famílias.`);
    L.push('');
  }
  L.push('## Objetos');
  L.push('');
  for (const [familia, objetos] of Object.entries(dados.objetos)) {
    L.push(`### ${familia}`);
    L.push('');
    L.push('| Objeto | Ferramentas |');
    L.push('|---|---|');
    for (const [o, fs] of Object.entries(objetos)) L.push(`| ${o} | ${fs.map((f) => dados.ferramentas[f].nome).join(', ')} |`);
    L.push('');
  }
  return L.join('\n');
}

const semAcento = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const lerJson = (caminho) => { try { return JSON.parse(readFileSync(caminho, 'utf8')); } catch { return null; } };

/* As ferramentas de forma e as famílias que servem a um tipo de objeto, do mapa de ferramentas por objeto e do `familia.json`
   de cada família: linhas curtas. O tipo se escreve como no mapa, sem depender de acento nem de maiúscula; com mais de um tipo
   perto, ou nenhum, a linha diz quais existem. */
export function paraOObjeto(objeto, base = raiz) {
  const dados = lerJson(path.join(base, CAMINHO));
  if (!dados?.objetos) return [];
  const tipos = Object.entries(dados.objetos).flatMap(([grupo, objetos]) => Object.entries(objetos).map(([nome, ferramentas]) => ({ grupo, nome, ferramentas })));
  const q = semAcento(String(objeto ?? '').trim());
  const exatos = tipos.filter((t) => semAcento(t.nome) === q);
  const achados = exatos.length > 0 ? exatos : tipos.filter((t) => semAcento(t.nome).includes(q));
  if (achados.length !== 1) {
    const perto = (achados.length > 0 ? achados : tipos.filter((t) => semAcento(t.grupo).includes(q))).map((t) => t.nome);
    return [perto.length > 0
      ? `"${objeto}" casa com ${perto.length} tipos de ${CAMINHO}; escolha um: ${perto.slice(0, 12).join(', ')}${perto.length > 12 ? ` e mais ${perto.length - 12}` : ''}`
      : `"${objeto}" não é tipo de objeto de ${CAMINHO}; os grupos são ${Object.keys(dados.objetos).join(', ')}`];
  }
  const tipo = achados[0];
  const pasta = path.join(base, 'procedural/familias');
  const familias = (existsSync(pasta) ? readdirSync(pasta, { withFileTypes: true }) : [])
    .filter((e) => e.isDirectory()).map((e) => lerJson(path.join(pasta, e.name, 'familia.json'))).filter(Boolean)
    .map((f) => ({ id: f.id, comuns: (f.ferramentas ?? []).filter((x) => tipo.ferramentas.includes(x)) }))
    .filter((f) => f.comuns.length > 0)
    .sort((a, b) => b.comuns.length - a.comuns.length || a.id.localeCompare(b.id));
  return [
    `objeto "${tipo.nome}" (${tipo.grupo}), de ${CAMINHO}:`,
    `ferramentas de forma, com o que o Modelar tem de cada uma: ${tipo.ferramentas.map((id) => `${id} (${dados.ferramentas?.[id]?.aqui ?? 'sem registro'})`).join(', ')}`,
    familias.length > 0
      ? `famílias que servem, com a ferramenta em comum: ${familias.map((f) => `${f.id} (${f.comuns.join(', ')})`).join(', ')}`
      : 'nenhuma família registrada usa essas ferramentas: a receita sai por operações',
  ];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dados = JSON.parse(readFileSync(ARQ_JSON, 'utf8'));
  const erros = conferir(dados, familiasDaFaseAtual(readFileSync(ARQ_FAMILIAS, 'utf8')));
  const md = gerar(dados);
  if (process.argv.includes('--check')) {
    let atual = '';
    try { atual = readFileSync(ARQ_MD, 'utf8'); } catch { /* ausente conta como divergente */ }
    if (atual !== md) erros.push('FERRAMENTAS-POR-OBJETO.md difere do que o JSON gera; rode npm run ferramentas:gerar');
    if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
    console.log('ferramentas por objeto: em dia com o JSON e com a lista de famílias');
  } else {
    if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
    writeFileSync(ARQ_MD, md);
    console.log(`gerado ${path.relative(raiz, ARQ_MD)}`);
  }
}
