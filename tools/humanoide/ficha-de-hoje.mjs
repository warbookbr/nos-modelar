/* ficha-de-hoje.mjs — o adaptador da ficha: leva a `modelar.humanoide@1` das fichas salvas à `@2` e traz a `@2` de volta para o gerador de hoje, que só faz a
 * `@1`. Junto de corpo-de-hoje.mjs, é o que lê `procedural/familias/corpo/`. O que o gerador ainda não faz é recusado, todos de uma vez, sem aproximar. */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTES } from '../../procedural/familias/corpo/camadas.js';
import { REGIOES, corpoDeBase } from '../../procedural/familias/corpo/corpo-de-base.js';
import { montar, resolver, serializar } from '../../procedural/familias/corpo/ficha.js';
import { arredondar } from '../../procedural/humanoide/contas.js';
import { FORMATO_DA_FICHA, validarFicha } from '../../procedural/humanoide/ficha.js';

export const PASTA_DAS_FICHAS = join(resolve(dirname(fileURLToPath(import.meta.url)), '../..'), 'tools/fixtures/humanoide/fichas');
export { serializar };
export const lerNova = (nome, pasta = PASTA_DAS_FICHAS) => JSON.parse(readFileSync(join(pasta, `${nome}.json`), 'utf8'));
/* o que o gerador de hoje faz */
const NIVEL = 'simples', ESTILO = 'cartoon';
const FAIXA_DA_LARGURA = [0.75, 1.3];

/* a meia largura de cada região no corpo de base: a do anel mais largo dela */
const BASE = (() => {
  const { tubos } = corpoDeBase();
  return Object.fromEntries(Object.entries(REGIOES).map(([r, [tubo, de, ate]]) => {
    const s = tubos.find((t) => t.id === tubo).secoes; const [a, b] = [de, ate].map((p) => s.findIndex((x) => x.ponto === p));
    return [r, Math.max(...s.slice(a, b + 1).map((x) => x.largura))];
  }));
})();
const emMm = (mm) => arredondar(mm, 4);
/* o fator de quatro casas quando ele dá exatamente a medida; senão a razão inteira, que não arredonda nada */
const fator = (mm, base) => { const k = arredondar(mm / base, 4); return emMm(base * k) === mm ? k : mm / base; };

/* as medidas do esqueleto de um porte */
function medidasDo({ ossos }) {
  const p = (n) => ossos.find((o) => o.nome === n).pivo; const d = (a, b) => arredondar(1000 * Math.hypot(...p(a).map((x, e) => x - p(b)[e])), 1);
  return { alturaDaBacia: arredondar(1000 * p('quadril')[1], 1), tronco: d('quadril', 'pescoco'), larguraDosOmbros: d('braco.E', 'braco.D'), braco: d('braco.E', 'antebraco.E'), antebraco: d('antebraco.E', 'mao.E'), coxa: d('coxa.E', 'canela.E'), canela: d('canela.E', 'pe.E'), pescoco: d('pescoco', 'cabeca') };
}
const alturaDo = (porte) => Math.round(Number(porte) * 1000);
const semVersao = ({ versao: _, ...d }) => d;

/** A `@2` de uma ficha `@1`, com os mesmos sha256 e a mesma `forma`: migrar não aprova nem tira aprovação. */
export function migrarFicha(antiga) {
  const r = resolver(antiga); const { porte, compleicao, roupa, ...resto } = r.camadas;
  const nova = validarFicha({
    formato: FORMATO_DA_FICHA, id: r.id, titulo: r.titulo, semente: r.semente, forma: r.forma, estilo: ESTILO, nivel: NIVEL,
    camadas: {
      porte: { versao: 1, altura: alturaDo(porte.altura), medidas: medidasDo(PORTES[porte.altura].esqueleto) },
      compleicao: { versao: 1, regioes: Object.fromEntries(Object.entries(compleicao.regioes).map(([k, v]) => [k, emMm(BASE[k] * v)])) },
      roupa: { versao: 1, pecas: roupa.pecas.map((p) => ({ modo: 'pintada', ...p })) },
      ...Object.fromEntries(Object.entries(resto).map(([c, d]) => [c, { versao: 1, ...d }])),
    },
    ...(r.malha ? { malha: r.malha, cores: r.cores, imagem: r.imagem } : {}),
  });
  for (const [k, v] of Object.entries(compleicao.regioes)) if (fator(nova.camadas.compleicao.regioes[k], BASE[k]) !== v) throw new Error(`ficha: camada 'compleicao', campo 'regioes.${k}' = ${v}: a largura em milímetro não volta a este fator; use até quatro casas`);
  return nova;
}

