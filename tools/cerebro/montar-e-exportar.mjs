/* montar-e-exportar.mjs — o que o lugar lê e escreve nas etapas `montar` e `exportar` e nas bordas.
 *
 * Cada `ponto` diz em que passo da etapa a peça está, só pelos arquivos dela, e a ficha sai com a seção desse passo. Nada aqui mede: se a peça
 * que mudou continua com a mesma forma, quem diz é `npm run etapas -- <montagem> --auditar --gravar`, que grava a resposta. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { proximaAcao } from '../../src/autoria/laco-de-modelagem.js';
import { aceitesQueMudaram, arquivoDaConferencia, arquivoDasArticulacoes, fontesDaMontagem, fontesDoAceite, juntasSemDeclaracao, lerArticulacoes } from '../modelar/fontes-do-aceite.mjs';
import { ARQUIVO_SEM_RODADA } from '../modelar/fluxo-do-objeto.mjs';
import { comandoDaDecisao } from '../modelar/leitura-das-rodadas.mjs';

const cita = (nomes) => nomes.map((n) => `\`${n}\``).join(', ');
const lista = (itens) => itens.map((i) => `- ${i}`).join('\n');
const doRepo = (f, caminho) => relative(f.raiz, caminho).split(sep).join('/');
const montagemDe = (f) => join(f.pasta, 'montagem.json');

/** O que a montagem gravou, para `lerFatos`: tira de `f.aceites` o aceite de uma receita que mudou, que não vale para a de hoje. */
export function lerMontagemConferida(f, registro, lerJson) {
  f.articulacoes = lerArticulacoes(montagemDe(f));
  const impressoes = new Map(f.unidades.map((u) => [u.ref, u.impressao ?? null]));
  f.impressoes = impressoes;
  f.fontesDoConjunto = fontesDaMontagem(f.montagem, f.articulacoes, impressoes);
  const arquivo = arquivoDaConferencia(montagemDe(f));
  const conferencia = existsSync(arquivo) ? lerJson(arquivo) : null;
  const { mudou, comFontes } = registro ? aceitesQueMudaram(f.montagem, registro, f.aceites, impressoes, conferencia) : { mudou: new Map(), comFontes: false };
  f.mudouDepoisDoAceite = mudou;
  f.auditada = !comFontes || conferencia?.auditoria?.fontes === f.fontesDoConjunto;
  f.auditoria = conferencia?.auditoria ?? null;
  f.aceitesVelhos = new Map([...f.aceites].filter(([i]) => mudou.get(i) === 'receita'));
  for (const i of f.aceitesVelhos.keys()) f.aceites.delete(i);
}

/* ---- montar ---- */

/** O ponto da etapa `montar`: `{ passo, instancia, u, falta }`, ou null quando não há o que fazer nela. Vale a primeira instância na ordem das etapas. */
export function pontoDeMontar(f) {
  if (!f.montagem) return null;
  const ordem = f.montagem.etapas ?? [];
  const todas = f.unidades.flatMap((u) => u.instancias.map((instancia) => ({ instancia, u })));
  const naOrdem = [...ordem.flatMap((id) => todas.filter((x) => x.instancia === id)), ...todas.filter((x) => !ordem.includes(x.instancia))];
  for (const x of naOrdem) {
    const mudou = f.mudouDepoisDoAceite?.get(x.instancia);
    if (mudou) return { ...x, passo: 'a peça que mudou', falta: `conferir o encaixe da instância ${x.instancia}: ${mudou === 'receita' ? 'a receita dela' : 'a peça em que ela se apoia, ou o lugar dela no montagem.json,'} mudou depois do aceite` };
    if (!f.aceites.has(x.instancia)) return { ...x, passo: 'a peça a fixar', falta: `o aceite do encaixe da instância ${x.instancia} em montagem.etapas.json` };
  }
  if (f.auditada) return null;
  return { passo: 'a auditoria', instancia: null, u: null, falta: `a auditoria do conjunto de hoje em montagem.conferencia.json: toda peça está fixa${f.auditoria ? ', e algo mudou depois da última' : ''}` };
}

