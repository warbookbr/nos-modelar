#!/usr/bin/env node
/* lugar.mjs — em que lugar do mapa do Cérebro a peça está, e a ficha desse lugar.
 *
 * Aplica as 13 regras de `docs/modelar/cerebro/README.md` na ordem, valendo a primeira que casa. Só lê fatos gravados na pasta da peça: as
 * leituras são as de `fluxo-do-objeto.mjs`, `leitura-das-rodadas.mjs` e `rodada-de-modelagem.mjs`, e nada é medido. O `PLANO` mora num
 * módulo JavaScript, e por isso a receita é importada, sem que ninguém leia os passos dela. O relógio não entra: a mesma pasta dá a
 * mesma resposta, byte a byte.
 *
 * A peça de partes (`montagem.json` e `partes/`): o alinhamento e as referências se leem na raiz, e as regras 6 a 10 percorrem as partes
 * que a montagem cita, na ordem das `etapas` dela. O foco é a parte em que a regra casou.
 *
 * O fato sem regra. A última rodada reprovada na medida, sem veredito ou com nota abaixo da mínima e nenhum defeito não casa com regra
 * nenhuma, e não é peça fechada: sai como `situacao-irregular`, com `regra` nula, que é o lugar que o plano dá aos fatos sem regra.
 *
 * Uso: npm run lugar -- <peça> [--papel=<papel>] [--json] [--ajuda] */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aceitesVigentes } from '../../src/autoria/etapas-pela-impressao.js';
import { proximaAcao } from '../../src/autoria/laco-de-modelagem.js';
import { normalizarPlanoDeModelagem } from '../../src/autoria/plano-de-modelagem.js';
import { rodadaFechou } from '../../src/autoria/veredito-de-forma.js';
import { lerArgumentos } from '../modelar/argumentos.mjs';
import { ARQUIVO_SEM_RODADA, lerAlinhamento, lerDeclaracaoSemRodada, lerReferencias } from '../modelar/fluxo-do-objeto.mjs';
import { importarReceita, receitaDoModulo } from '../modelar/importar-receita.mjs';
import { comandoDaDecisao, lerDecisoesDaPessoa, lerRodadas } from '../modelar/leitura-das-rodadas.mjs';
import { papeisDasReferencias, pastaDasReferencias } from '../modelar/objeto.mjs';
import { resolverCaminhoReceita } from '../modelar/resolver-caminho-receita.mjs';
import { decisaoSobreAsParadas, impressaoDasFontes } from '../modelar/rodada-de-modelagem.mjs';

export const REPO = resolve(fileURLToPath(new URL('../..', import.meta.url)));
export const PASTA_DAS_FICHAS = 'docs/modelar/cerebro/etapas';
export const PAPEIS = Object.freeze(['quem-conduz', 'modelador', 'critico', 'desenhista']);
export const JANELAS = Object.freeze({ estado: '{{estado-do-foco}}', decisoes: '{{decisoes-em-vigor}}' });

/* O comando de hoje de cada lugar, enquanto a ficha dele não está escrita. */
export const ROTEIRO_DO_LUGAR = Object.freeze({
  alinhar: 'modelar/peca/nova',
  referencia: 'modelar/peca/nova',
  'escolher-forma': 'modelar/opcoes',
  'modelar-parte': 'modelar/rodada',
  criticar: 'modelar/rodada',
  decidir: 'modelar/rodada',
  montar: 'modelar/montar',
  'absorver-ajuste': 'modelar/peca/corrigir',
  exportar: 'modelar/exportar',
  fechada: 'modelar/auditar-peca',
  'situacao-irregular': 'modelar/rodada',
});

/* A ficha de cada lugar e os papéis que ele serve. A regra 3 tem ficha própria, a curta. */
const FICHAS = Object.freeze({ alinhar: { arquivo: 'alinhar.md', papeis: ['quem-conduz'] } });
const FICHA_DA_REGRA = Object.freeze({ 3: 'alinhar-aceite.md' });

