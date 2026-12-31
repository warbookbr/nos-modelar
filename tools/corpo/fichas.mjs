/* fichas.mjs — as fichas salvas de `procedural/familias/corpo/personagens/`: mostra, grava com o sha256 da malha, das cores e da imagem pintada, e confere que o
   gerador ainda faz as mesmas. O arquivo salvo é a origem de si mesmo: `guardar` nunca o troca pelo catálogo. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FICHAS } from '../../procedural/familias/corpo/camadas.js';
import { defeitoDosAceites, lerAceite } from '../../procedural/nucleo/aceite.js';
import { conferirVersoes, versoesDaFicha } from '../../procedural/familias/corpo/conferencia.js';
import { ESQUELETO_DO_CORPO } from '../../procedural/familias/corpo/corpo.js';
import { prepararEsqueleto } from '../../procedural/familias/corpo/medidas.js';
import { VERSOES, malhaDaFicha, montar, resolver, serializar, serveDeId } from '../../procedural/familias/corpo/ficha.js';
import { medirRosto } from '../../procedural/familias/corpo/medidas-do-rosto.js';
import { pintarPersonagem } from '../../procedural/familias/corpo/pintor.js';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { clipesDoCorpo } from './biblioteca.mjs';

export const PASTA = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'procedural/familias/corpo/personagens');
export const nomesSalvos = (pasta = PASTA) => readdirSync(pasta).filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)).sort();
const ler = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
/* o nome é de um arquivo dentro da pasta: nada de caminho */
function arquivoDe(nome, pasta) {
  if (!serveDeId(nome)) throw new Error(`corpo: '${nome}' não serve de nome de ficha; use minúsculas, números e hífen`);
  if (!existsSync(pasta) || !statSync(pasta).isDirectory()) throw new Error(`corpo: a pasta de fichas '${pasta}' não existe`);
  return join(pasta, `${nome}.json`);
}

export function lerSalva(nome, pasta = PASTA) {
  const arquivo = arquivoDe(nome, pasta);
  if (!existsSync(arquivo)) throw new Error(`corpo: não há ficha salva '${nome}'; existem: ${nomesSalvos(pasta).join(', ')}`);
  return ler(arquivo);
}
/** A ficha de um nome salvo ou do caminho de um arquivo `.json`. */
export const lerFicha = (qual, pasta = PASTA) => (qual.endsWith('.json') ? ler(qual) : lerSalva(qual, pasta));

const sha = (x) => `sha256:${createHash('sha256').update(x).digest('hex')}`;
/** O sha256 dos vértices, faces, pesos, zonas e ângulos de sombreado. */
export const sha256DaMalha = ({ vertices, faces, pesos, zonas, vincos }) => sha(JSON.stringify([vertices, faces, pesos.map((p) => [...p]), zonas, vincos]));
export const shasDa = (ficha) => Object.fromEntries(Object.entries(VERSOES).map(([v, opcoes]) => [v, sha256DaMalha(malhaDaFicha(ficha, opcoes))]));
/* a forma parada: a malha sem os pesos, que são o que o movimento faz com ela */
export const repousoDa = (ficha) => Object.fromEntries(Object.entries(VERSOES).map(([v, opcoes]) => { const { vertices, faces, zonas, vincos } = malhaDaFicha(ficha, opcoes); return [v, sha(JSON.stringify([vertices, faces, zonas, vincos]))]; }));
export const shaDasCores = (ficha) => sha(JSON.stringify(Object.entries(montar(ficha).cores).sort()));
/** O sha256 do PNG da imagem pintada: o arquivo que vai ao jogo. */
export const shaDaImagem = (ficha) => sha(pngInteiro(pintarPersonagem(ficha)));
const shasDeTudo = (ficha) => ({ malha: shasDa(ficha), cores: shaDasCores(ficha), imagem: shaDaImagem(ficha), repouso: repousoDa(ficha) });
/* o que mudou entre a ficha gravada e a de agora: as versões da malha, as cores e a imagem */
const diferencas = (gravada, agora) => [...Object.keys(VERSOES).filter((v) => gravada.malha?.[v] !== agora.malha[v]), ...['cores', 'imagem'].filter((c) => gravada[c] !== agora[c])];
const JULGADA = ['escolhida', 'aprovada'];
/** O que se diz a quem tem ficha julgada de antes do `repouso` e quer levá-la a um gerador de peso novo. */
export const COMO_GRAVAR_O_REPOUSO = 'grave-o com o gerador antigo: no commit anterior à mudança rode guardar sem --aceite, e só então --aceite no gerador novo';
/** O que da forma julgada deixou de ser igual, contra o que foi gravado com ela. Sem `repouso` gravado, só a malha idêntica em todas as versões o prova. */
export const formaQueMudou = (gravada, agora) => [
  ...(gravada.repouso ? Object.keys(VERSOES).filter((v) => gravada.repouso[v] !== agora.repouso[v]).map((v) => `repouso de ${v}`)
    : Object.keys(VERSOES).every((v) => gravada.malha?.[v] === agora.malha[v]) ? [] : [`o repouso, que não estava gravado (${COMO_GRAVAR_O_REPOUSO})`]),
  ...['cores', 'imagem'].filter((c) => gravada[c] !== agora[c]),
];
/** A lista de aceites com este acrescido, preso à malha que a pessoa viu mudar, de `de` para `para`. */
export function comAceite(aceites, dito, de, para) {
  if (Object.keys(VERSOES).every((v) => de[v] === para[v])) throw new Error('aceite: nada mudou no movimento, e não há o que aceitar');
  const lista = [...(aceites ?? []), { ...dito, de: { ...de }, para: { ...para } }];
  const defeito = defeitoDosAceites(lista, para); if (defeito) throw new Error(`aceite: ${defeito}`);
  return lista;
}
const semAprovacao = ({ aprovacao: _, aceites: __, ...ficha }) => ({ ...ficha, forma: 'sem-aprovacao' });
/* os movimentos do corpo, resolvidos uma vez */
let movimentos = null;
/* a mesma pessoa nos mesmos movimentos dá a mesma conferência, e `guardar` seguido de `conferir` não a mede duas vezes */
const conferidas = new Map();
function conferida(ficha) {
  movimentos ??= clipesDoCorpo().map((r) => r.clipe); const chave = JSON.stringify([ficha.id, ficha.camadas, movimentos.map((c) => c.id)]);
  if (!conferidas.has(chave)) conferidas.set(chave, conferirVersoes(versoesDaFicha(ficha), prepararEsqueleto(ESQUELETO_DO_CORPO), { clipes: movimentos }));
  return conferidas.get(chave);
}
/* a conferência completa e as recusas dela, cada uma com a versão na frente */
function conferirInteira(ficha) {
  const feita = conferida(ficha);
  const de = (campo) => feita.versoes.flatMap((v) => v[campo].map((q) => `${v.nome}: ${q}`));
  return { recusas: de('recusas'), aParte: de('aParte'), conferencia: feita };
}
const lista = (recusas) => `${recusas.slice(0, 12).join('\n  ')}${recusas.length > 12 ? `\n  e mais ${recusas.length - 12}` : ''}`;

