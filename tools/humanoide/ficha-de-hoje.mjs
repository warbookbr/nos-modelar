/* ficha-de-hoje.mjs — o adaptador da ficha: leva a `modelar.humanoide@1` das fichas salvas à `@2` e traz a `@2` de volta para o gerador de hoje, que só faz a
 * `@1`. Junto de corpo-de-hoje.mjs, é o que lê `procedural/familias/corpo/`. O que o gerador ainda não faz é recusado, todos de uma vez, sem aproximar. */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTES } from '../../procedural/familias/corpo/camadas.js';
import { REGIOES, corpoDeBase } from '../../procedural/familias/corpo/corpo-de-base.js';
import { malhaDaFicha, montar, resolver, serializar } from '../../procedural/familias/corpo/ficha.js';
import { arredondar } from '../../procedural/humanoide/contas.js';
import { sha256DoEsqueleto } from '../../procedural/humanoide/esqueleto.js';
import { FORMATO_DA_FICHA, MAIORIDADE, ONDE_SE_MEDE, REGIOES_DA_FICHA, sha256DaForma, validarFicha } from '../../procedural/humanoide/ficha.js';
import { sha256Hex } from '../../procedural/nucleo/sha256.js';

export const PASTA_DAS_FICHAS = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'tools/fixtures/humanoide/fichas');
export { serializar };
export const lerNova = (nome, pasta = PASTA_DAS_FICHAS) => JSON.parse(readFileSync(join(pasta, `${nome}.json`), 'utf8'));
/* o que o gerador de hoje faz */
export const NIVEL_DE_HOJE = 'low-poly';
const ESTILO = 'cartoon', SUPERFICIE = 'roupa-pintada';
const FAIXA_DA_LARGURA = [0.75, 1.3];
/* o que escolhemos para as quatro salvas; ninguém mais ganha idade sem que alguém a diga */
const ESCOLHIDAS = Object.freeze({ 'pessoa-1': 30, 'pessoa-2': 40, 'zumbi-a': 35, 'zumbi-b': 30 });
/* a resposta em que cada forma julgada se apoia */
const APROVACOES = Object.freeze({ 'zumbi-b': 'plano dos humanoides com variações, andamento da fatia 2, 2026-12-26: "Aprovo o Zumbi B"' });

/* o anel mais largo de cada região do corpo de base: é a meia largura dela */
export const ANEL_DA_REGIAO = (() => {
  const { tubos } = corpoDeBase();
  return Object.freeze(Object.fromEntries(Object.entries(REGIOES).map(([r, [tubo, de, ate]]) => {
    const s = tubos.find((t) => t.id === tubo).secoes; const [a, b] = [de, ate].map((p) => s.findIndex((x) => x.ponto === p));
    return [r, s.slice(a, b + 1).reduce((m, x) => (x.largura > m.largura ? x : m))];
  })));
})();
const BASE = Object.fromEntries(Object.entries(ANEL_DA_REGIAO).map(([r, s]) => [r, s.largura]));
const emMm = (mm) => arredondar(mm, 4);
/* o fator de quatro casas quando ele dá exatamente a medida; senão a razão inteira, que não arredonda nada */
const fator = (mm, base) => { const k = arredondar(mm / base, 4); return emMm(base * k) === mm ? k : mm / base; };