const NOME_DE_PECA = /^[a-z0-9][a-z0-9-]*$/;
const IMPRESSAO = /^sha256:[0-9a-f]{64}$/;
/* A data futura do `por` só se recusa contra um relógio, e aqui não há relógio: quem a cobra é o gate `rodadas:check`. */
const SEM_RELOGIO = '9999-12-31T23:59:59.999Z';
const primeiraLinha = (t) => String(t).split('\n')[0];
const ehPasta = (p) => existsSync(p) && statSync(p).isDirectory();
const nomesDe = (p, termina) => (ehPasta(p) ? readdirSync(p).filter((n) => n.endsWith(termina)).sort() : []);
function lerJson(arquivo, raiz) {
  try { return JSON.parse(readFileSync(arquivo, 'utf8')); } catch (erro) {
    throw new Error(`${relative(raiz, arquivo)}: recebido um texto que não é JSON (${primeiraLinha(erro.message)}); esperado um objeto JSON. Corrija o arquivo.`);
  }
}

/* O PLANO da receita: `{ plano, ordem, destino, defeito }`. `ordem` são os nomes das partes como a receita os declara, porque a forma
   canônica os ordena por letra. O `destino` sai antes de normalizar: o normalizador ainda não o conhece, e passa a conhecer com a
   ficha de `exportar`. */
async function lerPlano(receita) {
  let cru;
  try {
    const modulo = await importarReceita(receita);
    cru = modulo.PLANO ?? receitaDoModulo(modulo)?.PLANO;
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `a receita não importa (${primeiraLinha(erro?.message ?? erro)})` }; }
  if (cru === undefined || cru === null) return { plano: null, ordem: [], destino: null, defeito: 'a receita não declara o PLANO' };
  try {
    const { destino = null, ...resto } = cru;
    const plano = normalizarPlanoDeModelagem(resto);
    return { plano, ordem: cru.partes.map((p) => p.nome.trim()), destino, defeito: null };
  } catch (erro) { return { plano: null, ordem: [], destino: null, defeito: `o PLANO está incompleto (${primeiraLinha(erro.message)})` }; }
}

/* Os fatos de uma receita e das rodadas dela. `instancias` são as da montagem que a citam, e vazia na peça avulsa. */
async function lerUnidade(ref, receita, instancias) {
  const unidade = { ref, receita, instancias };
  if (!receita) return unidade;
  const pasta = dirname(receita);
  const pastaRodadas = join(pasta, 'rodadas');
  const rodadas = lerRodadas(ref, { pasta: pastaRodadas });
  const fontes = impressaoDasFontes(receita);
  const ultima = rodadas.at(-1) ?? null;
  /* a rodada de antes de `receita.fontes` só guardou a impressão do texto do receita.js */
  const deHoje = ultima?.receita?.fontes || !fontes.composta ? fontes.sha256 : impressaoDoTexto(receita);
  return {
    ...unidade, pasta, pastaRodadas, rodadas, ultima,
    ...await lerPlano(receita),
    impressao: fontes.sha256,
    igualADaRodada: Boolean(ultima) && (ultima.receita?.fontes ?? ultima.receita?.sha256) === deHoje,
    declaracao: lerDeclaracaoSemRodada(pastaRodadas, fontes.sha256, { agora: SEM_RELOGIO }),
    paradas: decisaoSobreAsParadas(ref, { pasta: pastaRodadas }),
    decisoes: lerDecisoesDaPessoa(ref, { pasta: pastaRodadas }),
  };
}

function impressaoDoTexto(arquivo) { return `sha256:${createHash('sha256').update(readFileSync(arquivo, 'utf8')).digest('hex')}`; }

