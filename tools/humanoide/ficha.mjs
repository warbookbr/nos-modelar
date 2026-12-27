#!/usr/bin/env node
/* ficha.mjs — as fichas `modelar.humanoide@2`, em `tools/fixtures/humanoide/fichas/`. As salvas em `@1` continuam onde estão.
 *
 *   node tools/humanoide/ficha.mjs migrar <nome...> [--substituir] [--perder]   grava a @2 de cada ficha salva; a que já existe e mudaria pede --substituir, e a
 *                                                                              julgada ou editada à mão pede também --perder
 *   node tools/humanoide/ficha.mjs guardar <nome> [--substituir] [--aceite="texto, data"]   grava os sha256 do que o gerador faz agora, depois das poses e dos movimentos
 *   node tools/humanoide/ficha.mjs conferir [nome ou arquivo...]                confere cada ficha (sem argumento, todas as da pasta); sai com 1 na recusa
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sha256DaForma, validarFicha } from '../../procedural/humanoide/ficha.js';
import { PASTA, conferirAceite, formaQueMudou, lerSalva, repousoDa, shaDaImagem, shaDasCores, shasDa } from '../corpo/fichas.mjs';
import { conferirPessoa } from './corpo-de-hoje.mjs';
import { NIVEL_DE_HOJE, PASTA_DAS_FICHAS, lerNova, migrarFicha, paraOGerador, serializar, shaDaSaida } from './ficha-de-hoje.mjs';

const lf = (t) => t.replace(/\r\n/g, '\n');
export const nomesNovos = (pasta = PASTA_DAS_FICHAS) => readdirSync(pasta).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)).sort();
export const textoMigrado = (nome, pasta = PASTA) => serializar(migrarFicha(lerSalva(nome, pasta)));

/* os caminhos em que dois dados diferem */
function difere(a, b, caminho = '') {
  if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => difere(a[k], b[k], caminho ? `${caminho}.${k}` : k));
  return Object.is(a, b) ? [] : [`${caminho}: ${JSON.stringify(a)} vira ${JSON.stringify(b)}`];
}
const lista = (l) => `${l.slice(0, 12).join('\n  ')}${l.length > 12 ? `\n  e mais ${l.length - 12}` : ''}`;
const julgada = (f) => Object.values(f.niveis ?? {}).some((n) => n.forma !== 'sem-aprovacao');
const editada = (f) => !f.migracao || f.migracao.saida !== shaDaSaida(f);

export function migrarSalvas(nomes, { pasta = PASTA, destino = PASTA_DAS_FICHAS, substituir = false, perder = false } = {}) {
  if (!nomes.length) throw new Error('ficha: diga os nomes a migrar');
  const feitas = nomes.map((nome) => {
    const arquivo = join(destino, `${nome}.json`); const novo = textoMigrado(nome, pasta);
    const antes = existsSync(arquivo) ? lf(readFileSync(arquivo, 'utf8')) : null;
    const mudou = antes !== novo; let muda = [];
    if (antes !== null && mudou) {
      const velha = JSON.parse(antes); muda = difere(velha, JSON.parse(novo));
      const porque = julgada(velha) ? 'tem forma julgada' : editada(velha) ? 'foi editada depois da migração' : null;
      if (!substituir) throw new Error(`ficha: '${arquivo}' já existe e mudaria; para trocar, use --substituir${porque ? ' --perder' : ''}:\n  ${lista(muda)}`);
      if (porque && !perder) throw new Error(`ficha: '${arquivo}' ${porque}; a migração a apagaria, e isso pede também --perder:\n  ${lista(muda)}`);
    }
    return { nome, arquivo, novo, mudou, muda };
  });
  /* só grava depois de todas passarem */
  mkdirSync(destino, { recursive: true }); for (const f of feitas) if (f.mudou) writeFileSync(f.arquivo, f.novo);
  return feitas.map(({ nome, arquivo, mudou, muda }) => ({ nome, arquivo, mudou, muda }));
}