export class ErroDoGerador extends Error {
  constructor(recusas) { super(`o gerador de hoje não faz esta ficha:\n  ${recusas.map((r) => `camada '${r.camada}', campo '${r.campo}' = ${JSON.stringify(r.valor)}: ${r.motivo}`).join('\n  ')}`); this.name = 'ErroDoGerador'; this.recusas = recusas; }
}

/** A `@1` que o gerador de hoje lê, tirada de uma `@2`. */
export function paraOGerador(ficha) {
  validarFicha(ficha);
  const recusas = []; const nao = (camada, campo, valor, motivo) => recusas.push({ camada, campo, valor, motivo });
  const { porte, compleicao, roupa, ...resto } = ficha.camadas;
  if (ficha.nivel !== NIVEL) nao('ficha', 'nivel', ficha.nivel, `o gerador de hoje só faz o nível '${NIVEL}'`);
  if (ficha.estilo !== ESTILO) nao('ficha', 'estilo', ficha.estilo, `o gerador de hoje só faz o estilo '${ESTILO}'`);
  const qual = Object.keys(PORTES).find((p) => alturaDo(p) === porte.altura);
  if (!qual) nao('porte', 'altura', porte.altura, `o gerador de hoje só faz ${Object.keys(PORTES).map(alturaDo).join(', ')} mm`);
  else for (const [m, v] of Object.entries(medidasDo(PORTES[qual].esqueleto))) if (porte.medidas[m] !== v) nao('porte', `medidas.${m}`, porte.medidas[m], `no porte de ${porte.altura} mm o gerador faz ${v}`);
  for (const r of Object.keys(compleicao.regioes)) if (!Object.hasOwn(BASE, r)) nao('compleicao', `regioes.${r}`, compleicao.regioes[r], 'o gerador não tem essa região');
  const regioes = {};
  for (const [r, base] of Object.entries(BASE)) {
    const mm = compleicao.regioes[r]; const [de, ate] = FAIXA_DA_LARGURA.map((k) => emMm(base * k));
    if (mm === undefined) nao('compleicao', `regioes.${r}`, mm, 'falta a região');
    else if (mm < de || mm > ate) nao('compleicao', `regioes.${r}`, mm, `o gerador faz de ${de} a ${ate} mm`);
    else regioes[r] = fator(mm, base);
  }
  roupa.pecas.forEach((p, k) => { if (p.ref !== undefined) nao('roupa', `pecas[${k}]`, p.ref, 'o gerador de hoje só faz a roupa pintada; a peça de fora é de outra ferramenta'); });
  if (recusas.length) throw new ErroDoGerador(recusas);
  const antiga = {
    formato: 'modelar.humanoide@1', id: ficha.id, titulo: ficha.titulo, semente: ficha.semente, forma: ficha.forma,
    camadas: structuredClone({ porte: { altura: qual }, compleicao: { regioes }, roupa: { pecas: roupa.pecas.map(({ modo: _, ...p }) => p) }, ...Object.fromEntries(Object.entries(resto).map(([c, d]) => [c, semVersao(d)])) }),
    ...(ficha.malha ? { malha: { ...ficha.malha }, cores: ficha.cores, imagem: ficha.imagem } : {}),
  };
  /* o conteúdo das camadas do gerador é conferido por ele, campo a campo, até os anéis que a roupa e o estado citam */
  montar(antiga);
  return antiga;
}

/** A ficha que o gerador lê: a `@2` é traduzida, a `@1` passa como veio. */
export const atual = (ficha) => (ficha?.formato === FORMATO_DA_FICHA ? paraOGerador(ficha) : ficha);