/** Os fatos gravados da peça, lidos uma vez, sobre os quais as regras respondem. */
export async function lerFatos(peca, { raiz = REPO } = {}) {
  if (!NOME_DE_PECA.test(peca ?? '')) throw new Error(`'${peca}' não é nome de peça; esperado o nome da pasta em procedural/pecas/, em minúsculas, dígitos e hífen, como garrafa-de-vidro. A parte se lê pela peça dela.`);
  const pasta = join(raiz, 'procedural/pecas', peca);
  const fatos = { peca, raiz, pasta, existe: ehPasta(pasta), montagem: null, unidades: [], aceites: new Map() };
  if (!fatos.existe) return fatos;
  fatos.alinhamento = lerAlinhamento(pasta);
  fatos.referencias = lerReferencias(pasta);
  fatos.pastaDasReferencias = pastaDasReferencias(pasta);
  fatos.papeis = papeisDasReferencias(fatos.pastaDasReferencias);
  const receitaDe = (ref) => { try { return resolverCaminhoReceita(ref, { raiz }); } catch { return null; } };
  if (existsSync(join(pasta, 'montagem.json')) && ehPasta(join(pasta, 'partes'))) {
    fatos.montagem = lerJson(join(pasta, 'montagem.json'), raiz);
    const registro = join(pasta, 'montagem.etapas.json');
    if (existsSync(registro)) fatos.aceites = aceitesVigentes(lerJson(registro, raiz));
    /* a ordem das `etapas`, e depois as instâncias que elas não citam */
    const instancias = (fatos.montagem.instancias ?? []).filter((i) => i?.alvo?.tipo === 'peca');
    const etapas = fatos.montagem.etapas ?? [];
    const naOrdem = [...etapas.flatMap((id) => instancias.filter((i) => i.id === id)), ...instancias.filter((i) => !etapas.includes(i.id))];
    for (const ref of new Set(naOrdem.map((i) => i.alvo.ref))) {
      fatos.unidades.push(await lerUnidade(ref, receitaDe(ref), naOrdem.filter((i) => i.alvo.ref === ref).map((i) => i.id)));
    }
  } else if (existsSync(join(pasta, 'receita.js'))) {
    fatos.unidades.push(await lerUnidade(peca, join(pasta, 'receita.js'), []));
  }
  return fatos;
}

/* ---- as regras: cada uma devolve `{ lugar, foco?, parte?, falta }` quando casa, e null quando não ---- */

const naPeca = (lugar, falta) => ({ lugar, falta });
const naUnidade = (lugar, u, falta, parte = null) => ({ lugar, foco: u.ref, parte, falta });
/* A regra que se aplica a cada parte, na ordem da montagem, ou à receita única. */
const porUnidade = (casa) => (f) => { for (const u of f.unidades) { const r = casa(u, f); if (r) return r; } return null; };
const aceita = (u, f) => u.instancias.some((i) => f.aceites.has(i));
const defeituosa = (u) => u.ultima?.veredito?.defeitos ?? [];
const fechou = (u) => Boolean(u.ultima?.medidas.passou && u.ultima.veredito && rodadaFechou(u.ultima.veredito).fechou);
const acaoDasRodadas = (u) => proximaAcao(u.rodadas, u.paradas);

function contradicao(f) {
  for (const u of f.unidades) {
    if (!u.receita) return naUnidade('situacao-irregular', u, `a receita de ${u.ref}, que o montagem.json cita e não existe`);
    if (u.rodadas.length && !f.alinhamento.aceite) {
      return naUnidade('situacao-irregular', u, `o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md: há ${u.rodadas.length} rodada(s) gravada(s) sem ele`);
    }
    if (u.declaracao && !u.declaracao.valida) return naUnidade('situacao-irregular', u, `um ${ARQUIVO_SEM_RODADA} que valha para a receita de hoje: ${u.declaracao.problema}`);
  }
  return null;
}

function semPlano(f) {
  if (!f.existe) return naPeca('alinhar', `a pasta procedural/pecas/${f.peca}, com a receita e o PLANO; se a peça já existe, confira o nome`);
  if (!f.unidades.length) return naPeca('alinhar', 'o receita.js com o PLANO');
  const u = f.unidades.find((x) => !x.plano);
  return u ? naUnidade('alinhar', u, `o PLANO completo: ${u.defeito}`) : null;
}

const semAceite = (f) => (f.alinhamento.aceite ? null : naPeca('alinhar', 'o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md; o PLANO está pronto'));

function semPrancha(f) {
  const nomes = ehPasta(f.pastaDasReferencias) ? readdirSync(f.pastaDasReferencias) : [];
  const imagem = Object.keys(f.papeis).find((img) => f.papeis[img].papel === 'principal' && !['svg', 'png'].some((e) => nomes.includes(`${img}.prancha.${e}`)));
  return imagem ? naPeca('referencia', `a prancha da referência principal ${imagem} (${imagem}.prancha.svg ou .png nas referências)`) : null;
}

function escolhaEmAberto(f) {
  for (const nome of nomesDe(f.pastaDasReferencias, '.esboco.json')) {
    const esboco = lerJson(join(f.pastaDasReferencias, nome), f.raiz);
    if (esboco?.emAberto === true && !esboco.escolha) return naPeca('escolher-forma', `a escolha da pessoa, no campo "escolha" de ${nome}`);
  }
  return null;
}