/** As medidas de um esqueleto, sem a da cabeça, que depende do rosto. */
export function medidasDo({ ossos, apoios }) {
  const p = (n) => ossos.find((o) => o.nome === n).pivo; const d = (a, b) => arredondar(1000 * Math.hypot(...a.map((x, e) => x - b[e])), 1);
  const entre = (a, b) => d(p(a), p(b)); const alto = (n) => arredondar(1000 * p(n)[1], 1);
  return {
    alturaDaBacia: alto('quadril'), tronco: entre('quadril', 'pescoco'), pescoco: entre('pescoco', 'cabeca'), larguraDosOmbros: entre('braco.E', 'braco.D'), distanciaEntreQuadris: entre('coxa.E', 'coxa.D'),
    braco: entre('braco.E', 'antebraco.E'), antebraco: entre('antebraco.E', 'mao.E'), mao: d(p('mao.E'), apoios['mao.E'].pontos.ponta), coxa: entre('coxa.E', 'canela.E'), canela: entre('canela.E', 'pe.E'),
    tornozelo: alto('pe.E'), pe: d(apoios['pe.E'].pontos.calcanhar, apoios['pe.E'].pontos.ponta),
  };
}
/** Do chão ao topo do crânio, em mm: a malha de perto sem o volume do cabelo. */
export function alturaDoCranio(antiga) {
  const r = resolver(antiga); const { volume } = r.camadas.cabelo;
  r.camadas.cabelo = { volume: Object.fromEntries(Object.entries(volume).map(([k, v]) => [k, k === 'recorte' ? v : 0])), massas: [], mechas: [], lados: {} };
  const y = malhaDaFicha(r, { explica: false }).vertices.map((p) => p[1]);
  return arredondar(Math.max(...y) - Math.min(...y), 1);
}
const nominalDo = (porte) => Math.round(Number(porte) * 1000);
function porteDe(antiga, porte) {
  const { esqueleto } = PORTES[porte]; const altura = alturaDoCranio(antiga); const m = medidasDo(esqueleto);
  return { alturaNominal: nominalDo(porte), esqueletoSha256: sha256DoEsqueleto(esqueleto), altura, medidas: { ...m, cabeca: arredondar(altura - 1000 * esqueleto.ossos.find((o) => o.nome === 'cabeca').pivo[1], 1) } };
}

/* o que os trechos de uma peça cobrem de fato, pelos anéis do corpo de base */
const PARTES = { tronco: ['tronco', 'barra-da-camisa', 'gola'], quadril: ['tronco', 'virilha', 'barra-da-camisa'], pernas: ['perna', 'coxa-alta', 'barra-da-calca'], bracos: ['braco', 'ombro', 'barra-da-manga'], pes: ['perna', 'barra-da-calca'] };
function cobertura(peca) {
  const { tubos } = corpoDeBase();
  return Object.keys(PARTES).filter((parte) => {
    const [tubo, de, ate] = PARTES[parte]; const s = tubos.find((t) => t.id === tubo).secoes; const em = (p, sem) => (p === undefined ? sem : s.findIndex((x) => x.ponto === p));
    const meus = peca.trechos.filter((t) => t.tubo === tubo).map((t) => [em(t.de), em(t.ate, s.length)]);
    for (let k = em(de); k < em(ate, s.length); k += 1) if (!meus.some(([a, b]) => a >= 0 && k >= a && k < b)) return false;
    return true;
  });
}
const condicaoDe = (e) => (e.nome === 'vivo' && !e.novos.feridas.length && !e.novos.feridasDoRosto.length ? 'vivo' : 'zumbi');

export const shaDoTexto = (ficha) => `sha256:${sha256Hex(serializar(ficha))}`;
/** O sha256 da ficha sem a marca da migração: diz se alguém mexeu depois. */
export const shaDaSaida = ({ migracao: _, ...resto }) => shaDoTexto(resto);

