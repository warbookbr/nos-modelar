#!/usr/bin/env node
/* pacote.mjs — monta, confere e compara o pacote para o jogo a partir de .glb já exportados. A conta é de `modulos/pacote-gltf/`; aqui só
   se lê e se escreve o disco. */
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import validador from 'gltf-validator';
import { compararPacotes, conferirPacote, montarPacote, sha256, textoDoAlargamento, validarManifesto, PERFIS } from '../../modulos/pacote-gltf/src/index.js';

export const AJUDA = `npm run pacote -- <montar|conferir|comparar> [pastas] [opções]

  montar     --id=<id> --versao=<a.b.c> --saida=<pasta> --nivel=<nome>=<arquivo.glb> [--nivel=...]
             --movimentos=<arquivo.movimentos.json>   obrigatório quando o .glb tem clipes
             --classe=<nome>                obrigatória quando há esqueleto: é o nome da pasta comum, que não muda com um osso novo
             --fracao=<nome>=<0 a 1>        obrigatória em nível que não se chame perto, medio ou longe
             --perfil=<${PERFIS.join('|')}>   --commit=<hash>   --ficha=<arquivo>   --licenca=<texto>   --autoria=<texto>
             --mapa=<arquivo.json>          nomes de fora para os ossos
             --avatar=<generico|humanoid>  o avatar que o motor faz (generico); humanoid pede --mapa e é recusado em pacote com clipes
             --declaracoes=<arquivo.json>   encaixes, colisores, boneco, dados, pecas e zonas
             --importador=<nome>@<versão>   o importador em que o pacote foi provado
             --tabela=<arquivo.json>        obrigatória quando a mudança sobre o pacote já gravado é maior
             --trocar-classe                troca o esqueleto ou os clipes da pasta comum
  conferir   <saida>/<id> [--nivel=<nome>=<origem.glb>]   sai com código 1 quando há defeito; com --nivel faz a ida e volta
             --perfil=<nome>                confere contra os tetos de outro perfil que não o do pacote
  comparar   <saida>/<id> <outra>/<id> [--tabela=<arquivo.json>] [--json]
             sai com código 1 quando a mudança é maior e a tabela não a cobre, ou a versão é rebaixada`;

const USA = {
  montar: ['id', 'versao', 'saida', 'nivel', 'fracao', 'classe', 'movimentos', 'perfil', 'commit', 'ficha', 'licenca', 'autoria', 'mapa', 'avatar', 'declaracoes', 'importador', 'tabela', 'trocar-classe'],
  conferir: ['nivel', 'perfil'], comparar: ['tabela', 'json'],
};
const SEM_VALOR = ['trocar-classe', 'json'];
const REPETIDAS = ['nivel', 'fracao'];
const PASTAS = { montar: 0, conferir: 1, comparar: 2 };