function ajusteSolto(u, f) {
  for (const nome of nomesDe(join(u.pastaRodadas, 'ajustes'), '.json')) {
    if (!IMPRESSAO.test(lerJson(join(u.pastaRodadas, 'ajustes', nome), f.raiz)?.absorvidoPor ?? '')) {
      return naUnidade('absorver-ajuste', u, `o ajuste rodadas/ajustes/${nome} na receita, com o hash dela no campo "absorvidoPor"`);
    }
  }
  return null;
}

function semJulgamento(u) {
  if (u.igualADaRodada || u.declaracao?.valida) return null;
  return naUnidade('criticar', u, u.ultima ? `a rodada da receita de hoje: ela mudou desde a rodada ${u.ultima.numero}, a última gravada` : 'a primeira rodada da receita, com o veredito do crítico');
}

function parada(u) {
  const { acao, motivo } = acaoDasRodadas(u);
  return acao === 'parar-limite' || acao === 'parar-sem-convergencia' ? naUnidade('decidir', u, `a decisão da pessoa sobre a parada do laço: ${motivo}`) : null;
}

function parteAberta(u) {
  if (!u.ultima) return null;
  const comDefeito = defeituosa(u).map((d) => d.parte);
  const entregues = new Set((u.ultima.partes ?? []).map((p) => p.nome));
  /* a ordem é a do PLANO; o defeito num nome que o PLANO não tem vem por último */
  for (const parte of [...u.ordem, ...comDefeito]) {
    const quantos = comDefeito.filter((p) => p === parte).length;
    if (quantos) return naUnidade('modelar-parte', u, `a correção de ${quantos} defeito(s) que a rodada ${u.ultima.numero} aponta na parte`, parte);
    if (!entregues.has(parte)) return naUnidade('modelar-parte', u, `a parte nas partes da rodada ${u.ultima.numero}, a última`, parte);
  }
  return null;
}

function semDecisao(u, f) {
  if (!fechou(u) || aceita(u, f) || u.decisoes.some((d) => d.rodada === u.ultima.numero)) return null;
  const onde = u.instancias.length ? `npm run etapas -- procedural/pecas/${f.peca}/montagem.json --fixar ${u.instancias[0]} --por "<quem, data: palavras>"` : comandoDaDecisao(u.ref, u.ultima.numero);
  return naUnidade('decidir', u, `a decisão da pessoa sobre a forma da rodada ${u.ultima.numero}, gravada por ${onde}`);
}

function semAceiteDeInstancia(f) {
  for (const u of f.montagem ? f.unidades : []) {
    const instancia = u.instancias.find((i) => !f.aceites.has(i));
    if (instancia) return naUnidade('montar', u, `o aceite da instância ${instancia} em montagem.etapas.json`);
  }
  return null;
}

function semArquivo(u) {
  if (!u.destino) return null;
  const { formato, caminho } = u.destino;
  if (typeof caminho !== 'string' || !caminho) throw new Error(`${u.ref}: o destino do PLANO recebeu ${JSON.stringify(u.destino)}; esperado { formato, caminho }, com o caminho relativo à pasta da peça.`);
  return existsSync(resolve(u.pasta, caminho)) ? null : naUnidade('exportar', u, `o arquivo ${caminho} (${formato}), que o destino do PLANO declara`);
}

/** As regras do mapa, na ordem: a posição na lista, a partir de 1, é o número da regra. */
export const REGRAS = Object.freeze([
  contradicao, semPlano, semAceite, semPrancha, escolhaEmAberto,
  /* 6 a 10, por parte */ ajusteSolto, semJulgamento, parada, parteAberta, semDecisao,
  semAceiteDeInstancia, porUnidade(semArquivo), () => naPeca('fechada', 'nada; uma decisão nova da pessoa reabre a peça'),
]);
const DA_PARTE = Object.freeze({ de: 6, ate: 10 });

function semRegra(u) {
  return u.ultima && !fechou(u) && !u.declaracao?.valida
    ? naUnidade('situacao-irregular', u, `uma regra do mapa para a rodada ${u.ultima.numero}, que não fechou e não aponta defeito: ${acaoDasRodadas(u).motivo}`) : null;
}