const gerado = (antiga) => ({ malha: shasDa(antiga), cores: shaDasCores(antiga), imagem: shaDaImagem(antiga), repouso: repousoDa(antiga) });
const achatar = ({ malha, cores, imagem }) => ({ ...malha, cores, imagem });
const semSha = (antiga) => { const { malha: _, cores: __, imagem: ___, repouso: ____, ...r } = antiga; return r; };

/** O que há de errado numa ficha `@2`; lista vazia é ficha boa. Com a `@1` de mesmo id, a comparação é contra ela também. */
export function conferirNova(ficha, { pasta = PASTA, movimentos = true } = {}) {
  const falhas = [];
  try {
    validarFicha(ficha);
    for (const [nivel, n] of Object.entries(ficha.niveis)) {
      const antiga = paraOGerador(ficha, { nivel }); const feito = gerado(semSha(antiga)); const agora = achatar(feito);
      if (!n.sha256) falhas.push(`camada 'ficha', campo 'niveis.${nivel}.sha256': falta; nada prende a forma. Rode guardar`);
      else for (const [v, x] of Object.entries(achatar(n.sha256))) if (x !== agora[v]) falhas.push(`camada 'ficha', campo 'niveis.${nivel}.${v}': o gravado não é o que o gerador faz agora${n.forma === 'sem-aprovacao' ? '' : `; a forma ${n.forma} era de outra`}`);
      for (const [v, x] of Object.entries(n.sha256?.repouso ?? {})) if (x !== feito.repouso[v]) falhas.push(`camada 'ficha', campo 'niveis.${nivel}.sha256.repouso.${v}': o gravado não é a forma parada que o gerador faz agora`);
      if (nivel === NIVEL_DE_HOJE && existsSync(join(pasta, `${ficha.id}.json`))) {
        const salva = lerSalva(ficha.id, pasta);
        if (salva.forma !== n.forma) falhas.push(`camada 'ficha', campo 'niveis.${nivel}.forma' = "${n.forma}": a ficha salva em @1 diz "${salva.forma}"; só a pessoa aprova`);
        if (salva.malha) for (const [v, x] of Object.entries(achatar(salva))) if (x !== agora[v]) falhas.push(`camada 'ficha', campo '${v}': difere da ficha salva em @1`);
      }
      if (movimentos) falhas.push(...conferirPessoa(ficha).map((r) => `poses e movimentos: ${r}`));
    }
  } catch (e) { falhas.push(e.message); }
  return falhas;
}