export function lerArgumentos(argumentos) {
  const nao = (m) => { throw new Error(`${m}; veja npm run pacote -- --ajuda`); };
  const opcoes = { nivel: [], fracao: [] }, soltos = [];
  if (argumentos.includes('--ajuda')) return { comando: 'ajuda' };
  for (const a of argumentos) {
    if (!a.startsWith('--')) { soltos.push(a); continue; }
    const corte = a.indexOf('='), k = a.slice(2, corte < 0 ? undefined : corte), v = corte < 0 ? true : a.slice(corte + 1);
    if (SEM_VALOR.includes(k) ? v !== true : v === true || v === '') nao(SEM_VALOR.includes(k) ? `--${k} não recebe valor` : `--${k} pede um valor`);
    if (REPETIDAS.includes(k)) {
      const i = v.indexOf('=');
      if (i < 1 || i === v.length - 1) nao(`--${k} pede <nome>=<${k === 'nivel' ? 'arquivo.glb' : 'número'}>`);
      opcoes[k].push([v.slice(0, i), v.slice(i + 1)]);
    } else { if (Object.hasOwn(opcoes, k)) nao(`--${k} aparece duas vezes`); opcoes[k] = v; }
  }
  const [comando, ...pastas] = soltos;
  if (!Object.hasOwn(USA, comando ?? '')) nao(`comando "${comando ?? ''}" não existe; use ${Object.keys(USA).join(', ')}`);
  for (const k of Object.keys(opcoes)) if (!(REPETIDAS.includes(k) && !opcoes[k].length) && !USA[comando].includes(k)) nao(`${comando} não usa --${k}`);
  if (pastas.length !== PASTAS[comando]) nao(`${comando} pede ${PASTAS[comando]} pasta(s) e recebeu ${pastas.length}`);
  if (comando === 'montar') for (const k of ['id', 'versao', 'saida']) if (!opcoes[k]) nao(`montar pede --${k}`);
  if (comando === 'montar' && !opcoes.nivel.length) nao('montar pede ao menos um --nivel=<nome>=<arquivo.glb>');
  for (const [nome, v] of opcoes.fracao) if (!opcoes.nivel.some(([n]) => n === nome) || !Number.isFinite(Number(v))) nao(`--fracao=${nome}=${v} pede um nível dado e um número`);
  if (opcoes.importador && !/^[^@]+@[^@]+$/.test(opcoes.importador)) nao('--importador pede <nome>@<versão>');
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
  if (/^[a-z0-9][a-z0-9-]*$/.test(classe ?? '') && existsSync(join(raiz, 'comum', classe))) percorrer(join(raiz, 'comum', classe), `comum/${classe}/`, arquivos);
  return { arquivos, id };
}

const manifestoDe = (dir) => {
  try { return validarManifesto(lerJsonDe(join(dir, 'pacote.json'))); } catch (e) { throw new Error(`pacote: o pacote.json de '${basename(dir)}' não se lê (${e.message}); arrume ou retire a pasta antes.`); }
};

/* o que já está no lugar do pacote: nada, um pacote que se lê, ou a recusa */
function anterior(dir) {
  if (!existsSync(dir)) return null;
  const nela = percorrer(dir, '', new Map());
  if (!existsSync(join(dir, 'pacote.json'))) {
    if (nela.size) throw new Error(`pacote: '${dir}' já existe, tem arquivos e não tem pacote.json; não é um pacote, e nada foi gravado.`);
    return null;
  }
  return { ...lerPacote(dir), manifesto: manifestoDe(dir) };
}

/* os outros pacotes da saída que usam a mesma classe; um que não se lê para tudo */
const vizinhos = (saida, id, classe) => (existsSync(saida) ? readdirSync(saida) : [])
  .filter((n) => n !== id && n !== 'comum' && !n.startsWith('.') && existsSync(join(saida, n, 'pacote.json')))
  .filter((n) => manifestoDe(join(saida, n)).esqueleto?.classe === classe);

/* troca arquivo por arquivo, guardando cada um que sai; se um não vai, todos voltam. Os `.meta` ficam onde estão. */
function trocar({ saida, provisorio, novos, retirados, mover }) {
  const feitos = [];
  const levar = (de, para) => { mkdirSync(dirname(para), { recursive: true }); mover(de, para); feitos.push([de, para]); };
  try {
    for (const c of retirados) if (existsSync(join(saida, c))) levar(join(saida, c), join(provisorio, '.antes', c));
    for (const c of novos) {
      const alvo = join(saida, c);
      if (existsSync(alvo)) {
        if (statSync(alvo).isFile() && sha256(ler(alvo)) === sha256(ler(join(provisorio, c)))) continue;
        levar(alvo, join(provisorio, '.antes', c));
      }
      levar(join(provisorio, c), alvo);
    }
  } catch (e) {
    const presos = [];
    for (const [de, para] of feitos.reverse()) try { renameSync(para, de); } catch { presos.push(relative(saida, para)); }
    if (presos.length) throw new Error(`pacote: a troca parou (${e.message}) e não voltou em ${presos.join(', ')}; os arquivos anteriores estão em '${provisorio}'.`);
    rmSync(provisorio, { recursive: true, force: true });
    throw new Error(`pacote: a troca parou (${e.message}); nada mudou no que estava gravado.`);
  }
}