/** O lugar pelos fatos já lidos: `{ peca, lugar, regra, foco, parte, falta }`, com `regra` nula no fato que o mapa não cobre. */
export function lugarDosFatos(f) {
  const resposta = (regra, r) => ({ peca: f.peca, lugar: r.lugar, regra, foco: r.foco ?? f.peca, parte: r.parte ?? null, falta: r.falta });
  const primeira = (de, ate, ...args) => {
    for (let n = de; n <= ate; n += 1) { const r = REGRAS[n - 1](...args); if (r) return resposta(n, r); }
    return null;
  };
  const daRaiz = primeira(1, DA_PARTE.de - 1, f);
  if (daRaiz) return daRaiz;
  /* cada parte passa pelas regras dela antes da seguinte: vale o primeiro lugar que não é `fechada` */
  for (const u of f.unidades) {
    const daParte = primeira(DA_PARTE.de, DA_PARTE.ate, u, f);
    if (daParte) return daParte;
    const irregular = semRegra(u);
    if (irregular) return resposta(null, irregular);
  }
  return primeira(DA_PARTE.ate + 1, REGRAS.length, f);
}

/* ---- as duas janelas ---- */

const lista = (itens) => itens.map((i) => `- ${i}`).join('\n');

/** O estado do foco, sempre as mesmas linhas na mesma ordem. */
export function estadoDoFoco(f, lugar) {
  const linhas = [`peça: \`${f.peca}\`; foco: \`${lugar.foco}\`${lugar.parte ? `, parte \`${lugar.parte}\`` : ''}`];
  if (!f.existe) return lista([...linhas, `pasta: \`procedural/pecas/${f.peca}/\` não existe`]);
  const u = f.unidades.find((x) => x.ref === lugar.foco) ?? f.unidades[0];
  linhas.push(`receita: ${u?.receita ? `\`${relative(f.raiz, u.receita).split(sep).join('/')}\`` : 'falta'}`);
  linhas.push(`PLANO: ${u?.plano ? `completo, com ${u.ordem.length} parte(s)` : u?.defeito ?? 'falta'}`);
  if (u?.plano) {
    const semTecnicas = u.ordem.filter((nome) => !u.plano.partes.find((p) => p.nome === nome).tecnicas);
    linhas.push(`partes sem o campo \`tecnicas\`: ${semTecnicas.length ? semTecnicas.map((n) => `\`${n}\``).join(', ') : 'nenhuma'}`);
  }
  const a = f.alinhamento;
  linhas.push(`\`ALINHAMENTO.md\`: ${!existsSync(join(f.pasta, 'ALINHAMENTO.md')) ? 'não existe' : a.feito ? 'com as medidas e as partes' : `falta ${a.falta.join(' e ')}`}`);
  linhas.push(`aceite da pessoa: ${a.aceite ? 'gravado' : 'falta'}`);
  linhas.push(`referências: ${f.referencias.imagens} imagem(ns), ${f.referencias.contornos} contorno(s), ${f.referencias.pranchas} arquivo(s) de prancha`);
  const abertas = a.aceite ? [] : a.decisoes ?? [];
  linhas.push(`escolhas que dependem da pessoa: ${abertas.length || 'nenhuma escrita'}`);
  return lista([...linhas, ...abertas.map((d, i) => `escolha ${i + 1}: ${d}`)]);
}

/** As decisões da pessoa que valem para o foco, nas palavras gravadas; a substituída não entra. */
export function decisoesEmVigor(f, lugar) {
  const u = f.unidades.find((x) => x.ref === lugar.foco) ?? f.unidades[0];
  const decisoes = [];
  if (f.alinhamento?.aceite) decisoes.push(`aceite do alinhamento: ${f.alinhamento.aceite.texto}`);
  for (const d of u?.decisoes ?? []) decisoes.push(`rodada ${d.rodada}: ${d.decisao}`);
  if (u?.paradas?.por) decisoes.push(`limite do laço: ${u.paradas.por}`);
  if (u?.declaracao?.valida) decisoes.push(`receita sem rodada: ${u.declaracao.por}`);
  for (const i of u?.instancias ?? []) {
    const a = f.aceites.get(i);
    if (a) decisoes.push(`aceite da instância ${i}: ${[a.por, a.observacao].filter(Boolean).join('; ')}`);
  }
  return lista(decisoes.length ? decisoes : ['nenhuma decisão da pessoa gravada para este foco']);
}