export function estadoDeMontar(f, ponto, { vizinhas }) {
  const estadoDe = (i) => ({ receita: 'mudou depois do aceite', encaixe: 'aceita, e a vizinha ou o lugar dela mudou depois' })[f.mudouDepoisDoAceite.get(i)] ?? (f.aceites.has(i) ? 'aceita' : 'à espera do aceite');
  const linhas = [
    `objeto: \`${f.peca}\`; ponto: ${ponto.passo}${ponto.instancia ? `, instância \`${ponto.instancia}\` (\`${ponto.u.ref}\`)` : ''}`,
    `o que trouxe aqui: falta ${ponto.falta}`,
    ...(f.montagem.etapas ?? []).map((i, n) => `peça ${n + 1}, \`${i}\`: ${estadoDe(i)}`),
  ];
  const semDeclaracao = juntasSemDeclaracao(textoDe(join(f.pasta, 'ALINHAMENTO.md')), f.articulacoes);
  linhas.push(`juntas que se movem, em \`${doRepo(f, arquivoDasArticulacoes(montagemDe(f)))}\`: ${f.articulacoes.length ? f.articulacoes.map((a) => `\`${a.id}\`, de ${a.curso?.minimo} a ${a.curso?.maximo} ${a.unidade}`).join('; ') : 'nenhuma'}`);
  if (semDeclaracao.length) linhas.push(`a tabela de juntas diz que se move e ninguém declarou: ${cita(semDeclaracao)}`);
  const velho = ponto.instancia && f.aceitesVelhos.get(ponto.instancia);
  if (velho) linhas.push(`o aceite de antes da mudança: ${velho.por}`);
  return [lista(linhas), ...(ponto.u ? vizinhas(ponto.u) : [])].join('\n\n');
}
const textoDe = (arquivo) => (existsSync(arquivo) ? readFileSync(arquivo, 'utf8') : '');

/* O comando que fixa, com `--aceite-humano` quando o crítico não fechou a peça: sem ele o comando recusa, mesmo com a decisão da pessoa gravada. */
function comandoDeFixar(f, { instancia, u }) {
  const fechou = proximaAcao(u.rodadas, u.paradas).acao === 'parar-fechou' && Boolean(u.rodadas.at(-1)?.notaDePassagem);
  return `npm run etapas -- ${doRepo(f, montagemDe(f))} --fixar ${instancia}${fechou ? '' : ' --aceite-humano'} --por "<quem>, <AAAA-MM-DD>: <palavras>"`;
}

/* ---- exportar ---- */

export const arquivoDaExportacao = (u) => join(u.pasta, 'exportacao.json');
/* A peça de montagem leva também as fontes do encaixe: um vínculo muda a medida dela sem que a receita mude, e o arquivo de antes fica errado. */
export const fontesDoDestino = (u, f) => (u.destino.oQue === 'objeto' ? f.fontesDoConjunto
  : f.montagem ? [u.impressao, ...u.instancias.map((i) => fontesDoAceite(f.montagem, i, f.impressoes)?.encaixe)].join(' ') : u.impressao);

/** O fato que falta ao destino da receita, ou null: o arquivo é gerado e o git o ignora, então o que vale é o registro da exportação da receita de hoje. */
export function faltaExportar(u, f, lerJson) {
  if (!u.destino) return null;
  const arquivo = arquivoDaExportacao(u);
  const gravada = existsSync(arquivo) ? lerJson(arquivo) : null;
  if (gravada && gravada.fontes === fontesDoDestino(u, f) && JSON.stringify(gravada.destino) === JSON.stringify(u.destino)) return null;
  return `o arquivo ${u.destino.caminho} (${u.destino.formato}), que o destino do PLANO declara${gravada ? ': a receita, o encaixe ou o destino mudou depois da última exportação' : ''}`;
}

const DO_FORMATO = Object.freeze({
  step: 'STEP facetado, para programa de CAD: um corpo fechado por pedaço de cada parte. As faces curvas saem em facetas.',
  obj: 'OBJ, para quem recebe a malha com o nome de cada parte.',
  glb: 'glTF binário, para visualizador ou motor de jogo: uma malha por parte, ou por peça no objeto montado, com os materiais, em metro e com y para cima.',
  ficha: 'a ficha do objeto e a malha dela, para a simulação mecatrônica. O objeto precisa do `ponte.json`, e o comando diz o que falta nele.',
});

export function estadoDeExportar(f, lugar) {
  const u = f.unidades.find((x) => x.ref === lugar.foco);
  const { formato, caminho, oQue, unidade } = u.destino;
  return lista([
    `peça: \`${f.peca}\`; foco: \`${u.ref}\``,
    `o que trouxe aqui: falta ${lugar.falta}`,
    `destino declarado: ${DO_FORMATO[formato]}`,
    `o que sai: ${oQue === 'objeto' ? 'o objeto montado inteiro' : f.montagem ? 'só esta peça, na origem dela' : 'a peça inteira'}${unidade ? `, em ${unidade}` : ''}`,
    `onde: \`${doRepo(f, join(u.pasta, caminho))}\``,
  ]);
}

/* ---- fechada ---- */

