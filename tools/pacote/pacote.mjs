#!/usr/bin/env node
/* pacote.mjs — monta, confere e compara o pacote para o jogo a partir de .glb já exportados. A conta é de `modulos/pacote-gltf/`; aqui só
   se lê e se escreve o disco. */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import validador from 'gltf-validator';
import { compararPacotes, conferirPacote, montarPacote, sha256, PERFIS } from '../../modulos/pacote-gltf/src/index.js';

export const AJUDA = `npm run pacote -- <montar|conferir|comparar> [pastas] [opções]

  montar     --id=<id> --versao=<a.b.c> --saida=<pasta> --nivel=<nome>=<arquivo.glb> [--nivel=...]
             --movimentos=<arquivo.movimentos.json>   obrigatório quando o .glb tem clipes
             --perfil=<${PERFIS.join('|')}>   --commit=<hash>   --ficha=<arquivo>   --licenca=<texto>   --autoria=<texto>
             --mapa=<arquivo.json>          nomes de fora para os ossos
             --tabela=<arquivo.json>        obrigatória quando a mudança sobre o pacote já gravado é maior
             --trocar-clipes                troca os clipes da classe mesmo que outro pacote os use
  conferir   <saida>/<id> [--nivel=<nome>=<origem.glb>]   sai com código 1 no primeiro defeito; com --nivel faz a ida e volta
  comparar   <saida>/<id> <outra>/<id> [--tabela=<arquivo.json>] [--json]
             sai com código 1 quando a mudança é maior e a tabela não a cobre`;

const USA = {
  montar: ['id', 'versao', 'saida', 'nivel', 'movimentos', 'perfil', 'commit', 'ficha', 'licenca', 'autoria', 'mapa', 'tabela', 'trocar-clipes'],
  conferir: ['nivel'], comparar: ['tabela', 'json'],
};
const SEM_VALOR = ['trocar-clipes', 'json'];
const PASTAS = { montar: 0, conferir: 1, comparar: 2 };

export function lerArgumentos(argumentos) {
  const nao = (m) => { throw new Error(`${m}; veja npm run pacote -- --ajuda`); };
  const opcoes = { nivel: [] }, soltos = [];
  if (argumentos.includes('--ajuda')) return { comando: 'ajuda' };
  for (const a of argumentos) {
    if (!a.startsWith('--')) { soltos.push(a); continue; }
    const corte = a.indexOf('='), k = a.slice(2, corte < 0 ? undefined : corte), v = corte < 0 ? true : a.slice(corte + 1);
    if (SEM_VALOR.includes(k) ? v !== true : v === true || v === '') nao(SEM_VALOR.includes(k) ? `--${k} não recebe valor` : `--${k} pede um valor`);
    if (k === 'nivel') {
      const i = v.indexOf('=');
      if (i < 1 || i === v.length - 1) nao('--nivel pede <nome>=<arquivo.glb>');
      opcoes.nivel.push([v.slice(0, i), v.slice(i + 1)]);
    } else { if (Object.hasOwn(opcoes, k)) nao(`--${k} aparece duas vezes`); opcoes[k] = v; }
  }
  const [comando, ...pastas] = soltos;
  if (!Object.hasOwn(USA, comando ?? '')) nao(`comando "${comando ?? ''}" não existe; use ${Object.keys(USA).join(', ')}`);
  for (const k of Object.keys(opcoes)) if (k !== 'nivel' && !USA[comando].includes(k)) nao(`${comando} não usa --${k}`);
  if (opcoes.nivel.length && !USA[comando].includes('nivel')) nao(`${comando} não usa --nivel`);
  if (pastas.length !== PASTAS[comando]) nao(`${comando} pede ${PASTAS[comando]} pasta(s) e recebeu ${pastas.length}`);
  if (comando === 'montar') for (const k of ['id', 'versao', 'saida']) if (!opcoes[k]) nao(`montar pede --${k}`);
  if (comando === 'montar' && !opcoes.nivel.length) nao('montar pede ao menos um --nivel=<nome>=<arquivo.glb>');
  return { comando, pastas, opcoes };
}

const validar = (b) => validador.validateBytes(b, { maxIssues: 0 });
const ler = (a) => new Uint8Array(readFileSync(a));
const lerJsonDe = (a) => JSON.parse(readFileSync(a, 'utf8'));
/* os arquivos de uma pasta, com caminhos de `/`; os `.meta` que a Unity escreve não são do pacote */
function percorrer(pasta, prefixo, mapa) {
  for (const n of readdirSync(pasta).sort()) {
    const a = join(pasta, n);
    if (statSync(a).isDirectory()) percorrer(a, `${prefixo}${n}/`, mapa); else if (!n.endsWith('.meta')) mapa.set(`${prefixo}${n}`, ler(a));
  }
  return mapa;
}

/** A pasta `<saida>/<id>` com o que ela usa de `<saida>/comum/`. */
export function lerPacote(pasta) {
  const dir = resolve(pasta), id = basename(dir), raiz = dirname(dir);
  if (!existsSync(join(dir, 'pacote.json'))) throw new Error(`pacote: não há pacote.json em '${pasta}'.`);
  const arquivos = percorrer(dir, `${id}/`, new Map());
  let classe;
  try { classe = lerJsonDe(join(dir, 'pacote.json')).esqueleto?.classe; } catch { classe = undefined; }
  if (/^[0-9a-f]{16}$/.test(classe ?? '') && existsSync(join(raiz, 'comum', classe))) percorrer(join(raiz, 'comum', classe), `comum/${classe}/`, arquivos);
  return { arquivos, id };
}