/**
 * Grava a ficha resolvida com o sha256 de cada malha, o das cores, o da imagem e o do repouso, depois de conferi-la inteira. A origem é `de` (um arquivo, que vira
 * personagem novo com o nome dado), ou o arquivo salvo, ou, na falta dele, a ficha curta de `camadas.js`. A escolhida ou a aprovada que muda de malha, de cor ou
 * de imagem pede `substituir` e volta a `sem-aprovacao`; gravar a imagem onde não havia não conta como mudança. Com `aceite`, muda só o movimento e a aprovação
 * fica. A aprovação é do id dela: a de outra ficha não passa. A @1 não tem selo, e a edição à mão do arquivo não é barrada.
 */
export function guardar(nome, { pasta = PASTA, de, substituir = false, aceite } = {}) {
  const arquivo = arquivoDe(nome, pasta); const salva = existsSync(arquivo) ? ler(arquivo) : null;
  let origem = de ? { ...semAprovacao(ler(de)), id: nome } : salva ?? (Object.hasOwn(FICHAS, nome) ? FICHAS[nome] : null);
  if (!origem) throw new Error(`corpo: não há ficha '${nome}' salva nem no catálogo; para um personagem novo, dê o arquivo de origem (--de=<arquivo>)`);
  if (origem.id !== nome) throw new Error(`corpo: o arquivo é '${nome}', e a ficha diz id '${origem.id}'`);
  const dito = aceite === undefined ? null : lerAceite(aceite);
  if (dito && (de !== undefined || !JULGADA.includes(salva?.forma))) throw new Error(`corpo: '${nome}' não tem aprovação a manter; --aceite vale só para a ficha salva escolhida ou aprovada`);
  const invalida = !JULGADA.includes(origem.forma) ? null
    : origem.aprovacao?.id !== nome ? `o registro da aprovação é ${origem.aprovacao ? `de '${origem.aprovacao.id}'` : 'nenhum'}, e ela não passa de uma ficha a outra`
      : origem.aceites === undefined ? null : defeitoDosAceites(origem.aceites, origem.malha);
  if (invalida && (dito || !substituir)) throw new Error(`corpo: '${nome}' diz ${origem.forma}, mas ${invalida}${dito ? '' : '; para gravar sem a aprovação, use --substituir'}`);
  let aviso = null;
  if (invalida) { aviso = `'${nome}' voltou a sem-aprovacao: ${invalida}`; origem = semAprovacao(origem); }
  const { malha: _, cores: __, imagem: ___, repouso: ____, aceites, ...semSha } = origem; let ficha = resolver(semSha);
  const { recusas, aParte, conferencia } = conferirInteira(ficha); if (recusas.length) throw new Error(`corpo: '${nome}' não passa na conferência (${recusas.length}):\n  ${lista(recusas)}`);
  const agora = shasDeTudo(ficha);
  /* o que vale contra é o gravado: no arquivo que vai ser escrito, e não no de origem */
  const mudou = salva ? diferencas(salva, agora).filter((c) => c !== 'imagem' || salva.imagem) : [...Object.keys(VERSOES), 'cores', 'imagem'];
  const cai = (por) => { aviso = `${por}; '${nome}' voltou a sem-aprovacao e a pessoa precisa ver de novo`; ficha = semAprovacao(ficha); };
  let ditos = aceites;
  if (dito) {
    const outraForma = formaQueMudou(salva, agora);
    if (!outraForma.length) ditos = comAceite(aceites, dito, salva.malha, agora.malha);
    else if (!substituir) throw new Error(`corpo: '${nome}' está ${salva.forma} e mudou ${outraForma.join(', ')}, o que o aceite de movimento não cobre; para sobrescrever sem a aprovação, use --substituir`);
    else cai(`o aceite não vale: mudou ${outraForma.join(', ')}`);
  } else if (salva && mudou.length && JULGADA.includes(salva.forma) && !invalida) {
    if (!substituir) throw new Error(`corpo: '${nome}' está ${salva.forma} e mudaria em ${mudou.join(', ')}; para sobrescrever, use --substituir${salva.repouso ? '' : `. A ficha não tem o repouso para o --aceite: ${COMO_GRAVAR_O_REPOUSO}`}`);
    if (JULGADA.includes(ficha.forma)) cai(`'${nome}' mudou em ${mudou.join(', ')}`);
  }
  /* os aceites vão com a aprovação: caindo ela, caem juntos */
  writeFileSync(arquivo, serializar({ ...ficha, ...agora, ...(ficha.forma !== 'sem-aprovacao' && ditos?.length ? { aceites: ditos } : {}) }));
  return { arquivo, mudou, aviso, aParte, conferencia };
}