/* ---- a resposta ---- */

/** A primeira linha: o lugar, a regra, o foco e o fato que falta. */
export function linhaDoLugar(l) {
  return `lugar: ${l.lugar} (${l.regra === null ? 'sem regra no mapa' : `regra ${l.regra}`}); foco: ${l.foco}${l.parte ? `, parte ${l.parte}` : ''}; falta: ${l.falta}`;
}

/** O lugar da peça com a ficha: `{ formato, versao, peca, papel, lugar, regra, foco, parte, falta, roteiro, ficha }`, com `ficha` nula quando não há. */
export async function lugarDaPeca(peca, { raiz = REPO, papel = 'quem-conduz' } = {}) {
  if (!PAPEIS.includes(papel)) throw new Error(`--papel recebeu '${papel}'; esperado um de: ${PAPEIS.join(', ')}.`);
  const fatos = await lerFatos(peca, { raiz });
  const lugar = lugarDosFatos(fatos);
  const daEtapa = FICHAS[lugar.lugar];
  let ficha = null;
  let semFicha = null;
  const roteiro = ROTEIRO_DO_LUGAR[lugar.lugar];
  if (!daEtapa) semFicha = `a ficha de ${lugar.lugar} ainda não existe; o comando de hoje que serve é npm run comecar -- ${roteiro}`;
  else if (!daEtapa.papeis.includes(papel)) semFicha = `a etapa ${lugar.lugar} não serve o papel ${papel}; a ficha dela é de ${daEtapa.papeis.join(', ')}`;
  else {
    const arquivo = `${PASTA_DAS_FICHAS}/${FICHA_DA_REGRA[lugar.regra] ?? daEtapa.arquivo}`;
    /* a função no lugar do texto: `$&` nas palavras da pessoa não é padrão de troca */
    const texto = readFileSync(join(REPO, arquivo), 'utf8')
      .replace(JANELAS.estado, () => estadoDoFoco(fatos, lugar)).replace(JANELAS.decisoes, () => decisoesEmVigor(fatos, lugar));
    ficha = { arquivo, texto };
  }
  return { formato: 'modelar.lugar', versao: 1, papel, ...lugar, roteiro, ficha, semFicha };
}

export const emTexto = (l) => (l.ficha ? `${linhaDoLugar(l)}\n\n${l.ficha.texto.trimEnd()}` : `${linhaDoLugar(l)}\n${l.semFicha}`);

const AJUDA = `npm run lugar -- <peça> [--papel=<papel>] [--json]   (node tools/cerebro/lugar.mjs)
Diz em que lugar do mapa do Cérebro a peça está e entrega a ficha dele. A primeira linha traz o lugar, a regra que casou, o foco e o
fato que falta. Só lê os fatos gravados na pasta da peça; não mede nem grava.

  <peça>     o nome da pasta em procedural/pecas/ (garrafa-de-vidro); a parte se lê pela peça dela
  --papel    quem recebe a ficha: ${PAPEIS.join(', ')} (padrão quem-conduz)
  --json     a mesma resposta em JSON
  --ajuda    este texto`;

/** A linha de comando: devolve `{ codigo, texto }` sem sair do processo. */
export async function rodar(argv, { raiz = REPO } = {}) {
  try {
    const lido = lerArgumentos(argv, { opcoes: ['papel'], bandeiras: ['json', 'ajuda'], posicional: { nome: 'a peça', obrigatorio: false } });
    if (lido.bandeira('ajuda')) return { codigo: 0, texto: AJUDA };
    if (!lido.posicional) return { codigo: 2, texto: `lugar: diga a peça.\n${AJUDA}` };
    const l = await lugarDaPeca(lido.posicional, { raiz, papel: lido.opcao('papel', 'quem-conduz') });
    return { codigo: 0, texto: lido.bandeira('json') ? JSON.stringify(l, null, 2) : emTexto(l) };
  } catch (erro) { return { codigo: 2, texto: `lugar: ${erro.message}` }; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { codigo, texto } = await rodar(process.argv.slice(2));
  (codigo === 0 ? console.log : console.error)(texto);
  process.exitCode = codigo;
}