/** Grava os sha256 do que o gerador faz agora, com a regra da `@1`: a julgada que muda pede `substituir`, e a que muda de forma volta a sem aprovação. */
export function guardarNova(nome, { pasta = PASTA_DAS_FICHAS, substituir = false, movimentos = true, aceite } = {}) {
  const arquivo = join(pasta, `${nome}.json`); const ficha = lerNova(nome, pasta);
  if (ficha.id !== nome) throw new Error(`ficha: o arquivo é '${nome}', e a ficha diz id '${ficha.id}'`);
  const n = ficha.niveis[NIVEL_DE_HOJE];
  if (!n) throw new Error(`ficha: '${nome}' não tem o nível '${NIVEL_DE_HOJE}', o único que o gerador faz`);
  if (aceite !== undefined) { conferirAceite(aceite); if (n.forma === 'sem-aprovacao') throw new Error(`ficha: '${nome}' não tem aprovação a manter; --aceite vale só para a ficha escolhida ou aprovada`); }
  /* a forma julgada que já não confere não passa no validador; o conteúdo é conferido sem a aprovação, que é o que está em jogo */
  const solta = { ...ficha, niveis: { ...ficha.niveis, [NIVEL_DE_HOJE]: { forma: 'sem-aprovacao', sha256: null, aprovacao: null } } };
  if (movimentos) { const recusas = conferirPessoa(solta); if (recusas.length) throw new Error(`ficha: '${nome}' não passa nas poses e nos movimentos:\n  ${lista(recusas)}`); }
  const agora = gerado(paraOGerador(solta));
  const antes = n.sha256 ? achatar(n.sha256) : null; const mudou = Object.entries(achatar(agora)).filter(([v, x]) => antes?.[v] !== x).map(([v]) => v);
  const novo = { ...n, sha256: agora }; let aviso = null;
  if (aceite !== undefined) {
    const outraForma = formaQueMudou(n.sha256, agora);
    if (outraForma.length) {
      if (!substituir) throw new Error(`ficha: '${nome}' está ${n.forma} e mudou ${outraForma.join(', ')}, o que o aceite de movimento não cobre; para sobrescrever sem a aprovação, use --substituir`);
      Object.assign(novo, { forma: 'sem-aprovacao', aprovacao: null }); aviso = `o aceite não vale: mudou ${outraForma.join(', ')}; '${nome}' volta a sem-aprovacao e a pessoa precisa ver de novo`;
    } else {
      const ditos = n.aprovacao.aceites ?? [];
      novo.aprovacao = { ...n.aprovacao, forma: sha256DaForma(agora), aceites: ditos.includes(aceite) ? ditos : [...ditos, aceite] };
    }
  } else if (mudou.length && n.forma !== 'sem-aprovacao') {
    if (!substituir) throw new Error(`ficha: '${nome}' está ${n.forma} e mudaria em ${mudou.join(', ')}; para sobrescrever, use --substituir`);
    if (mudou.some((c) => c !== 'imagem')) { Object.assign(novo, { forma: 'sem-aprovacao', aprovacao: null }); aviso = `'${nome}' mudou em ${mudou.join(', ')} e voltou a sem-aprovacao; a pessoa precisa ver de novo`; }
  }
  writeFileSync(arquivo, serializar(validarFicha({ ...ficha, niveis: { ...ficha.niveis, [NIVEL_DE_HOJE]: novo } })));
  return { arquivo, mudou, aviso };
}

/** Uma ficha pelo nome ou pelo arquivo, com o nome do arquivo igual ao id. */
export function conferirArquivo(qual, opcoes = {}) {
  let ficha; const nome = basename(qual, '.json');
  try { ficha = qual.endsWith('.json') ? JSON.parse(readFileSync(qual, 'utf8')) : lerNova(qual); } catch (e) { return [e.message]; }
  return ficha.id === nome ? conferirNova(ficha, opcoes) : [`camada 'ficha', campo 'id' = ${JSON.stringify(ficha.id)}: o arquivo é '${nome}'`];
}

function principal(args) {
  const [comando, ...alvos] = args.filter((a) => !a.startsWith('--')); const tem = (o) => args.includes(`--${o}`);
  if (comando === 'migrar') {
    for (const f of migrarSalvas(alvos, { substituir: tem('substituir'), perder: tem('perder') })) console.log(`${f.arquivo}: ${f.mudou ? 'gravada' : 'igual'}${f.muda.length ? `\n  ${lista(f.muda)}` : ''}`);
    return 0;
  }
  if (comando === 'guardar' && alvos.length === 1) {
    const r = guardarNova(alvos[0], { substituir: tem('substituir'), aceite: args.find((a) => a.startsWith('--aceite='))?.slice(9) }); console.log(`${r.arquivo}: ${r.mudou.length ? `mudou em ${r.mudou.join(', ')}` : 'igual'}`); if (r.aviso) console.log(r.aviso);
    return 0;
  }
  if (comando === 'conferir') {
    const quais = alvos.length ? alvos : nomesNovos(); let ruins = 0;
    for (const q of quais) {
      const falhas = conferirArquivo(q);
      console.log(`${q}: ${falhas.length ? lista(falhas) : 'a mesma malha, pesos, cores e imagem nas quatro versões, e passa nas poses e nos movimentos'}`); ruins += falhas.length ? 1 : 0;
    }
    return ruins || !quais.length ? 1 : 0;
  }
  console.error('use: ficha.mjs migrar <nome...> [--substituir] [--perder], guardar <nome> [--substituir] [--aceite="texto, data"], ou conferir [nome ou arquivo.json...]'); return 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = principal(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