/** Uma linha por personagem salvo: `{ nome, recusa }`, com a recusa nula quando a malha, as cores e a imagem são as gravadas e a ficha passa na conferência completa; `aParte` são as recusas das quedas, que não contam. */
export function conferirSalvas(pasta = PASTA, nomes = nomesSalvos(pasta)) {
  return nomes.map((nome) => {
    try {
      const salva = lerSalva(nome, pasta); if (salva.id !== nome) return { nome, recusa: `o arquivo é '${nome}', e a ficha diz id '${salva.id}'` };
      if (!salva.malha || !salva.cores || !salva.imagem) return { nome, recusa: `sem sha256 gravado; rode npm run corpo -- guardar ${nome}` };
      const agora = shasDeTudo(salva); const difere = diferencas(salva, agora);
      const de = (x, v) => (v === 'cores' || v === 'imagem' ? x[v] : x.malha[v])?.slice(7, 19);
      if (difere.length) return { nome, recusa: `mudou em ${difere.join(', ')} (${difere.map((v) => `${de(salva, v)} virou ${de(agora, v)}`).join(', ')})` };
      const parada = salva.repouso ? Object.keys(VERSOES).filter((v) => salva.repouso[v] !== agora.repouso[v]) : []; if (parada.length) return { nome, recusa: `o repouso gravado não é o que o gerador faz em ${parada.join(', ')}` };
      const { malha: _, cores: __, imagem: ___, repouso: ____, aceites: _____, ...semSha } = salva; const { recusas, aParte, conferencia } = conferirInteira(resolver(semSha));
      return { nome, recusa: recusas.length ? `não passa na conferência (${recusas.length}):\n  ${lista(recusas)}` : null, aParte, conferencia };
    } catch (e) { return { nome, recusa: e.message }; }
  });
}

/** O texto de `corpo ficha <nome>`: a ficha resolvida e as medidas das malhas. */
export function mostrar(nome, pasta = PASTA) {
  const ficha = resolver(lerSalva(nome, pasta));
  const medidas = Object.entries(VERSOES).map(([v, opcoes]) => { const m = malhaDaFicha(ficha, opcoes); const y = m.vertices.map((p) => p[1]); return `  ${v.padEnd(12)} ${m.faces.length} triângulos, ${m.vertices.length} vértices, ${(Math.max(...y) - Math.min(...y)).toFixed(0)} mm de altura, ${sha256DaMalha(m).slice(0, 19)}`; });
  const r = medirRosto(malhaDaFicha(ficha));
  return `${serializar(ficha)}${nome}:\n${medidas.join('\n')}\n  rosto        olhos a ${(100 * r.olhosNaAltura).toFixed(0)}% do alto, ${r.larguraEmOlhos.toFixed(1)} olhos de largura, ${r.entreOlhos.toFixed(1)} entre os olhos, boca aberta ${r.abertura.toFixed(1)} mm`;
}