/** `mover` só muda nos testes, para prender um arquivo no meio da troca. */
export async function montar(o, { mover = renameSync, avisar = () => {} } = {}) {
  const saida = resolve(o.saida), dir = join(saida, o.id);
  const antigo = /^[a-z0-9][a-z0-9-]*$/.test(o.id) && o.id !== 'comum' ? anterior(dir) : null;
  const fracoes = Object.fromEntries(o.fracao ?? []);
  const tabela = o.tabela ? lerJsonDe(o.tabela) : null;
  const entradas = new Map(o.nivel.map(([nome, arquivo]) => [nome, ler(arquivo)]));
  const [nome, versao] = (o.importador ?? '').split('@');
  const pedido = {
    id: o.id, versao: o.versao, ...(o.perfil ? { perfil: o.perfil } : {}),
    niveis: [...entradas].map(([n, bytes]) => ({ nome: n, bytes, ...(fracoes[n] === undefined ? {} : { fracaoDaTela: Number(fracoes[n]) }) })),
    movimentos: o.movimentos ? lerJsonDe(o.movimentos) : null, classe: o.classe ?? null,
    commit: o.commit ?? null, ficha: o.ficha ? { nome: basename(o.ficha), sha256: sha256(ler(o.ficha)) } : null,
    ...(o.licenca ? { licenca: o.licenca } : {}), autoria: o.autoria ?? null, mapaDeOssos: o.mapa ? lerJsonDe(o.mapa) : null, avatar: o.avatar ?? null,
    importador: o.importador ? { nome, versao } : null, declaracoes: o.declaracoes ? lerJsonDe(o.declaracoes) : {},
  };
  let r = montarPacote(pedido), comparacao = null;
  const avisos = [];
  if (antigo) {
    comparacao = compararPacotes({ antes: antigo, depois: { arquivos: r.arquivos, id: o.id }, tabela });
    if (!comparacao.aceita) throw new Error(`pacote: ${comparacao.recusa}.\n  ${comparacao.quebras.map((q) => `${q.chave}  ${q.texto}`).join('\n  ')}`);
    avisos.push(...comparacao.alargou.map(textoDoAlargamento));
    if (!comparacao.versaoBasta) avisos.push(`a mudança é ${comparacao.classe} e a versão ${o.versao} não sobe o bastante sobre a gravada`);
    /* a mesma versão montada de novo guarda o registro que tinha */
    const antes = antigo.manifesto, mesma = antes.versao === o.versao;
    r = montarPacote({ ...pedido, versaoAnterior: (mesma ? antes.versaoAnterior : antes.versao) ?? null, tabela: comparacao.classe === 'maior' ? tabela : (mesma ? antes.tabela ?? null : null) });
  }
  const classe = r.manifesto.esqueleto?.classe;
  if (classe) {
    const outros = vizinhos(saida, o.id, classe);
    const muda = (c) => r.arquivos.has(c) && existsSync(join(saida, c)) && sha256(ler(join(saida, c))) !== sha256(r.arquivos.get(c));
    const esqueleto = muda(`comum/${classe}/esqueleto.json`);
    const clipes = muda(`comum/${classe}/clipes.glb`) || muda(`comum/${classe}/movimentos.json`);
    if (!o['trocar-classe'] && esqueleto) throw new Error(`pacote: o esqueleto não é o da pasta comum '${classe}'${outros.length ? `, usada por ${outros.join(', ')}` : ''}; com --trocar-classe ele é trocado, e esses pacotes precisam ser montados de novo.`);
    if (!o['trocar-classe'] && clipes && outros.length) throw new Error(`pacote: a classe '${classe}' já tem outros clipes, usados por ${outros.join(', ')}; com --trocar-classe eles são trocados, e esses pacotes precisam ser montados de novo.`);
    if ((esqueleto || clipes) && outros.length) avisos.push(`monte de novo: ${outros.join(', ')}`);
  }
  const listadosAntes = antigo ? antigo.manifesto.arquivos.filter((a) => !a.caminho.startsWith('..')).map((a) => `${o.id}/${a.caminho}`) : [];
  const retirados = listadosAntes.filter((c) => !r.arquivos.has(c));
  if (existsSync(dir)) for (const c of percorrer(dir, `${o.id}/`, new Map()).keys()) if (c !== `${o.id}/pacote.json` && !listadosAntes.includes(c) && !r.arquivos.has(c)) avisos.push(`'${c}' não é do pacote e fica onde está; a conferência o acusa`);

  /* grava ao lado, confere o que está no disco e só então troca */
  const provisorio = join(saida, `.tmp-${o.id}-${process.pid}`);
  rmSync(provisorio, { recursive: true, force: true });
  try {
    for (const [c, b] of r.arquivos) { mkdirSync(dirname(join(provisorio, c)), { recursive: true }); writeFileSync(join(provisorio, c), b); }
    const conferido = await conferirPacote({ ...lerPacote(join(provisorio, o.id)), validar, entradas });
    if (!conferido.ok) throw new Error(`pacote: o pacote montado não passa na conferência.\n  ${conferido.problemas.map((p) => `${p.codigo}: ${p.mensagem}`).join('\n  ')}`);
  } catch (e) { rmSync(provisorio, { recursive: true, force: true }); throw e; }
  for (const a of avisos) avisar(a);
  /* o manifesto é o último a trocar */
  const novos = [...r.arquivos.keys()].sort((a, b) => Number(a === `${o.id}/pacote.json`) - Number(b === `${o.id}/pacote.json`));
  trocar({ saida, provisorio, novos, retirados, mover });
  rmSync(provisorio, { recursive: true, force: true });
  /* o sha256 é dos bytes: o git não pode converter o fim de linha na pasta */
  if (!existsSync(join(saida, '.gitattributes'))) writeFileSync(join(saida, '.gitattributes'), '* -text\n');
  return { ...r, dir, comparacao, avisos };
}