/* os outros pacotes da saída que usam a mesma classe */
const vizinhos = (saida, id, classe) => readdirSync(saida).filter((n) => n !== id && n !== 'comum' && existsSync(join(saida, n, 'pacote.json')))
  .filter((n) => { try { return lerJsonDe(join(saida, n, 'pacote.json')).esqueleto?.classe === classe; } catch { return false; } });

export async function montar(o) {
  const saida = resolve(o.saida), dir = join(saida, o.id);
  const movimentos = o.movimentos ? lerJsonDe(o.movimentos) : null;
  const r = montarPacote({
    id: o.id, versao: o.versao, ...(o.perfil ? { perfil: o.perfil } : {}),
    niveis: o.nivel.map(([nome, arquivo]) => ({ nome, bytes: ler(arquivo) })), movimentos,
    commit: o.commit ?? null, ficha: o.ficha ? { nome: basename(o.ficha), sha256: sha256(ler(o.ficha)) } : null,
    ...(o.licenca ? { licenca: o.licenca } : {}), autoria: o.autoria ?? null, mapaDeOssos: o.mapa ? lerJsonDe(o.mapa) : null,
  });
  /* o pacote é conferido em memória: defeituoso não chega ao disco */
  const conferido = await conferirPacote({ arquivos: r.arquivos, id: o.id, validar, entradas: new Map(o.nivel.map(([nome, arquivo]) => [nome, ler(arquivo)])) });
  if (!conferido.ok) throw new Error(`pacote: o pacote montado não passa na conferência.\n  ${conferido.problemas.map((p) => `${p.codigo}: ${p.mensagem}`).join('\n  ')}`);
  const antigo = existsSync(join(dir, 'pacote.json')) ? lerPacote(dir) : null;
  let comparacao = null, avisos = [];
  if (antigo) {
    comparacao = compararPacotes({ antes: antigo, depois: { arquivos: r.arquivos, id: o.id }, tabela: o.tabela ? lerJsonDe(o.tabela) : null });
    if (!comparacao.aceita) throw new Error(`pacote: ${comparacao.recusa}.\n  ${comparacao.quebras.join('\n  ')}`);
    if (!comparacao.versaoBasta) avisos.push(`a mudança é ${comparacao.classe} e a versão ${o.versao} não sobe o bastante sobre a gravada`);
  }
  const classe = r.manifesto.esqueleto?.classe;
  if (classe) {
    const trocados = [...r.arquivos].filter(([c, b]) => c.startsWith('comum/') && existsSync(join(saida, c)) && sha256(ler(join(saida, c))) !== sha256(b));
    const outros = trocados.length ? vizinhos(saida, o.id, classe) : [];
    if (outros.length && !o['trocar-clipes']) throw new Error(`pacote: a classe ${classe} já tem outros clipes, usados por ${outros.join(', ')}; com --trocar-clipes eles são trocados, e esses pacotes precisam ser montados de novo.`);
    if (outros.length) avisos.push(`monte de novo: ${outros.join(', ')}`);
  }
  /* só se apaga o que o manifesto anterior listava dentro da pasta do pacote */
  if (antigo) for (const c of antigo.arquivos.keys()) if (c.startsWith(`${o.id}/`) && !r.arquivos.has(c) && lerJsonDe(join(dir, 'pacote.json')).arquivos.some((a) => `${o.id}/${a.caminho}` === c)) rmSync(join(saida, c));
  for (const [c, b] of r.arquivos) { mkdirSync(dirname(join(saida, c)), { recursive: true }); writeFileSync(join(saida, c), b); }
  return { ...r, dir, comparacao, avisos };
}

export async function conferir(pasta, niveis = []) {
  return conferirPacote({ ...lerPacote(pasta), validar, entradas: niveis.length ? new Map(niveis.map(([n, a]) => [n, ler(a)])) : null });
}

async function principal(argumentos) {
  const { comando, pastas, opcoes } = lerArgumentos(argumentos);
  if (comando === 'ajuda') { console.log(AJUDA); return 0; }
  if (comando === 'montar') {
    const r = await montar(opcoes);
    for (const a of r.manifesto.arquivos) console.log(`${a.caminho}  ${(a.bytes / 1024).toFixed(1)} KB`);
    for (const n of r.relatorio.niveis) console.log(`${n.nivel}: materiais ${n.passagens[1].medida.materiaisAntes} -> ${n.passagens[1].medida.materiaisDepois}, maior diferença de cor ${n.idaEVolta.desvioDeCorEm255} de 255, ${n.idaEVolta.canais} canais de clipe iguais`);
    if (r.comparacao) console.log(`mudança sobre o pacote anterior: ${r.comparacao.classe}`);
    for (const a of r.avisos) console.error(`aviso: ${a}`);
    return 0;
  }
  if (comando === 'conferir') {
    const r = await conferir(pastas[0], opcoes.nivel);
    for (const p of r.problemas) console.error(`${p.codigo}: ${p.mensagem}`);
    if (r.ok) console.log(`${pastas[0]}: conferido`);
    return r.ok ? 0 : 1;
  }
  const r = compararPacotes({ antes: lerPacote(pastas[0]), depois: lerPacote(pastas[1]), tabela: opcoes.tabela ? lerJsonDe(opcoes.tabela) : null });
  if (opcoes.json) console.log(JSON.stringify(r, null, 1));
  else {
    console.log(`mudança: ${r.classe}${r.versaoBasta ? '' : ' (a versão não sobe o bastante)'}`);
    for (const [titulo, o] of [['entrou', r.entrou], ['saiu', r.saiu]]) for (const [g, l] of Object.entries(o)) console.log(`${titulo} em ${g}: ${l.join(', ')}`);
    for (const x of r.mudou) console.log(`mudou ${x}`);
    for (const x of r.quebras) console.log(`quebra: ${x}`);
    if (r.recusa) console.error(`recusado: ${r.recusa}`);
  }
  return r.aceita ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