/** A `@2` de uma ficha `@1`, com os mesmos sha256 e a mesma `forma`: migrar não aprova nem tira aprovação. A idade é dita por quem migra. */
export function migrarFicha(antiga, { anos = ESCOLHIDAS[antiga.id], origemDaIdade = 'escolhida-por-nos', aprovacao = APROVACOES[antiga.id] } = {}) {
  if (anos === undefined) throw new Error(`ficha: '${antiga.id}' não diz a idade; dê os anos, nenhum é suposto`);
  const r = resolver(antiga); const { porte, compleicao, roupa, estado, ...resto } = r.camadas;
  if (compleicao.regioes.cranio !== 1) throw new Error(`ficha: camada 'compleicao', campo 'regioes.cranio' = ${compleicao.regioes.cranio}: o tamanho do crânio é da camada 'cabeca'; a @2 não tem essa região`);
  const sha256 = r.malha ? { malha: { ...r.malha }, cores: r.cores, imagem: r.imagem, ...(r.repouso ? { repouso: { ...r.repouso } } : {}) } : null;
  if (r.forma !== 'sem-aprovacao' && (!aprovacao || !sha256)) throw new Error(`ficha: '${r.id}' está ${r.forma} e não há de onde tirar o registro da aprovação`);
  const nova = {
    formato: FORMATO_DA_FICHA, id: r.id, titulo: r.titulo, semente: r.semente, idade: { anos, origem: origemDaIdade }, estilo: ESTILO,
    camadas: {
      porte: { versao: 1, ...porteDe(r, porte.altura) },
      compleicao: { versao: 1, regioes: Object.fromEntries(REGIOES_DA_FICHA.map((k) => [k, { superficie: SUPERFICIE, mm: emMm(BASE[k] * compleicao.regioes[k]) }])) },
      roupa: { versao: 1, pecas: roupa.pecas.map((p) => ({ modo: 'pintada', cobre: cobertura(p), ...p })) },
      estado: { versao: 1, condicao: condicaoDe(estado), ...estado },
      ...Object.fromEntries(Object.entries(resto).map(([c, d]) => [c, { versao: 1, ...d }])),
    },
    niveis: { [NIVEL_DE_HOJE]: { forma: r.forma, sha256, aprovacao: r.forma === 'sem-aprovacao' ? null : { id: r.id, forma: sha256DaForma(sha256), origem: aprovacao, ...(r.aceites ? { aceites: [...r.aceites] } : {}) } } },
    migracao: null,
  };
  for (const k of REGIOES_DA_FICHA) if (fator(nova.camadas.compleicao.regioes[k].mm, BASE[k]) !== compleicao.regioes[k]) throw new Error(`ficha: camada 'compleicao', campo 'regioes.${k}' = ${compleicao.regioes[k]}: a largura em milímetro não volta a este fator; use até quatro casas`);
  nova.migracao = { de: shaDoTexto(antiga), saida: shaDaSaida(nova) };
  return validarFicha(nova);
}

export class ErroDoGerador extends Error {
  constructor(recusas) { super(`o gerador de hoje não faz esta ficha:\n  ${recusas.map((r) => `camada '${r.camada}', campo '${r.campo}' = ${JSON.stringify(r.valor)}: ${r.motivo}`).join('\n  ')}`); this.name = 'ErroDoGerador'; this.recusas = recusas; }
}