export async function conferir(pasta, niveis = [], perfil = null) {
  return conferirPacote({ ...lerPacote(pasta), validar, perfil, entradas: niveis.length ? new Map(niveis.map(([n, a]) => [n, ler(a)])) : null });
}

async function principal(argumentos) {
  const { comando, pastas, opcoes } = lerArgumentos(argumentos);
  if (comando === 'ajuda') { console.log(AJUDA); return 0; }
  if (comando === 'montar') {
    const r = await montar(opcoes, { avisar: (a) => console.error(`aviso: ${a}`) });
    for (const a of r.manifesto.arquivos) console.log(`${a.caminho}  ${(a.bytes / 1024).toFixed(1)} KB`);
    for (const { nivel, medida, teto } of r.relatorio.perfil) console.log(`${nivel} em '${r.manifesto.perfil}': ${medida.triangulos} de ${teto.triangulos} triângulos, ${medida.vertices} de ${teto.vertices} vértices, imagem ${medida.imagem} de ${teto.imagem}, ${(medida.bytes / 1024).toFixed(1)} de ${teto.bytes / 1024} KB`);
    for (const n of r.relatorio.niveis) console.log(`${n.nivel}: materiais ${n.passagens[1].medida.materiaisAntes} -> ${n.passagens[1].medida.materiaisDepois}, maior diferença de cor ${n.idaEVolta.desvioDeCorEm255} de 255, ${n.idaEVolta.canais} canais de clipe iguais`);
    if (r.comparacao) console.log(`mudança sobre o pacote anterior: ${r.comparacao.classe}`);
    return 0;
  }
  if (comando === 'conferir') {
    const r = await conferir(pastas[0], opcoes.nivel, opcoes.perfil ?? null);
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
    for (const x of r.alargou) console.log(`aviso: ${textoDoAlargamento(x)}`);
    for (const x of r.quebras) console.log(`quebra ${x.chave}: ${x.texto}`);
    if (r.recusa) console.error(`recusado: ${r.recusa}`);
  }
  return r.aceita ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal(process.argv.slice(2)).then((c) => { process.exitCode = c; }, (e) => { console.error(e.message); process.exitCode = 1; });
}