export function estadoDaFechada(f) {
  return lista([
    `peça: \`${f.peca}\``,
    ...f.unidades.map((u) => `\`${u.ref}\`: ${!declarada(u) ? `${u.rodadas.length} rodada(s) gravada(s)` : 'sem rodada, por declaração da pessoa'}${u.destino ? `; exportada para \`${u.destino.caminho}\`` : ''}`),
    ...(f.montagem ? [`conjunto: toda peça aceita${f.auditoria && f.auditada ? ' e auditado' : ''}`] : []),
  ]);
}

/* A receita de hoje segue sem rodada por declaração da pessoa. */
const declarada = (u) => Boolean(u.declaracao?.valida) && !u.igualADaRodada;
/* O comando que grava a mudança pedida em cada receita. Na declarada sem rodada o pedido vai para a própria declaração, sem `--rodada`. */
function comandoDeMudar(u) {
  const comando = declarada(u) ? comandoDaDecisao(u.ref, '').replace(/ --rodada $/, '') : comandoDaDecisao(u.ref, u.ultima.numero);
  const decidida = declarada(u) ? Boolean(u.declaracao.decisao) : u.decisoes.some((d) => d.rodada === u.ultima.numero);
  return `\`${comando.replace(/--efeito=\S+/, '--efeito=muda')}${decidida ? ' --substituir' : ''}\``;
}
const comandosDeMudar = (f) => lista(f.unidades.map((u) => (f.montagem ? `\`${u.ref}\`: ${comandoDeMudar(u)}` : comandoDeMudar(u))));

/* ---- as bordas ---- */

/** O ponto da situação irregular: `{ passo, u, falta }`, ou null. O arquivo ilegível vem de `ilegiveisDe`, que o lugar chama quando a leitura falha. */
export function pontoIrregular(f) {
  if (f.ilegiveis?.length) return { passo: 'arquivo que não se lê', u: null, falta: `um JSON que se leia em ${f.ilegiveis.map((x) => `${x.arquivo} (${x.motivo})`).join('; ')}` };
  for (const u of f.unidades.filter((x) => x.receita)) {
    if (u.rodadas.length && !f.alinhamento.aceite && !f.gerador) return { passo: 'rodada sem o aceite do alinhamento', u, falta: `o aceite da pessoa ao alinhamento, na seção "Aceite" do ALINHAMENTO.md: há ${u.rodadas.length} rodada(s) gravada(s) sem ele${f.foraDoGerador ? `; ${f.foraDoGerador}` : ''}` };
    if (u.declaracao && !u.declaracao.valida && !u.declaracao.velha) return { passo: 'declaração mal escrita', u, falta: `um ${ARQUIVO_SEM_RODADA} bem escrito: ${u.declaracao.problema}` };
    if (u.destino?.oQue === 'objeto' && !f.montagem) return { passo: 'destino de objeto sem montagem', u, falta: 'o montagem.json: o destino do PLANO pede o objeto inteiro, e a pasta tem uma peça só' };
  }
  return null;
}

/** Os JSON da pasta que não se leem: `[{ arquivo, motivo }]`, com o caminho a partir da raiz. */
export function ilegiveisDe(pasta, raiz) {
  const nomes = readdirSync(pasta, { recursive: true }).map(String).filter((n) => n.endsWith('.json') && !n.split(sep).some((p) => p === 'node_modules' || p === 'exportacoes')).sort();
  return nomes.flatMap((n) => { try { JSON.parse(readFileSync(join(pasta, n), 'utf8')); return []; } catch (erro) { return [{ arquivo: relative(raiz, join(pasta, n)).split(sep).join('/'), motivo: String(erro.message).split('\n')[0] }]; } });
}

export function estadoIrregular(f, ponto) {
  const arquivos = f.ilegiveis?.map((x) => x.arquivo) ?? [{
    'rodada sem o aceite do alinhamento': join(f.pasta, 'ALINHAMENTO.md'), 'declaração mal escrita': join(ponto.u.pastaRodadas, ARQUIVO_SEM_RODADA), 'destino de objeto sem montagem': ponto.u.receita,
  }[ponto.passo]].map((a) => doRepo(f, a));
  return lista([`peça: \`${f.peca}\`${ponto.u ? `; foco: \`${ponto.u.ref}\`` : ''}`, `o que é irregular: ${ponto.passo}`, `arquivo: ${cita(arquivos)}`, `falta ${ponto.falta}`]);
}

/* ---- as janelas ---- */

/** O passo da ficha e as janelas próprias do lugar: `{ passo, janelas }`, com `janelas` por nome, ou null no lugar que não é daqui. */
export function daMontagemEDaExportacao(f, lugar, { vizinhas }) {
  if (lugar.lugar === 'montar') {
    const ponto = pontoDeMontar(f);
    return { passo: ponto.passo, janelas: { estado: () => estadoDeMontar(f, ponto, { vizinhas }), montagem: () => doRepo(f, montagemDe(f)), instancia: () => ponto.instancia, fixar: () => comandoDeFixar(f, ponto), mudar: () => comandoDeMudar(ponto.u) } };
  }
  if (lugar.lugar === 'exportar') return { passo: null, janelas: { estado: () => estadoDeExportar(f, lugar) } };
  if (lugar.lugar === 'fechada') return { passo: null, janelas: { estado: () => estadoDaFechada(f), mudar: () => comandosDeMudar(f) } };
  if (lugar.lugar === 'situacao-irregular') { const ponto = pontoIrregular(f); return { passo: ponto.passo, janelas: { estado: () => estadoIrregular(f, ponto) } }; }
  return null;
}