/** A `@1` que o gerador de hoje lê, tirada do nível pedido de uma `@2`. */
export function paraOGerador(ficha, { nivel = NIVEL_DE_HOJE, semPorte = false } = {}) {
  validarFicha(ficha);
  const recusas = []; const nao = (camada, campo, valor, motivo) => recusas.push({ camada, campo, valor, motivo });
  const { porte, compleicao, roupa, estado, ...resto } = ficha.camadas;
  if (ficha.idade.anos < MAIORIDADE) nao('ficha', 'idade.anos', ficha.idade.anos, 'o gerador de hoje só faz corpo adulto');
  if (nivel !== NIVEL_DE_HOJE) nao('ficha', 'nivel', nivel, `o gerador de hoje só faz o nível '${NIVEL_DE_HOJE}'`);
  else if (!Object.hasOwn(ficha.niveis, nivel)) nao('ficha', 'niveis', Object.keys(ficha.niveis), `a ficha não tem o nível '${nivel}'`);
  if (ficha.estilo !== ESTILO) nao('ficha', 'estilo', ficha.estilo, `o gerador de hoje só faz o estilo '${ESTILO}'`);
  const qual = Object.keys(PORTES).find((p) => nominalDo(p) === porte.alturaNominal);
  if (!qual) nao('porte', 'alturaNominal', porte.alturaNominal, `o gerador de hoje só faz ${Object.keys(PORTES).map(nominalDo).join(', ')} mm`);
  const regioes = { cranio: 1 };
  for (const r of REGIOES_DA_FICHA) {
    const { mm, superficie } = compleicao.regioes[r]; const [de, ate] = FAIXA_DA_LARGURA.map((k) => emMm(BASE[r] * k));
    if (superficie !== SUPERFICIE) nao('compleicao', `regioes.${r}.superficie`, superficie, `o gerador de hoje mede a largura na '${SUPERFICIE}'`);
    if (mm < de || mm > ate) nao('compleicao', `regioes.${r}.mm`, mm, `o gerador faz de ${de} a ${ate} mm`);
    else regioes[r] = fator(mm, BASE[r]);
  }
  roupa.pecas.forEach((p, k) => {
    if (p.ref !== undefined) { nao('roupa', `pecas[${k}]`, p.ref, 'o gerador de hoje só faz a roupa pintada; a peça de fora é de outra ferramenta'); return; }
    const faz = cobertura(p); if (JSON.stringify([...p.cobre].sort()) !== JSON.stringify([...faz].sort())) nao('roupa', `pecas[${k}].cobre`, p.cobre, `os trechos da peça cobrem ${faz.join(', ') || 'nada'}`);
  });
  const { versao: _, condicao, ...doEstado } = estado;
  const antiga = {
    formato: 'modelar.humanoide@1', id: ficha.id, titulo: ficha.titulo, semente: ficha.semente, forma: ficha.niveis[nivel]?.forma ?? 'sem-aprovacao',
    camadas: structuredClone({
      porte: { altura: qual ?? Object.keys(PORTES)[0] }, compleicao: { regioes }, estado: doEstado,
      roupa: { pecas: roupa.pecas.filter((p) => p.ref === undefined).map(({ modo: __, cobre: ___, ...p }) => p) },
      ...Object.fromEntries(Object.entries(resto).map(([c, { versao: __, ...d }]) => [c, d])),
    }),
  };
  const sha256 = ficha.niveis[nivel]?.sha256;
  if (sha256) Object.assign(antiga, structuredClone(sha256)); const aceites = ficha.niveis[nivel]?.aprovacao?.aceites; if (aceites) antiga.aceites = [...aceites];
  /* o conteúdo das camadas do gerador é conferido por ele, campo a campo, até os anéis que a roupa e o estado citam; o porte, medido na malha */
  if (!recusas.some((r) => r.camada === 'compleicao')) {
    montar(antiga);
    if (condicaoDe(resolver(antiga).camadas.estado) !== condicao) nao('estado', 'condicao', condicao, `o conteúdo do estado é de '${condicaoDe(resolver(antiga).camadas.estado)}'`);
    if (qual && !semPorte) {
      const faz = porteDe(antiga, qual);
      for (const c of ['esqueletoSha256', 'altura']) if (porte[c] !== faz[c]) nao('porte', c, porte[c], `o gerador faz ${faz[c]}`);
      for (const [m, v] of Object.entries(faz.medidas)) if (porte.medidas[m] !== v) nao('porte', `medidas.${m}`, porte.medidas[m], `o gerador faz ${v}`);
    }
  }
  if (recusas.length) throw new ErroDoGerador(recusas);
  return antiga;
}

/** O porte que o gerador faz com esta compleição: a largura muda um pouco a altura medida. */
export function remedir(ficha) {
  const antiga = paraOGerador(ficha, { semPorte: true });
  return { ...ficha, camadas: { ...ficha.camadas, porte: { versao: 1, ...porteDe(antiga, antiga.camadas.porte.altura) } } };
}

/** A ficha que o gerador lê. Só a `@2` entra: a `@1` não diz a idade. */
export function atual(ficha) {
  if (ficha?.formato !== FORMATO_DA_FICHA) throw new Error(`ficha: '${ficha?.id}' é ${JSON.stringify(ficha?.formato)} e não diz a idade; use a ${FORMATO_DA_FICHA}`);
  return paraOGerador(ficha);
}
export { ONDE_SE_MEDE };
