/* fichas.mjs — as fichas salvas de `procedural/familias/corpo/personagens/`: mostra, grava com o sha256 da malha, das cores e da imagem pintada, e confere que o
   gerador ainda faz as mesmas. O arquivo salvo é a origem de si mesmo: `guardar` nunca o troca pelo catálogo. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FICHAS } from '../../procedural/familias/corpo/camadas.js';
import { conferirFicha } from '../../procedural/familias/corpo/conferencia.js';
import { VERSOES, malhaDaFicha, montar, resolver, serializar, serveDeId } from '../../procedural/familias/corpo/ficha.js';
import { medirRosto } from '../../procedural/familias/corpo/medidas-do-rosto.js';
import { pintarPersonagem } from '../../procedural/familias/corpo/pintor.js';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { clipesDoZumbi } from './biblioteca.mjs';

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
/** O aceite de movimento como a ficha o guarda: texto corrido com a data. */
export function conferirAceite(aceite) {
  if (typeof aceite !== 'string' || !/\d{4}-\d{2}-\d{2}/.test(aceite) || !/[\p{L}]{2}/u.test(aceite)) throw new Error(`aceite: ${JSON.stringify(aceite)} não diz o que a pessoa disse e quando; use --aceite="texto, AAAA-MM-DD"`);
  return aceite;
}
/** O que da forma julgada deixou de ser igual, contra o que foi gravado com ela. Sem `repouso` gravado não há como provar que é a mesma. */
export const formaQueMudou = (gravada, agora) => [
  ...(gravada.repouso ? Object.keys(VERSOES).filter((v) => gravada.repouso[v] !== agora.repouso[v]).map((v) => `repouso de ${v}`) : ['o repouso, que não estava gravado']),
  ...['cores', 'imagem'].filter((c) => gravada[c] !== agora[c]),
];
/* os treze movimentos que valem, resolvidos uma vez */
let movimentos = null;
const conferirInteira = (ficha) => conferirFicha(ficha, { clipes: (movimentos ??= clipesDoZumbi().map((r) => r.clipe)) });
const lista = (recusas) => `${recusas.slice(0, 12).join('\n  ')}${recusas.length > 12 ? `\n  e mais ${recusas.length - 12}` : ''}`;

/**
 * Grava a ficha resolvida com o sha256 de cada malha, o das cores e o da imagem, depois de conferi-la inteira. A origem é `de` (um arquivo, que vira personagem novo com o
 * nome dado), ou o arquivo salvo, ou, na falta dele, a ficha curta de `camadas.js`. A que muda de malha ou de cor volta a `sem-aprovacao`, e sobrescrever a
 * escolhida ou a aprovada pede `substituir`. A imagem pintada ainda não é o que a pessoa julga, que é a cor lisa: gravá-la onde não havia não conta como mudança,
 * e a que muda pede `substituir` na julgada sem tirar a aprovação da forma.
 */
export function guardar(nome, { pasta = PASTA, de, substituir = false, aceite } = {}) {
  const arquivo = arquivoDe(nome, pasta); const salva = existsSync(arquivo) ? ler(arquivo) : null;
  const origem = de ? { ...ler(de), id: nome, forma: 'sem-aprovacao' } : salva ?? (Object.hasOwn(FICHAS, nome) ? FICHAS[nome] : null);
  if (!origem) throw new Error(`corpo: não há ficha '${nome}' salva nem no catálogo; para um personagem novo, dê o arquivo de origem (--de=<arquivo>)`);
  if (origem.id !== nome) throw new Error(`corpo: o arquivo é '${nome}', e a ficha diz id '${origem.id}'`);
  if (aceite !== undefined) { conferirAceite(aceite); if (de !== undefined || !JULGADA.includes(salva?.forma)) throw new Error(`corpo: '${nome}' não tem aprovação a manter; --aceite vale só para a ficha salva escolhida ou aprovada`); }
  const { malha: _, cores: __, imagem: ___, repouso: ____, aceites, ...semSha } = origem; const ficha = resolver(semSha);
  const recusas = conferirInteira(ficha); if (recusas.length) throw new Error(`corpo: '${nome}' não passa na conferência (${recusas.length}):\n  ${lista(recusas)}`);
  const agora = shasDeTudo(ficha);
  /* o que vale contra é o gravado: no arquivo que vai ser escrito, e não no de origem */
  const mudou = salva ? diferencas(salva, agora).filter((c) => c !== 'imagem' || salva.imagem) : [...Object.keys(VERSOES), 'cores', 'imagem'];
  let aviso = null; const outraForma = aceite === undefined ? [] : formaQueMudou(salva, agora); const aceito = aceite !== undefined && !outraForma.length;
  if (outraForma.length) aviso = `o aceite não vale: mudou ${outraForma.join(', ')}; '${nome}' volta a sem-aprovacao e a pessoa precisa ver de novo`;
  if (outraForma.length) ficha.forma = 'sem-aprovacao';
  if (outraForma.length && !substituir) throw new Error(`corpo: '${nome}' está ${salva.forma} e mudou ${outraForma.join(', ')}, o que o aceite de movimento não cobre; para sobrescrever sem a aprovação, use --substituir`);
  if (salva && mudou.length && !aceito && !outraForma.length) {
    if (JULGADA.includes(salva.forma) && !substituir) throw new Error(`corpo: '${nome}' está ${salva.forma} e mudaria em ${mudou.join(', ')}; para sobrescrever, use --substituir`);
    if (JULGADA.includes(ficha.forma) && mudou.some((c) => c !== 'imagem')) { aviso = `'${nome}' mudou em ${mudou.join(', ')} e voltou a sem-aprovacao; a pessoa precisa ver de novo`; ficha.forma = 'sem-aprovacao'; }
  }
  /* os aceites vão com a aprovação: caindo ela, caem juntos */
  const ditos = [...(aceites ?? []), ...(aceito && !aceites?.includes(aceite) ? [aceite] : [])];
  writeFileSync(arquivo, serializar({ ...ficha, ...agora, ...(ficha.forma !== 'sem-aprovacao' && ditos.length ? { aceites: ditos } : {}) }));
  return { arquivo, mudou, aviso };
}

/** Uma linha por personagem salvo: `{ nome, recusa }`, com a recusa nula quando a malha, as cores e a imagem são as gravadas e a ficha passa nas poses e nos movimentos. */
export function conferirSalvas(pasta = PASTA) {
  return nomesSalvos(pasta).map((nome) => {
    try {
      const salva = lerSalva(nome, pasta); if (salva.id !== nome) return { nome, recusa: `o arquivo é '${nome}', e a ficha diz id '${salva.id}'` };
      if (!salva.malha || !salva.cores || !salva.imagem) return { nome, recusa: `sem sha256 gravado; rode npm run corpo -- guardar ${nome}` };
      const agora = shasDeTudo(salva); const difere = diferencas(salva, agora);
      const de = (x, v) => (v === 'cores' || v === 'imagem' ? x[v] : x.malha[v])?.slice(7, 19);
      if (difere.length) return { nome, recusa: `mudou em ${difere.join(', ')} (${difere.map((v) => `${de(salva, v)} virou ${de(agora, v)}`).join(', ')})` };
      const parada = salva.repouso ? Object.keys(VERSOES).filter((v) => salva.repouso[v] !== agora.repouso[v]) : []; if (parada.length) return { nome, recusa: `o repouso gravado não é o que o gerador faz em ${parada.join(', ')}` };
      const { malha: _, cores: __, imagem: ___, repouso: ____, aceites: _____, ...semSha } = salva; const recusas = conferirInteira(resolver(semSha));
      return { nome, recusa: recusas.length ? `não passa na conferência (${recusas.length}):\n  ${lista(recusas)}` : null };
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
