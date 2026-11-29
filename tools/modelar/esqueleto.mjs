#!/usr/bin/env node
/* esqueleto.mjs — o esqueleto de proporção de um robô como árvore de juntas, e o andaime e as articulações gerados dela.
 *
 * Plano `2026-11-26-esqueleto-de-proporcao`, fatia 1. A árvore é a seção `esqueleto` do mesmo `proporcoes.json`
 * (`mecanifica.proporcoes@1`) e usa o mesmo avaliador de fórmulas: todo número abaixo é um número ou uma fórmula "=a + b / 2"
 * sobre `medidas`. Mudar uma medida e rodar o comando move a junta filha e tudo o que pende dela.
 *
 *   "esqueleto": {
 *     "id": "braco-de-prova",            slug do esqueleto
 *     "familia": "humanoide",            família do andaime (peca-mecanica, veiculo, humanoide, sistema-articulado)
 *     "objetivo", "alvo", "intencao"     opcionais; sem eles saem "esqueleto-<id>", "alvo-<id>" e um texto padrão
 *     "saidas": { "andaime": "andaime.json", "articulacoes": "articulacoes.json", "esqueleto": "esqueleto.json" }   relativos ao proporcoes.json;
 *                                       "esqueleto" (a árvore resolvida, com as poses, que a receita da peça lê) é opcional
 *     "chao": 0,                         opcional: altura y do chão em mm (número ou fórmula); elemento abaixo dele é aviso
 *     "poses": { "braco-no-tronco": { "angulos": { "cotovelo-direito": -90 } } }   opcional: ângulo em graus por junta com curso, e
 *                                       "deslocamentoDaRaiz": [x, y, z] opcional, que move a raiz e tudo o que pende dela na pose; dentro
 *                                       do curso (o resto fica em 0); a pose `zero`, todos em 0, sempre existe e não se declara
 *     "raiz":   { "id": "tronco", "posicao": [0, "=alturaDoTronco", 0], "raioDaBola": 60 }
 *     "juntas": [
 *       { "id": "ombro-direito", "pai": "tronco",
 *         "comprimento": "=larguraDosOmbros / 2",   mm do centro do pai ao centro desta junta (maior que zero)
 *         "direcao": [1, 0, 0],                      sentido do membro na pose zero; qualquer vetor não nulo (é normalizado)
 *         "raioDaBola": 40, "raioDoBastao": 25,      a bola é da junta; o bastão é o segmento do pai até ela
 *         "eixo": [1, 0, 0],                         eixo de giro da junta (vetor não nulo); sem ele a junta não tem porta
 *         "curso": { "minimo": -60, "maximo": 180 }  graus; sem ele a junta é fixa e não gera articulação
 *       },
 *       { "id": "ombro-esquerdo", "pai": "tronco",
 *         "espelho": { "de": "ombro-direito", "plano": "x", "troca": ["direito", "esquerdo"] } } ]
 *
 * Espelho: a junta com `espelho` copia a junta `de` (que não pode ser outro espelho) e todos os seus descendentes, refletidos pelo
 * plano que passa pela raiz e é perpendicular ao eixo `plano` ("x", "y" ou "z"). Os descendentes ganham o id da fonte com
 * `troca` = [de, para] aplicada (obrigatória quando há descendentes). A direção reflete como vetor e o eixo de giro como pseudovetor
 * (reflete e inverte o sinal), de modo que o lado espelhado flexiona para o mesmo lado que o original. O `pai` da junta espelhada
 * precisa ser o espelho do pai da fonte (ou o próprio pai da fonte, quando ele está sobre o plano), e isso é conferido.
 *
 * O que sai, sem mudar o formato do andaime (`mecanifica.andaime-global@2`):
 *   andaime       uma esfera `bola-<id>` por junta (a raiz inclusa) e um `bastao-<id>` por segmento: cilindro quando o membro é
 *                 paralelo a um eixo, tubo reto (primitiva `tubo`) quando é oblíquo, pois o cilindro do andaime só tem eixo x, y ou z;
 *                 um landmark `junta-<id>` por junta e uma porta `porta-<id>` (cilindro macho no eixo da junta) por junta com `eixo`.
 *   articulacoes  uma `mecanifica.articulacao@1` por junta com `curso`: revolução, fixo é a própria junta, móvel é o primeiro filho
 *                 e acompanham é o resto do que pende dela. Os caminhos são ids de junta; a peça de bolas e bastões (fatia 2) dá
 *                 às instâncias esses mesmos ids.
 *
 *   npm run esqueleto -- --proporcoes=<proporcoes.json>             confere a árvore e que os arquivos gravados batem
 *   npm run esqueleto -- --proporcoes=<proporcoes.json> --escrever  grava o andaime e as articulações nos caminhos de "saidas"
 *
 * Fatia 2: a peça de bolas e bastões (receita que lê `esqueleto.json`; a conta mora em
 * `src/autoria/esqueleto-de-bolas.js`, pura, para a bancada importar sem disco), as poses, o aviso de membro
 * que atravessa outro ou passa do chão em cada pose (`--estrito` faz o aviso reprovar) e as vistas por pose (`--vistas`).
 *
 *   npm run esqueleto -- --proporcoes=<proporcoes.json> --receita=<receita.js>  --vistas=<pasta>: frente, lado e de cima de cada pose
 *
 * Encaixes (plano `2026-11-14-modelagem-de-robo`, fatia 2 do método dos encaixes): a seção `esqueleto.encaixes` diz, por junta e por segmento (o segmento é o trecho do pai
 * até a junta que o nomeia), a família que o ocupa ou nada, e `esqueleto.saidas.montagem` o arquivo da montagem gerada:
 *
 *   "encaixes": {
 *     "juntas":    { "quadril-direito": { "familia": "atuador-de-junta", "parametros": { "diametro": 100 }, "sentido": 1 }, "tronco": null },   "sentido" (1 ou -1, padrão 1): o eixo executado contra o do esqueleto
 *     "segmentos": { "joelho-direito": { "familia": "elo-entre-juntas", "parametros": { "forma": 2 } } },   o comprimento é o do segmento no esqueleto
 *     "limites":   { "larguraMaxima": 180, "folgaDaLinhaDoMeio": 20 }                                      opcional: mm; o comando reprova a cadeia que passar
 *   }
 *
 * O sentido -1 aceita o eixo executado ao contrário do da junta no esqueleto, com o ângulo e o curso da articulação gerada de sinal trocado (`valoresDaPose`); o lado espelhado o herda com o sinal
 * trocado, e é assim que a perna esquerda sai como reflexo da direita, só com rotação própria. O eixo oposto sem o sentido declarado é recusado.
 * A montagem gerada fixa o giro de cada peça em torno do eixo da porta com o campo `giro` da posição por porta (a porta cilíndrica da carcaça e da saída não define esse giro, e o resolvedor o escolheria
 * pelo referencial), e a carcaça do lado espelhado leva a meia volta que leva a saída do cabo ao reflexo; o comando confere que a montagem gravada resolve para as poses calculadas.
 * O lado espelhado herda o encaixe da junta de origem (declarar o encaixe numa junta espelhada é recusado) e a família se deriva sobre a junta espelhada, sem instância
 * espelhada: as mesmas receitas, uma cadeia própria posta com a rotação dela. Cada cadeia (juntas com atuador ligadas por elo) vira instâncias postas pelas portas, uma
 * articulação por junta (com `acompanham` e `moveis`, para a conta de pose única de `src/autoria/pose-de-montagem.js`) e a pose da primeira peça, que leva o eixo da primeira junta e
 * a direção até a última ao que o esqueleto tem. O eixo executado de cada junta cai sobre o ponto do esqueleto (fora do eixo, até 0,01 mm) e no mesmo sentido; o deslize ao longo
 * do eixo é relatado por junta, e não escondido.
 *
 * `npm run proporcoes` sem --escrever também acusa o andaime e as articulações que ficaram para trás. Determinístico: a mesma
 * entrada dá os mesmos bytes. */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { neutroCanonico } from '../../procedural/nucleo/entrada.js';
import { sha256Hex } from '../../procedural/nucleo/sha256.js';
import { criarRegistroDeFamilias } from '../../procedural/familias/index.js';
import { declaracaoDaJunta, pecasDoAtuador } from '../../procedural/familias/atuador-de-junta/montagem.js';
import { parametrosDoAtuador } from '../../procedural/familias/atuador-de-junta/tabela.js';
import { derivar as derivarElo } from '../../procedural/familias/elo-entre-juntas/derivar.js';
import { parametrosDoElo } from '../../procedural/familias/elo-entre-juntas/tabela.js';
import { chamar } from '../../src/autoria/chamar-familia.js';
import { normalizarAndaimeGlobal } from '../../src/autoria/forma-global.js';
import { resolverPortasDeMontagem } from '../../src/autoria/interfaces-montagem.js';
import { interfaceNoMundo, normalizarGiro, poseQueEncaixa } from '../../src/autoria/posicao-por-porta.js';
import { poseNoValor } from '../../src/autoria/pose-de-montagem.js';
import { lerMontagemPersistida } from '../../src/autoria/ler-montagem-persistida.js';
import { avisosDaPose, posesDoEsqueleto, textoDoAviso } from '../../src/autoria/esqueleto-de-bolas.js';
import { lerArgumentos } from './argumentos.mjs';
import { resolverMontagemDaFamilia } from './montagem-da-familia.mjs';
import { avaliarFormula, ErroDasProporcoes, lerProporcoes, primeiraDiferenca, resolverMedidas } from './proporcoes.mjs';

export const SEGMENTOS_DA_ESFERA = 16;
export const SEGMENTOS_DO_BASTAO = 16;
const ARRED = 6;
const EPS = 1e-9;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FAMILIAS = ['peca-mecanica', 'veiculo', 'humanoide', 'sistema-articulado'];
const PLANOS = ['x', 'y', 'z'];
const INDICE = { x: 0, y: 1, z: 2 };
const ARQUIVOS = [['andaime', 'o andaime'], ['articulacoes', 'as articulações']];

const objeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const arred = (n) => Number(n.toFixed(ARRED));
const curto = (a) => a.replace(/\\/g, '/');
const norma = (v) => Math.hypot(...v);
const unitario = (v) => { const n = norma(v); return v.map((x) => x / n); };
const mostrar = (v) => (typeof v === 'string' ? JSON.stringify(v) : JSON.stringify(v) ?? 'ausente');

/* ---------- leitura da árvore ---------- */

function contexto(caminho) {
  const comando = `npm run esqueleto -- --proporcoes=${curto(caminho)}`;
  return { caminho, comando, conserto: (onde) => `corrija ${onde} em ${curto(caminho)} e rode ${comando}` };
}

function numeroDe(valor, campo, medidas, ctx, { positivo = false } = {}) {
  let n;
  if (typeof valor === 'number') n = valor;
  else if (typeof valor === 'string' && valor.startsWith('=')) {
    n = avaliarFormula(valor.slice(1), (nome) => {
      if (!(nome in medidas)) {
        const nomes = Object.keys(medidas);
        throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}, que usa a medida '${nome}'`, `um destes nomes de "medidas": ${nomes.slice(0, 12).join(', ')}${nomes.length > 12 ? ', ...' : ''}`, `${ctx.conserto(campo)} (ou acrescente '${nome}' em "medidas")`);
      }
      return medidas[nome];
    });
  } else throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}`, 'um número ou uma fórmula "=..."', ctx.conserto(campo));
  if (!Number.isFinite(n)) throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}`, 'um número finito', ctx.conserto(campo));
  if (positivo && n <= 0) throw new ErroDasProporcoes(`${campo} = ${n}${typeof valor === 'string' ? ` (de ${mostrar(valor)})` : ''}`, 'um número maior que zero', ctx.conserto(campo));
  return n;
}

function vetorDe(valor, campo, medidas, ctx, { naoNulo = false } = {}) {
  if (!Array.isArray(valor) || valor.length !== 3) throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}`, 'uma lista [x, y, z] de números ou fórmulas', ctx.conserto(campo));
  const v = valor.map((x, i) => numeroDe(x, `${campo}[${i}]`, medidas, ctx));
  if (naoNulo && norma(v) < EPS) throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}, um vetor nulo`, 'um vetor com ao menos uma componente diferente de zero', ctx.conserto(campo));
  return v;
}

function slugDe(valor, campo, ctx) {
  if (typeof valor !== 'string' || !SLUG.test(valor)) throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}`, 'um slug em minúsculas, como "ombro-direito"', ctx.conserto(campo));
  return valor;
}

const refletir = (v, plano) => v.map((x, i) => (i === INDICE[plano] ? -x : x));

/* ---------- encaixes: a família de cada junta e de cada segmento ---------- */

/** As famílias que um encaixe aceita e o papel de cada uma: a junta leva um atuador e o segmento (do pai até a junta) leva um elo. */
export const FAMILIAS_DE_ENCAIXE = Object.freeze({ 'atuador-de-junta': 'junta', 'elo-entre-juntas': 'segmento' });

/** Lê `esqueleto.encaixes`: por junta e por segmento, a família (e os parâmetros dela) ou nada. O lado espelhado herda o encaixe da junta de origem. */
function lerEncaixes(e, juntas, medidas, ctx) {
  if (e.encaixes === undefined) return null;
  const onde = 'esqueleto.encaixes';
  if (!objeto(e.encaixes)) throw new ErroDasProporcoes(`${onde} = ${mostrar(e.encaixes)}`, '{ "juntas": { id: encaixe }, "segmentos": { id: encaixe }, "limites": { ... } }', ctx.conserto(onde));
  const sobra = Object.keys(e.encaixes).filter((k) => !['juntas', 'segmentos', 'limites'].includes(k));
  if (sobra.length) throw new ErroDasProporcoes(`${onde} com '${sobra.join("', '")}'`, 'só "juntas", "segmentos" e "limites"', ctx.conserto(onde));
  const porId = new Map(juntas.map((j) => [j.id, j]));
  const ler = (secao, papel) => {
    const dado = e.encaixes[secao] ?? {};
    if (!objeto(dado)) throw new ErroDasProporcoes(`${onde}.${secao} = ${mostrar(dado)}`, '{ "id-da-junta": { "familia", "parametros" } ou null }', ctx.conserto(`${onde}.${secao}`));
    const fontes = {};
    for (const [jid, enc] of Object.entries(dado)) {
      const campo = `${onde}.${secao}.${jid}`;
      const j = porId.get(jid);
      if (!j) throw new ErroDasProporcoes(`${campo}, um id que não existe`, `o id de uma junta: ${juntas.filter((x) => !x.espelhoDe).slice(0, 12).map((x) => x.id).join(', ')}`, ctx.conserto(campo));
      if (j.espelhoDe) throw new ErroDasProporcoes(`${campo}, uma junta espelhada de '${j.espelhoDe.id}'`, `o encaixe declarado só em '${j.espelhoDe.id}': o lado espelhado o herda, sem medida escrita duas vezes`, ctx.conserto(campo));
      if (enc === null) continue;
      if (!objeto(enc) || FAMILIAS_DE_ENCAIXE[enc.familia] !== papel) throw new ErroDasProporcoes(`${campo} = ${mostrar(enc)}`, `null (nada) ou { "familia": ${Object.entries(FAMILIAS_DE_ENCAIXE).filter(([, p]) => p === papel).map(([f]) => `"${f}"`).join(' ou ')}, "parametros": { ... } }`, ctx.conserto(campo));
      const extras = Object.keys(enc).filter((k) => !['familia', 'parametros', ...(papel === 'junta' ? ['sentido'] : [])].includes(k));
      if (extras.length || (enc.parametros !== undefined && !objeto(enc.parametros))) throw new ErroDasProporcoes(`${campo} = ${mostrar(enc)}`, `só "familia", "parametros" (um objeto)${papel === 'junta' ? ' e "sentido" (1 ou -1)' : ''}`, ctx.conserto(campo));
      if (enc.sentido !== undefined && enc.sentido !== 1 && enc.sentido !== -1) throw new ErroDasProporcoes(`${campo}.sentido = ${mostrar(enc.sentido)}`, '1 (o eixo executado no sentido do eixo da junta do esqueleto, o padrão) ou -1 (no sentido oposto, com o ângulo negado)', ctx.conserto(`${campo}.sentido`));
      fontes[jid] = { familia: enc.familia, parametros: enc.parametros ?? {}, sentido: enc.sentido ?? 1 };
    }
    const todas = {};
    for (const j of juntas) { const fonte = j.espelhoDe?.id ?? j.id; if (fontes[fonte]) todas[j.id] = { ...fontes[fonte], fonte, ...(papel === 'junta' ? { sentido: fontes[fonte].sentido * (j.espelhoDe ? -1 : 1) } : {}) }; }
    return todas;
  };
  const lim = e.encaixes.limites;
  if (lim !== undefined && (!objeto(lim) || Object.keys(lim).some((k) => !['larguraMaxima', 'folgaDaLinhaDoMeio'].includes(k)))) throw new ErroDasProporcoes(`${onde}.limites = ${mostrar(lim)}`, '{ "larguraMaxima": mm, "folgaDaLinhaDoMeio": mm }', ctx.conserto(`${onde}.limites`));
  const limites = {};
  for (const k of Object.keys(lim ?? {})) limites[k] = numeroDe(lim[k], `${onde}.limites.${k}`, medidas, ctx, { positivo: true });
  return { porJunta: ler('juntas', 'junta'), porSegmento: ler('segmentos', 'segmento'), limites };
}

/** Lê a seção `esqueleto` e devolve a árvore concreta (espelhos expandidos, números resolvidos, posições em mm). */
export function resolverEsqueleto(doc, medidas, caminho = '<proporcoes.json>') {
  const ctx = contexto(caminho);
  const e = doc.esqueleto;
  if (!objeto(e)) throw new ErroDasProporcoes('nenhuma seção "esqueleto"', '"esqueleto": { "id", "familia", "saidas", "raiz", "juntas" }', `acrescente a seção "esqueleto" em ${curto(caminho)}; o formato está no cabeçalho de tools/modelar/esqueleto.mjs`);
  const id = slugDe(e.id, 'esqueleto.id', ctx);
  if (!FAMILIAS.includes(e.familia)) throw new ErroDasProporcoes(`esqueleto.familia = ${mostrar(e.familia)}`, `uma de ${FAMILIAS.join(', ')}`, ctx.conserto('esqueleto.familia'));
  if (!objeto(e.saidas) || ARQUIVOS.some(([k]) => typeof e.saidas[k] !== 'string' || !e.saidas[k])) {
    throw new ErroDasProporcoes(`esqueleto.saidas = ${mostrar(e.saidas)}`, '{ "andaime": "andaime.json", "articulacoes": "articulacoes.json" }', ctx.conserto('esqueleto.saidas'));
  }
  if (e.saidas.esqueleto !== undefined && (typeof e.saidas.esqueleto !== 'string' || !e.saidas.esqueleto)) {
    throw new ErroDasProporcoes(`esqueleto.saidas.esqueleto = ${mostrar(e.saidas.esqueleto)}`, 'o caminho do arquivo da árvore resolvida, como "esqueleto.json", ou nenhum', ctx.conserto('esqueleto.saidas.esqueleto'));
  }
  if (e.saidas.montagem !== undefined && (typeof e.saidas.montagem !== 'string' || !e.saidas.montagem)) {
    throw new ErroDasProporcoes(`esqueleto.saidas.montagem = ${mostrar(e.saidas.montagem)}`, 'o caminho do arquivo da montagem gerada dos encaixes, como "montagem-gerada.json", ou nenhum', ctx.conserto('esqueleto.saidas.montagem'));
  }
  if (doc.andaime && curto(doc.andaime.arquivo) === curto(e.saidas.andaime)) {
    throw new ErroDasProporcoes(`o andaime '${curto(e.saidas.andaime)}' declarado em "andaime" e em "esqueleto.saidas"`, 'cada arquivo gerado por uma só seção', ctx.conserto('esqueleto.saidas.andaime'));
  }
  if (!objeto(e.raiz)) throw new ErroDasProporcoes(`esqueleto.raiz = ${mostrar(e.raiz)}`, '{ "id", "posicao": [x, y, z], "raioDaBola" }', ctx.conserto('esqueleto.raiz'));
  const raiz = {
    id: slugDe(e.raiz.id, 'esqueleto.raiz.id', ctx),
    posicao: vetorDe(e.raiz.posicao, 'esqueleto.raiz.posicao', medidas, ctx),
    raioDaBola: numeroDe(e.raiz.raioDaBola, 'esqueleto.raiz.raioDaBola', medidas, ctx, { positivo: true }),
  };
  if (!Array.isArray(e.juntas) || !e.juntas.length) throw new ErroDasProporcoes(`esqueleto.juntas = ${mostrar(e.juntas)}`, 'uma lista com ao menos uma junta', ctx.conserto('esqueleto.juntas'));

  /* 1. as juntas declaradas por inteiro */
  const proprias = new Map();
  const lidas = e.juntas.map((j, i) => {
    const onde = `esqueleto.juntas[${i}]`;
    if (!objeto(j)) throw new ErroDasProporcoes(`${onde} = ${mostrar(j)}`, 'um objeto com id, pai e as medidas da junta', ctx.conserto(onde));
    const jid = slugDe(j.id, `${onde}.id`, ctx);
    const pai = slugDe(j.pai, `${onde}.pai`, ctx);
    if (j.espelho !== undefined) {
      const sobra = Object.keys(j).filter((k) => !['id', 'pai', 'espelho'].includes(k));
      if (sobra.length) throw new ErroDasProporcoes(`${onde} com espelho e também '${sobra.join("', '")}'`, 'só id, pai e espelho: o resto vem da junta espelhada', ctx.conserto(onde));
      if (!objeto(j.espelho) || typeof j.espelho.de !== 'string') throw new ErroDasProporcoes(`${onde}.espelho = ${mostrar(j.espelho)}`, "{ \"de\": id-da-junta, \"plano\": \"x\"|\"y\"|\"z\", \"troca\": [de, para] }", ctx.conserto(`${onde}.espelho`));
      if (!PLANOS.includes(j.espelho.plano)) throw new ErroDasProporcoes(`${onde}.espelho.plano = ${mostrar(j.espelho.plano)}`, `um de ${PLANOS.join(', ')}`, ctx.conserto(`${onde}.espelho.plano`));
      const t = j.espelho.troca;
      if (t !== undefined && !(Array.isArray(t) && t.length === 2 && t.every((s) => typeof s === 'string' && s))) throw new ErroDasProporcoes(`${onde}.espelho.troca = ${mostrar(t)}`, '[trecho do id, trecho que o substitui], como ["direito", "esquerdo"]', ctx.conserto(`${onde}.espelho.troca`));
      return { id: jid, pai, espelho: j.espelho, onde };
    }
    const bola = numeroDe(j.raioDaBola, `${onde}.raioDaBola`, medidas, ctx, { positivo: true });
    const bastao = numeroDe(j.raioDoBastao, `${onde}.raioDoBastao`, medidas, ctx, { positivo: true });
    const junta = {
      id: jid, pai, onde,
      comprimento: numeroDe(j.comprimento, `${onde}.comprimento`, medidas, ctx, { positivo: true }),
      direcao: unitario(vetorDe(j.direcao, `${onde}.direcao`, medidas, ctx, { naoNulo: true })),
      raioDaBola: bola, raioDoBastao: bastao,
      eixo: j.eixo === undefined ? null : unitario(vetorDe(j.eixo, `${onde}.eixo`, medidas, ctx, { naoNulo: true })),
      curso: null,
    };
    if (j.curso !== undefined) {
      if (!objeto(j.curso)) throw new ErroDasProporcoes(`${onde}.curso = ${mostrar(j.curso)}`, '{ "minimo": graus, "maximo": graus }', ctx.conserto(`${onde}.curso`));
      const minimo = numeroDe(j.curso.minimo, `${onde}.curso.minimo`, medidas, ctx), maximo = numeroDe(j.curso.maximo, `${onde}.curso.maximo`, medidas, ctx);
      if (!(minimo < maximo)) throw new ErroDasProporcoes(`${onde}.curso = { minimo: ${minimo}, maximo: ${maximo} }`, 'minimo menor que maximo', ctx.conserto(`${onde}.curso`));
      if (!junta.eixo) throw new ErroDasProporcoes(`${onde} com curso e sem eixo`, 'o eixo de giro da junta que tem curso', ctx.conserto(`${onde}.eixo`));
      junta.curso = { minimo, maximo };
    }
    proprias.set(jid, junta);
    return junta;
  });

  /* 2. espelhos expandidos sobre as juntas próprias */
  const ids = new Set([raiz.id]);
  const duplicada = (jid, onde) => { if (ids.has(jid)) throw new ErroDasProporcoes(`${onde}: o id '${jid}' repetido`, 'um id diferente para cada junta, a raiz inclusa', ctx.conserto(`${onde}.id`)); ids.add(jid); };
  const juntas = [];
  for (const j of lidas) {
    if (!j.espelho) { duplicada(j.id, j.onde); juntas.push(j); continue; }
    const { de, plano, troca } = j.espelho;
    const fonte = proprias.get(de);
    if (!fonte) {
      const eEspelho = lidas.some((x) => x.espelho && x.id === de);
      throw new ErroDasProporcoes(`${j.onde}.espelho.de = '${de}'${eEspelho ? ', que é ele mesmo um espelho' : ', que não existe'}`, `o id de uma junta declarada por inteiro: ${[...proprias.keys()].slice(0, 12).join(', ')}`, ctx.conserto(`${j.onde}.espelho.de`));
    }
    const subarvore = [fonte];
    for (let k = 0; k < subarvore.length; k++) for (const c of proprias.values()) if (c.pai === subarvore[k].id && !subarvore.includes(c)) subarvore.push(c);
    if (subarvore.length > 1 && !troca) throw new ErroDasProporcoes(`${j.onde}.espelho sem "troca", e '${de}' tem ${subarvore.length - 1} descendente(s)`, 'troca: [trecho do id, trecho que o substitui], para nomear os descendentes do lado espelhado', ctx.conserto(`${j.onde}.espelho.troca`));
    const nome = (idFonte) => (idFonte === de ? j.id : idFonte.split(troca[0]).join(troca[1]));
    for (const f of subarvore) {
      const novoId = nome(f.id);
      duplicada(novoId, j.onde);
      juntas.push({
        ...f, id: novoId, pai: f === fonte ? j.pai : nome(f.pai), onde: j.onde, direcao: refletir(f.direcao, plano),
        eixo: f.eixo ? refletir(f.eixo, plano).map((x) => -x) : null,
        espelhoDe: { id: f.id, plano, paiDaFonte: f.pai, raiz: f === fonte },
      });
    }
  }

  /* 3. pai que existe e ciclo */
  const porId = new Map(juntas.map((j) => [j.id, j]));
  for (const j of juntas) {
    if (j.pai !== raiz.id && !porId.has(j.pai)) throw new ErroDasProporcoes(`${j.onde}.pai = '${j.pai}', que não existe`, `a raiz '${raiz.id}' ou um id de junta: ${juntas.slice(0, 12).map((x) => x.id).join(', ')}`, ctx.conserto(`${j.onde}.pai`));
  }
  for (const j of juntas) {
    const visto = [j.id];
    for (let p = j.pai; p !== raiz.id; p = porId.get(p).pai) {
      if (visto.includes(p)) throw new ErroDasProporcoes(`o ciclo ${[...visto.slice(visto.indexOf(p)), p].join(' -> ')} em esqueleto.juntas`, `uma árvore: toda junta chega à raiz '${raiz.id}' subindo pelos pais`, ctx.conserto(`${j.onde}.pai`));
      visto.push(p);
    }
  }

  /* 4. posições e o pai do espelho */
  const posicoes = new Map([[raiz.id, raiz.posicao]]);
  const posicaoDe = (j) => {
    if (posicoes.has(j.id)) return posicoes.get(j.id);
    const base = posicaoDe(j.pai === raiz.id ? { id: raiz.id } : porId.get(j.pai));
    const p = base.map((x, i) => x + j.comprimento * j.direcao[i]);
    posicoes.set(j.id, p);
    return p;
  };
  for (const j of juntas) posicaoDe(j);
  for (const j of juntas) {
    if (!j.espelhoDe?.raiz) continue;
    const { plano, paiDaFonte } = j.espelhoDe;
    const pFonte = posicoes.get(paiDaFonte);
    const esperado = pFonte.map((x, i) => (i === INDICE[plano] ? 2 * raiz.posicao[i] - x : x));
    const real = posicoes.get(j.pai);
    if (esperado.some((x, i) => Math.abs(x - real[i]) > 1e-6)) {
      throw new ErroDasProporcoes(`${j.onde}.pai = '${j.pai}', em ${JSON.stringify(real.map(arred))}`, `o espelho (plano ${plano}) do pai '${paiDaFonte}' de '${j.espelhoDe.id}', em ${JSON.stringify(esperado.map(arred))}`, ctx.conserto(`${j.onde}.pai`));
    }
  }
  const filhos = (jid) => juntas.filter((j) => j.pai === jid);
  for (const j of juntas) if (j.curso && !filhos(j.id).length) throw new ErroDasProporcoes(`a junta '${j.id}' com curso e sem filha`, 'ao menos uma junta que pende dela para girar', ctx.conserto(`${j.onde}.curso`));

  const chao = e.chao === undefined ? null : numeroDe(e.chao, 'esqueleto.chao', medidas, ctx);

  /* poses: ângulo por junta com curso, dentro do curso */
  const poses = [];
  if (e.poses !== undefined) {
    if (!objeto(e.poses)) throw new ErroDasProporcoes(`esqueleto.poses = ${mostrar(e.poses)}`, '{ "nome-da-pose": { "angulos": { "id-da-junta": graus } } }', ctx.conserto('esqueleto.poses'));
    for (const [nome, p] of Object.entries(e.poses)) {
      const onde = `esqueleto.poses.${nome}`;
      if (!SLUG.test(nome) || nome === 'zero') throw new ErroDasProporcoes(`${onde}, o nome ${mostrar(nome)}`, `um slug em minúsculas diferente de "zero" (a pose zero, com todos os ângulos em 0, sempre existe)`, ctx.conserto(onde));
      if (!objeto(p) || (p.angulos !== undefined && !objeto(p.angulos))) throw new ErroDasProporcoes(`${onde} = ${mostrar(p)}`, '{ "angulos": { "id-da-junta": graus } }', ctx.conserto(onde));
      const angulos = {};
      for (const [jid, valor] of Object.entries(p.angulos ?? {})) {
        const campo = `${onde}.angulos.${jid}`;
        const junta = juntas.find((x) => x.id === jid);
        if (!junta?.curso) throw new ErroDasProporcoes(`${campo} = ${mostrar(valor)}, '${jid}' ${junta ? 'sem curso' : 'que não existe'}`, `o id de uma junta com curso: ${juntas.filter((x) => x.curso).map((x) => x.id).join(', ')}`, ctx.conserto(campo));
        const graus = numeroDe(valor, campo, medidas, ctx);
        if (graus < junta.curso.minimo || graus > junta.curso.maximo) {
          throw new ErroDasProporcoes(`${campo} = ${graus}${typeof valor === 'string' ? ` (de ${mostrar(valor)})` : ''}`, `um ângulo entre ${junta.curso.minimo} e ${junta.curso.maximo} graus, o curso da junta '${jid}'`, ctx.conserto(campo));
        }
        angulos[jid] = graus;
      }
      let deslocamentoDaRaiz;
      if (p.deslocamentoDaRaiz !== undefined) {
        const campo = `${onde}.deslocamentoDaRaiz`;
        if (!Array.isArray(p.deslocamentoDaRaiz) || p.deslocamentoDaRaiz.length !== 3) throw new ErroDasProporcoes(`${campo} = ${mostrar(p.deslocamentoDaRaiz)}`, 'um vetor [x, y, z] em mm, número ou fórmula, que move a raiz e tudo o que pende dela nesta pose (o sentado baixa a bacia)', ctx.conserto(campo));
        deslocamentoDaRaiz = p.deslocamentoDaRaiz.map((v, i) => numeroDe(v, `${campo}[${i}]`, medidas, ctx));
      }
      poses.push(deslocamentoDaRaiz ? { nome, angulos, deslocamentoDaRaiz } : { nome, angulos });
    }
  }

  const juntasResolvidas = juntas.map((j) => ({ ...j, posicao: posicoes.get(j.id) }));
  const encaixes = lerEncaixes(e, juntasResolvidas, medidas, ctx);
  if (!encaixes && e.saidas.montagem) throw new ErroDasProporcoes('esqueleto.saidas.montagem sem esqueleto.encaixes', 'os encaixes que geram a montagem, ou nenhum caminho de montagem (um montagem-gerada.json antigo ficaria no disco sem conferência)', ctx.conserto('esqueleto.saidas.montagem'));
  if (encaixes && !e.saidas.montagem) throw new ErroDasProporcoes('esqueleto.encaixes sem esqueleto.saidas.montagem', 'o caminho do arquivo da montagem gerada, como { "montagem": "montagem-gerada.json" }', ctx.conserto('esqueleto.saidas'));
  return {
    id, familia: e.familia, saidas: e.saidas, chao, poses, ...(encaixes ? { encaixes } : {}),
    objetivo: e.objetivo ?? `esqueleto-${id}`, alvo: e.alvo ?? `alvo-${id}`,
    intencao: e.intencao ?? `Esqueleto de proporção ${id}: uma bola por junta e um bastão por membro, na pose zero.`,
    raiz,
    juntas: juntasResolvidas,
  };
}

/* ---------- geração ---------- */

const descendentes = (arvore, jid) => {
  const lista = [];
  const ir = (p) => { for (const j of arvore.juntas) if (j.pai === p) { lista.push(j.id); ir(j.id); } };
  ir(jid);
  return lista;
};

export function gerarAndaimeDoEsqueleto(arvore) {
  const { raiz, juntas } = arvore;
  const posDe = new Map([[raiz.id, raiz.posicao], ...juntas.map((j) => [j.id, j.posicao])]);
  const volumes = [{ id: `bola-${raiz.id}`, regioes: [raiz.id], tipo: 'esfera', centro: raiz.posicao.map(arred), raio: raiz.raioDaBola, segmentos: SEGMENTOS_DA_ESFERA }];
  const min = raiz.posicao.map((x) => x - raiz.raioDaBola), max = raiz.posicao.map((x) => x + raiz.raioDaBola);
  const cobrir = (p, r) => p.forEach((x, i) => { min[i] = Math.min(min[i], x - r); max[i] = Math.max(max[i], x + r); });
  const landmarks = [{ id: `junta-${raiz.id}`, posicao: raiz.posicao.map(arred) }];
  const portas = [];
  for (const j of juntas) {
    const pai = posDe.get(j.pai), p = j.posicao;
    const meio = p.map((x, i) => (x + pai[i]) / 2);
    volumes.push({ id: `bola-${j.id}`, regioes: [j.id], tipo: 'esfera', centro: p.map(arred), raio: j.raioDaBola, segmentos: SEGMENTOS_DA_ESFERA });
    const paralelo = j.direcao.findIndex((c) => Math.abs(Math.abs(c) - 1) < EPS);
    if (paralelo >= 0) volumes.push({ id: `bastao-${j.id}`, regioes: [j.id], tipo: 'cilindro', centro: meio.map(arred), eixo: PLANOS[paralelo], raio: j.raioDoBastao, comprimento: arred(j.comprimento), segmentos: 24 });
    else {
      const metade = j.direcao.map((c) => (c * j.comprimento) / 2);
      volumes.push({ id: `bastao-${j.id}`, regioes: [j.id], tipo: 'tubo', centro: meio.map(arred), caminho: [metade.map((x) => arred(-x)), metade.map(arred)], raio: j.raioDoBastao, raioCurva: 0, segmentos: SEGMENTOS_DO_BASTAO });
    }
    cobrir(p, j.raioDaBola);
    cobrir(pai, j.raioDoBastao);
    landmarks.push({ id: `junta-${j.id}`, posicao: p.map(arred) });
    if (j.eixo) portas.push({ id: `porta-${j.id}`, interface: { forma: 'cilindro', papel: 'macho', eixo: j.eixo.map(arred), centro: p.map(arred), raio: j.raioDoBastao, inicio: -j.raioDaBola, fim: j.raioDaBola } });
  }
  const andaime = {
    formato: 'mecanifica.andaime-global@2', id: arvore.id, objetivo: arvore.objetivo, alvo: arvore.alvo, familia: arvore.familia,
    intencao: arvore.intencao, unidade: 'mm', eixos: { direita: '+x', cima: '+y', frente: '+z' },
    envelope: { min: min.map(arred), max: max.map(arred) }, landmarks, volumes,
  };
  if (portas.length) andaime.portas = portas;
  normalizarAndaimeGlobal(andaime);
  return andaime;
}

export function gerarArticulacoesDoEsqueleto(arvore) {
  const articulacoes = arvore.juntas.filter((j) => j.curso).map((j) => {
    const filhas = arvore.juntas.filter((f) => f.pai === j.id).map((f) => f.id);
    const movel = filhas[0];
    const acompanham = descendentes(arvore, j.id).filter((d) => d !== movel).map((d) => [d]);
    return {
      id: j.id, tipo: 'revolucao', fixo: { caminho: [j.id], porta: `porta-${j.id}` }, movel: { caminho: [movel], porta: `porta-${j.id}` },
      unidade: 'graus', curso: { minimo: j.curso.minimo, maximo: j.curso.maximo }, passos: Math.max(1, Math.ceil((j.curso.maximo - j.curso.minimo) / 5)),
      folga: { valor: 0, unidade: 'mm' }, acompanham,
    };
  });
  return { nota: `Gerado de esqueleto.juntas em proporcoes.json por npm run esqueleto (${arvore.id}). Não edite à mão. Fixo é a própria junta, móvel é a primeira filha e acompanham é o resto do que pende dela.`, articulacoes };
}

/** A árvore resolvida como JSON (`mecanifica.esqueleto@1`), o que a receita da peça de bolas e bastões lê. */
export function esqueletoResolvido(arvore) {
  const cinco = (v) => v.map((x) => Number(x.toFixed(9)));
  const json = {
    formato: 'mecanifica.esqueleto@1', id: arvore.id, familia: arvore.familia, unidade: 'mm',
    nota: `Gerado de esqueleto em proporcoes.json por npm run esqueleto (${arvore.id}). Não edite à mão: a receita da peça de bolas e bastões lê este arquivo.`,
    chao: arvore.chao,
    raiz: { id: arvore.raiz.id, posicao: arvore.raiz.posicao.map(arred), raioDaBola: arvore.raiz.raioDaBola },
    juntas: arvore.juntas.map((j) => ({
      id: j.id, pai: j.pai, comprimento: arred(j.comprimento), direcao: cinco(j.direcao), raioDaBola: j.raioDaBola, raioDoBastao: j.raioDoBastao,
      eixo: j.eixo ? cinco(j.eixo) : null, curso: j.curso, posicao: j.posicao.map(arred),
    })),
    poses: arvore.poses,
  };
  return json;
}

/* ---------- a montagem gerada dos encaixes ---------- */

const R12 = (n) => Number(n.toFixed(12));
const R9 = (n) => Number(n.toFixed(9));
const R6 = (n) => Number(n.toFixed(6));
const ponto3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const matVec = (m, v) => m.map((l) => ponto3(l, v));
const matMat = (a, b) => a.map((l) => [0, 1, 2].map((j) => l[0] * b[0][j] + l[1] * b[1][j] + l[2] * b[2][j]));
const completar = (contrato, parametros) => Object.fromEntries(Object.entries(contrato.parametros).map(([nome, { padrao }]) => [nome, parametros[nome] ?? padrao]));
const receitaDeComposicao = (ref, id, composicao, argumentos) => ({ meta: { nome: ref }, CHAMADAS_COMPOSICOES: [{ id, composicao, argumentos }], PARAMS: {}, TOPO: {}, ALIASES: [], MATERIAIS: {} });

/** A impressão da malha de uma montagem resolvida (no referencial em que as poses vêm: a conferência da cadeia a tira no referencial dela, com a primeira peça na identidade, e não no do esqueleto): a malha de cada peça e a pose de cada instância (rotação a 12 casas, deslocamento a 9, em metro), na ordem das instâncias. */
export function hashDaMalha(resolvida) {
  const partes = resolvida.instancias.map((i) => ({ peca: sha256Hex(JSON.stringify(neutroCanonico(i.definicao.neutro))), rotacao: i.poseMundo.rotacao.map((l) => l.map(R12)), deslocamento: i.poseMundo.deslocamento.map(R9) }));
  return `sha256:${sha256Hex(JSON.stringify(partes))}`;
}

/** Quantos pontos de `alvo` não têm, a menos de `tolerancia` mm, um ponto de `candidatos` (grade de células de duas tolerâncias, vizinhança de 27). */
function pontosSemPar(alvo, candidatos, tolerancia) {
  const celula = tolerancia * 2;
  const chave = (p) => p.map((v) => Math.round(v / celula));
  const grade = new Map();
  for (const q of candidatos) { const k = chave(q).join(','); if (!grade.has(k)) grade.set(k, []); grade.get(k).push(q); }
  let semPar = 0;
  for (const p of alvo) {
    const [a, b, c] = chave(p);
    let achou = false;
    for (let dx = -1; dx <= 1 && !achou; dx++) for (let dy = -1; dy <= 1 && !achou; dy++) for (let dz = -1; dz <= 1 && !achou; dz++) {
      achou = (grade.get(`${a + dx},${b + dy},${c + dz}`) ?? []).some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) <= tolerancia);
    }
    if (!achou) semPar += 1;
  }
  return semPar;
}

/**
 * Quais peças do lado espelhado não saem do reflexo da origem com a mesma rotação: cada peça é `{ id, pontos }` (os vértices no mundo, em mm), `origem` e `espelhada` na mesma ordem, e o reflexo é
 * pelo plano `plano` ("x", "y" ou "z") que passa por `centro` (mm). Para cada peça devolve `semPar` (os vértices do reflexo da origem sem par na espelhada, e o contrário, com a tolerância em mm),
 * `deslizeMm` (o quanto a espelhada está deslocada do reflexo ao longo da normal do plano, pelo centro da caixa) e `semParComDeslize` (o mesmo depois de tirar o deslize). `foraDoReflexoComDeslize` diz que
 * nem o deslize ao longo da normal leva a peça ao reflexo dela: a perna espelhada por rotação própria não a põe onde o espelho a poria. Isto NÃO prova quiralidade: uma peça aquiral cuja simetria é um giro de
 * meia volta em torno de um eixo contido no plano (o cilindro com flange numa ponta, o tetraedro com plano de simetria inclinado) também sai marcada, porque aqui só se testam a mesma rotação e o deslize.
 * `foraDoReflexo` é o mesmo sem tirar o deslize.
 */
export function pecasForaDoReflexoComARotacao(origem, espelhada, { plano = 'x', centro = 0, tolerancia = 0.01 } = {}) {
  const k = INDICE[plano];
  const meio = (pontos) => { const v = pontos.map((p) => p[k]); return (Math.min(...v) + Math.max(...v)) / 2; };
  return origem.map((o, i) => {
    const e = espelhada[i];
    const refletidos = o.pontos.map((p) => p.map((v, c) => (c === k ? 2 * centro - v : v)));
    const semPar = pontosSemPar(refletidos, e.pontos, tolerancia) + pontosSemPar(e.pontos, refletidos, tolerancia);
    const deslize = meio(e.pontos) - meio(refletidos);
    const deslocados = refletidos.map((p) => p.map((v, c) => (c === k ? v + deslize : v)));
    const semParComDeslize = pontosSemPar(deslocados, e.pontos, tolerancia) + pontosSemPar(e.pontos, deslocados, tolerancia);
    return { id: e.id, semPar, deslizeMm: deslize, semParComDeslize, foraDoReflexo: semPar > 0, foraDoReflexoComDeslize: semParComDeslize > 0 };
  });
}

let REGISTRO = null;
const familias = () => {
  if (!REGISTRO) {
    const registro = criarRegistroDeFamilias();
    REGISTRO = { atuador: registro.obter('atuador-de-junta'), elo: registro.obter('elo-entre-juntas'), execucao: { registroOperacoes: registro.registroOperacoes, registroComposicoes: registro.registroComposicoes } };
  }
  return REGISTRO;
};
const LOCAL = new Map();
const NEUTROS = new Map();
const MONTAGENS = new Map();

/* as cadeias: cada junta com atuador começa uma, a menos que um elo a ligue ao pai, que também tem atuador */
function cadeiasDosEncaixes(arvore, ctx) {
  const { porJunta, porSegmento } = arvore.encaixes;
  const porId = new Map(arvore.juntas.map((j) => [j.id, j]));
  for (const sid of Object.keys(porSegmento)) {
    const j = porId.get(sid);
    for (const alvo of [j.pai, sid]) {
      if (porJunta[alvo]) continue;
      if (alvo === arvore.raiz.id) throw new ErroDasProporcoes(`esqueleto.encaixes.segmentos.${porSegmento[sid].fonte} com elo, e o pai '${alvo}' é a raiz, que não leva atuador`, 'um elo só entre duas juntas com atuador', ctx.conserto(`esqueleto.encaixes.segmentos.${porSegmento[sid].fonte} (remova o elo)`));
      throw new ErroDasProporcoes(`esqueleto.encaixes.segmentos.${porSegmento[sid].fonte} com elo, e a junta '${alvo}' sem atuador`, 'um atuador em cada ponta do segmento que leva um elo', ctx.conserto(`esqueleto.encaixes.juntas.${porId.get(alvo).espelhoDe?.id ?? alvo}`));
    }
  }
  if (!Object.keys(porJunta).length) throw new ErroDasProporcoes('esqueleto.encaixes sem nenhuma junta com atuador', 'ao menos duas juntas com atuador ligadas por um elo, em "juntas" e "segmentos"', ctx.conserto('esqueleto.encaixes'));
  const cadeias = [];
  for (const j of arvore.juntas) {
    if (!porJunta[j.id] || (porSegmento[j.id] && porJunta[j.pai])) continue;
    const elos = [{ junta: j, segmento: false }];
    for (let atual = j; ;) {
      const filhas = arvore.juntas.filter((f) => f.pai === atual.id && porJunta[f.id] && porSegmento[f.id]);
      if (filhas.length > 1) throw new ErroDasProporcoes(`a junta '${atual.id}' com ${filhas.length} segmentos de elo (${filhas.map((f) => f.id).join(', ')})`, 'uma cadeia sem ramo: ao máximo um segmento com elo sai de cada junta', ctx.conserto('esqueleto.encaixes.segmentos'));
      if (!filhas.length) break;
      elos.push({ junta: filhas[0], segmento: true });
      atual = filhas[0];
    }
    if (elos.length < 2) throw new ErroDasProporcoes(`a cadeia que começa em '${j.id}' com uma junta só`, 'ao menos duas juntas ligadas por um elo, porque a pose da cadeia alinha o eixo da primeira e a direção até a última ao esqueleto', ctx.conserto(`esqueleto.encaixes.segmentos`));
    cadeias.push({ id: `cadeia-${j.id}`, elos });
  }
  return cadeias;
}

function atuadorDe(enc, campo, ctx) {
  const { diametro, ...resto } = enc.parametros;
  try { return { ...parametrosDoAtuador(diametro), ...resto }; } catch (erro) { throw new ErroDasProporcoes(`${campo}.parametros.diametro = ${mostrar(diametro)}`, `um diâmetro da tabela do atuador de junta (${erro.message.split('aceitos: ')[1] ?? '40, 60, 80, 100 ou 120'})`, ctx.conserto(`${campo}.parametros`)); }
}
function recusaDaFamilia(campo, erro, ctx) {
  return new ErroDasProporcoes(`${campo}: ${erro.message}`, 'parâmetros que a família aceita', ctx.conserto(`${campo}.parametros`));
}

/* a montagem de uma cadeia no referencial dela: a primeira carcaça na identidade e o resto pelas portas */
function montarCadeia(arvore, cadeia, ctx) {
  const { porJunta, porSegmento } = arvore.encaixes;
  const fam = familias();
  const instancias = []; const etapas = []; const posicoes = []; const receitas = {};
  const nova = (id, ref) => { instancias.push({ id, alvo: { tipo: 'peca', ref } }); etapas.push(id); };
  const posicao = (id, instancia, porta, emInstancia, emPorta) => posicoes.push({ id, instancia, porta, em: { instancia: emInstancia, porta: emPorta }, unidade: 'mm', afastamento: 0 });
  let anterior = null;
  for (const { junta, segmento } of cadeia.elos) {
    const enc = porJunta[junta.id];
    const campo = `esqueleto.encaixes.juntas.${enc.fonte}`;
    const atuador = atuadorDe(enc, campo, ctx);
    try { chamar(fam.atuador, 'atuador', atuador); } catch (erro) { throw recusaDaFamilia(campo, erro, ctx); }
    const pecas = pecasDoAtuador(completar(fam.atuador.contrato, atuador), `${arvore.id}.${enc.fonte}`);
    Object.assign(receitas, pecas.receitas);
    const carcaca = `carcaca-${junta.id}`; const saida = `saida-${junta.id}`;
    if (segmento) {
      const seg = porSegmento[junta.id];
      const campoS = `esqueleto.encaixes.segmentos.${seg.fonte}`;
      if (['comprimento', 'de', 'para'].some((k) => k in seg.parametros)) throw new ErroDasProporcoes(`${campoS}.parametros com comprimento, de ou para`, 'o elo toma o comprimento do segmento do esqueleto e as flanges dos dois atuadores: nada disso se escreve duas vezes', ctx.conserto(`${campoS}.parametros`));
      let elo;
      try { elo = parametrosDoElo({ de: anterior.atuador, para: atuador, comprimento: junta.comprimento, ...seg.parametros }); chamar(fam.elo, 'elo', elo); } catch (erro) { throw recusaDaFamilia(campoS, erro, ctx); }
      const ref = `${arvore.id}.${seg.fonte}.elo`;
      const { composicao, argumentos } = derivarElo(completar(fam.elo.contrato, elo));
      receitas[ref] = receitaDeComposicao(ref, 'elo', composicao, argumentos);
      const idDoElo = `elo-${junta.id}`;
      nova(idDoElo, ref); posicao(`${idDoElo}-na-saida`, idDoElo, 'boca-a', anterior.saida, 'saida');
      nova(carcaca, pecas.refs.carcaca); posicao(`${carcaca}-no-elo`, carcaca, 'fixacao', idDoElo, 'boca-b');
    } else nova(carcaca, pecas.refs.carcaca);
    nova(saida, pecas.refs.saida); posicao(`${saida}-no-eixo`, saida, 'eixo-da-saida', carcaca, 'eixo');
    anterior = { atuador, saida };
  }
  const articulacoes = cadeia.elos.filter(({ junta }) => junta.curso).map(({ junta }) => {
    const saida = `saida-${junta.id}`;
    const depois = etapas.slice(etapas.indexOf(saida) + 1);
    const declaracao = declaracaoDaJunta(junta.id, `carcaca-${junta.id}`, saida, depois);
    /* o curso da articulação é no sentido do eixo executado: no sentido oposto ao do esqueleto o intervalo troca de sinal */
    const sentido = porJunta[junta.id].sentido;
    return { ...declaracao, curso: sentido === 1 ? { ...junta.curso } : { minimo: 0 - junta.curso.maximo, maximo: 0 - junta.curso.minimo } };
  });
  const juntas = cadeia.elos.filter(({ junta }) => junta.curso).map(({ junta }) => { const saida = `saida-${junta.id}`; return { id: junta.id, sentido: porJunta[junta.id].sentido, carcaca: `carcaca-${junta.id}`, saida, moveis: etapas.slice(etapas.indexOf(saida)) }; });
  const gerada = { montagem: { formato: 'mecanifica.montagem', versao: 5, id: `${arvore.id}-${cadeia.id}`, instancias, relacoes: [], etapas, vinculos: [], posicoes }, receitas, articulacoes };
  const chave = JSON.stringify({ m: gerada.montagem, r: gerada.receitas });
  if (!LOCAL.has(chave)) LOCAL.set(chave, resolverMontagemDaFamilia({ montar: () => gerada }, {}, fam.execucao, { neutros: NEUTROS }));
  const local = LOCAL.get(chave);
  if (!local.resolvida) throw new ErroDasProporcoes(`a cadeia '${cadeia.id}' não montou: ${local.problemas.map((p) => p.mensagem).join(' | ')}`, 'a montagem v5 gerada dos encaixes válida e resolvida pelas portas', ctx.conserto('esqueleto.encaixes'));
  if (local.problemas.length) throw new ErroDasProporcoes(`a cadeia '${cadeia.id}' montou com problema: ${local.problemas.map((p) => p.mensagem).join(' | ')}`, 'nenhum problema', ctx.conserto('esqueleto.encaixes'));
  return { gerada, local, juntas };
}

/* o referencial de um eixo e de uma direção: o eixo, a parte da direção perpendicular a ele e o terceiro vetor; nulo se a direção é paralela ao eixo */
function referencialDe(eixo, direcao) {
  const perp = direcao.map((v, i) => v - eixo[i] * ponto3(direcao, eixo));
  if (norma(perp) < 1e-6 * Math.max(1, norma(direcao))) return null;
  const f2 = unitario(perp);
  return [eixo, f2, cruz3(eixo, f2)];
}

/** O giro, em graus, que a carcaça do lado espelhado leva em torno do eixo dela para o reflexo coincidir (a saída do cabo). */
const GIRO_DA_CARCACA_ESPELHADA = 180;
const TOLERANCIA_DO_EIXO_MM = 0.01;
const TOLERANCIA_ANGULAR_GRAUS = 1e-4;

/* a pose da cadeia no esqueleto: gira o eixo da primeira junta e a direção até a última ao que o esqueleto tem, e põe o centro da primeira junta no dela; confere o eixo de cada junta */
function colocarCadeia(arvore, cadeia, montada, ctx) {
  const { local } = montada;
  const instanciasLocais = local.resolvida.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento }));
  const portas = resolverPortasDeMontagem(instanciasLocais);
  const juntas = cadeia.elos.map((e) => e.junta);
  for (const j of juntas) if (!j.eixo) throw new ErroDasProporcoes(`a junta '${j.id}' com atuador e sem eixo`, 'o eixo de giro da junta que leva um atuador', ctx.conserto(`esqueleto.juntas ${j.id}.eixo`));
  const eixos = juntas.map((j) => { const p = portas.get(`carcaca-${j.id}.eixo`); return { direcao: unitario(p.eixo), centro: p.centro.map((v) => v * 1000) }; });
  const ultimo = juntas.length - 1;
  /* o eixo que o esqueleto espera do executado em cada junta: o dela, vezes o sentido declarado (-1 no lado espelhado cujo reflexo vira o eixo ao contrário) */
  const sentidos = juntas.map((j) => arvore.encaixes.porJunta[j.id].sentido);
  const alvos = juntas.map((j, k) => j.eixo.map((v) => v * sentidos[k]));
  const fEsq = referencialDe(alvos[0], juntas[ultimo].posicao.map((v, i) => v - juntas[0].posicao[i]));
  const fLoc = referencialDe(eixos[0].direcao, eixos[ultimo].centro.map((v, i) => v - eixos[0].centro[i]));
  if (!fEsq || !fLoc) throw new ErroDasProporcoes(`a cadeia '${cadeia.id}' com a última junta sobre o eixo executado da primeira (os elos põem as juntas em linha com o eixo, como o elo reto de forma 1 entre eixos coaxiais)`, 'as juntas da cadeia fora do eixo da primeira, como no elo de chapa (forma 2) ou no elo com desvio, para a pose da cadeia ficar definida', ctx.conserto('esqueleto.encaixes.segmentos'));
  const R = [0, 1, 2].map((r) => [0, 1, 2].map((c) => R12(fEsq[0][r] * fLoc[0][c] + fEsq[1][r] * fLoc[1][c] + fEsq[2][r] * fLoc[2][c])));
  const t = matVec(R, eixos[0].centro).map((v, i) => R9((juntas[0].posicao[i] - v) / 1000));
  const desvios = juntas.map((j, k) => {
    const centro = matVec(R, eixos[k].centro).map((v, i) => v + t[i] * 1000);
    const v = centro.map((x, i) => x - j.posicao[i]);
    const ao = ponto3(v, j.eixo);
    const fora = norma(v.map((x, i) => x - ao * j.eixo[i]));
    const angulo = (Math.acos(Math.max(-1, Math.min(1, ponto3(matVec(R, eixos[k].direcao), alvos[k])))) * 180) / Math.PI;
    if (fora > TOLERANCIA_DO_EIXO_MM || angulo > TOLERANCIA_ANGULAR_GRAUS) {
      throw new ErroDasProporcoes(`o eixo executado da junta '${j.id}' a ${R6(fora)} mm da junta do esqueleto e a ${R6(angulo)} graus do eixo dela`, `o eixo da junta sobre o ponto do esqueleto (até ${TOLERANCIA_DO_EIXO_MM} mm) e no sentido ${sentidos[k] === 1 ? 'do eixo dela' : 'oposto ao do eixo dela, o que o sentido -1 declara'} (até ${TOLERANCIA_ANGULAR_GRAUS} graus)${angulo > 179.99 ? `; se o atuador gira ao contrário do eixo do esqueleto, declare "sentido": ${-sentidos[k]} em esqueleto.encaixes.juntas.${arvore.encaixes.porJunta[j.id].fonte} (o lado espelhado o herda com o sinal trocado)` : ''}`, ctx.conserto('esqueleto.encaixes'));
    }
    /* o sentido do deslize em relação ao plano do espelho (x pela raiz): a mesma junta desliza para fora numa perna e para o meio na outra */
    const lado = Math.sign(j.posicao[0] - arvore.raiz.posicao[0]);
    const sentido = lado === 0 || Math.abs(v[0]) < 1e-6 ? null : v[0] * lado > 0 ? 'para-fora' : 'para-o-meio';
    return { junta: j.id, sentido: sentidos[k], aoLongoDoEixoMm: R6(ao), foraDoEixoMm: R6(fora), anguloDoEixoGraus: R6(angulo), sentidoDoDeslizeEmX: sentido };
  });
  /* as poses que a cadeia deve ter no esqueleto: a local levada por T */
  const posesAlvo = new Map(local.resolvida.instancias.map((i) => [i.id, { rotacao: matMat(R, i.poseMundo.rotacao), deslocamento: matVec(R, i.poseMundo.deslocamento).map((v, k) => v + t[k]) }]));
  /* a cadeia espelhada (as juntas com eixo perpendicular ao plano do espelho): o reflexo da carcaça é a carcaça girada meia volta em torno do eixo dela, porque a saída do cabo fica de um lado, e a cadeia só
     gira por inteiro; a carcaça de cada junta leva essa meia volta, e a saída, o elo e o resto ficam onde estavam */
  const plano = juntas[0].espelhoDe?.plano;
  if (plano) {
    const torto = juntas.find((j) => Math.abs(j.eixo[INDICE[plano]]) <= 0.999);
    if (torto) throw new ErroDasProporcoes(`a cadeia espelhada '${cadeia.id}' com a junta '${torto.id}' de eixo ${JSON.stringify(torto.eixo.map(arred))}, que não é perpendicular ao plano ${plano} do espelho`, `eixos perpendiculares ao plano do espelho: a meia volta da carcaça em torno do eixo é o que leva a saída do cabo ao reflexo, e só vale assim`, ctx.conserto(`esqueleto.juntas ${torto.id}.eixo (ou tire o encaixe das juntas espelhadas dessa cadeia)`));
  }
  const giroDaCarcaca = plano ? GIRO_DA_CARCACA_ESPELHADA : 0;
  if (giroDaCarcaca) {
    juntas.forEach((j, k) => {
      const eixo = unitario(matVec(R, eixos[k].direcao));
      const centro = matVec(R, eixos[k].centro).map((v, m) => (v + t[m] * 1000) / 1000);
      posesAlvo.set(`carcaca-${j.id}`, poseNoValor(posesAlvo.get(`carcaca-${j.id}`), { id: j.id, tipo: 'revolucao', eixo, centro }, (giroDaCarcaca * Math.PI) / 180));
    });
  }
  const primeira = montada.gerada.montagem.instancias[0].id;
  const pose = { rotacao: posesAlvo.get(primeira).rotacao.map((l) => l.map(R12)), deslocamento: posesAlvo.get(primeira).deslocamento.map(R9) };
  /* a posição por porta sem referência na porta (o eixo cilíndrico da carcaça e da saída) deixa o giro em torno do eixo livre, e o que ela escolhe depende do referencial; o `giro` de cada posição o fixa no
     valor que põe a peça na pose do alvo, de modo que a montagem gravada resolve, em qualquer resolvedor, para as poses calculadas aqui */
  const neutroDe = (id) => local.resolvida.instancias.find((i) => i.id === id).definicao.neutro;
  const posicoes = montada.gerada.montagem.posicoes.map((p) => {
    const vizinhaNoMundo = interfaceNoMundo(neutroDe(p.em.instancia).portas.get(p.em.porta).interface, posesAlvo.get(p.em.instancia));
    const { pose: sem } = poseQueEncaixa(neutroDe(p.instancia).portas.get(p.porta).interface, vizinhaNoMundo, p.afastamento / 1000, 0);
    const alvo = posesAlvo.get(p.instancia).rotacao;
    const delta = matMat(alvo, sem.rotacao[0].map((_, c) => sem.rotacao.map((l) => l[c])));
    const k = unitario(vizinhaNoMundo.normal ?? vizinhaNoMundo.eixo);
    const seno = 0.5 * ponto3(k, [delta[2][1] - delta[1][2], delta[0][2] - delta[2][0], delta[1][0] - delta[0][1]]);
    const cosseno = (delta[0][0] + delta[1][1] + delta[2][2] - 1) / 2;
    const giro = R9(normalizarGiro((Math.atan2(seno, cosseno) * 180) / Math.PI));
    return Math.abs(giro) < 1e-9 ? p : { ...p, giro };
  });
  const montagem = {
    ...montada.gerada.montagem,
    instancias: montada.gerada.montagem.instancias.map((i, k) => (k === 0 ? { ...i, pose } : i)),
    posicoes,
  };
  const final = resolverMontagemDaFamilia({ montar: () => ({ ...montada.gerada, montagem }) }, {}, familias().execucao, { neutros: NEUTROS });
  if (!final.resolvida || final.problemas.length) throw new ErroDasProporcoes(`a cadeia '${cadeia.id}' não resolveu no esqueleto: ${final.problemas.map((p) => p.mensagem).join(' | ')}`, 'a montagem v5 da cadeia, com a pose e o giro, resolvida pelas portas', ctx.conserto('esqueleto.encaixes'));
  for (const i of final.resolvida.instancias) {
    const esperado = posesAlvo.get(i.id);
    const erro = Math.max(...i.poseMundo.rotacao.flat().map((v, m) => Math.abs(v - esperado.rotacao.flat()[m])), ...i.poseMundo.deslocamento.map((v, m) => Math.abs(v - esperado.deslocamento[m])));
    if (erro > 1e-6) throw new ErroDasProporcoes(`a instância '${i.id}' resolvida a ${erro} (rotação e metro) da pose calculada para a cadeia '${cadeia.id}'`, 'a montagem gravada resolvendo para a pose calculada (até 1e-6)', ctx.conserto('esqueleto.encaixes'));
  }
  return { pose, desvios, instancias: final.resolvida.instancias, giroDaCarcaca, montagem };
}

const pontosNoMundoMm = (i) => [...i.definicao.neutro.V.values()].map((p) => matVec(i.poseMundo.rotacao, p).map((v, k) => (v + i.poseMundo.deslocamento[k]) * 1000));

/**
 * A montagem v5 gerada dos encaixes do esqueleto: cada cadeia de juntas com atuador (ligadas por elo) posta pelas portas, a primeira peça dela com a pose que leva o eixo da primeira junta
 * ao do esqueleto, as articulações com `acompanham` e as instâncias que cada junta move (`moveis`, na ordem da raiz para a ponta, para `posarMontagem`), e a conferência: o desvio do eixo
 * executado contra a junta do esqueleto, a malha, a largura em x e a folga da linha do meio, e, na cadeia espelhada, as peças que não saem do reflexo com a mesma rotação. Devolve `{ arquivo, resolvida, cadeias }`.
 */
export function montagemDosEncaixes(arvore, caminho = '<proporcoes.json>') {
  const ctx = contexto(caminho);
  if (!arvore.encaixes) throw new ErroDasProporcoes('nenhuma seção "esqueleto.encaixes"', '"encaixes": { "juntas": { ... }, "segmentos": { ... } }', ctx.conserto('esqueleto.encaixes'));
  const memo = JSON.stringify({ id: arvore.id, raiz: arvore.raiz, juntas: arvore.juntas.map((j) => ({ id: j.id, pai: j.pai, c: j.comprimento, e: j.eixo, p: j.posicao, k: j.curso, h: j.espelhoDe?.id })), enc: arvore.encaixes });
  if (MONTAGENS.has(memo)) return MONTAGENS.get(memo);
  const lista = cadeiasDosEncaixes(arvore, ctx);
  const cadeias = lista.map((cadeia) => {
    const montada = montarCadeia(arvore, cadeia, ctx);
    const colocada = colocarCadeia(arvore, cadeia, montada, ctx);
    return { ...cadeia, ...montada, ...colocada, gerada: { ...montada.gerada, montagem: colocada.montagem } };
  });
  /* da raiz para a ponta: a cadeia mais perto da raiz primeiro, que é a ordem que `posarMontagem` pede */
  const porIdDaArvore = new Map(arvore.juntas.map((j) => [j.id, j]));
  const profundidade = (id) => { let n = 0; for (let p = id; p !== arvore.raiz.id; p = porIdDaArvore.get(p).pai) n += 1; return n; };
  cadeias.sort((a, b) => profundidade(a.elos[0].junta.id) - profundidade(b.elos[0].junta.id));
  /* cada junta leva também as cadeias que pendem dela no esqueleto (o tronco leva a cadeia do braço): entram em `moveis` e em `acompanham` */
  for (const c of cadeias) {
    for (const { junta } of c.elos) {
      const abaixo = new Set(descendentes(arvore, junta.id));
      const extras = cadeias.filter((o) => o !== c && abaixo.has(o.elos[0].junta.id)).flatMap((o) => o.gerada.montagem.etapas);
      if (!extras.length) continue;
      const declarada = c.juntas.find((j) => j.id === junta.id);
      if (declarada) declarada.moveis = [...declarada.moveis, ...extras];
      const articulacao = c.gerada.articulacoes.find((a) => a.id === junta.id);
      if (articulacao) articulacao.acompanham = [...(articulacao.acompanham ?? []), ...extras.map((i) => [i])];
    }
  }
  const xDoPlano = arvore.raiz.posicao[0];
  const resultado = cadeias.map((c) => {
    const xs = c.instancias.flatMap((i) => pontosNoMundoMm(i).map((p) => p[0]));
    const minimo = Math.min(...xs); const maximo = Math.max(...xs);
    const lado = Math.sign(c.elos[0].junta.posicao[0] - xDoPlano);
    return { ...c, larguraEmX: maximo - minimo, folgaDaLinhaDoMeio: lado === 0 ? null : lado > 0 ? minimo - xDoPlano : xDoPlano - maximo, xMinimo: minimo, xMaximo: maximo };
  });
  const { limites } = arvore.encaixes;
  for (const c of resultado) {
    if (limites.larguraMaxima !== undefined && c.larguraEmX > limites.larguraMaxima) throw new ErroDasProporcoes(`a cadeia '${c.id}' com ${R6(c.larguraEmX)} mm de largura em x`, `no máximo ${limites.larguraMaxima} mm (esqueleto.encaixes.limites.larguraMaxima)`, ctx.conserto('esqueleto.encaixes'));
    if (limites.folgaDaLinhaDoMeio !== undefined && c.folgaDaLinhaDoMeio !== null && c.folgaDaLinhaDoMeio < limites.folgaDaLinhaDoMeio) throw new ErroDasProporcoes(`a cadeia '${c.id}' a ${R6(c.folgaDaLinhaDoMeio)} mm da linha do meio`, `ao menos ${limites.folgaDaLinhaDoMeio} mm (esqueleto.encaixes.limites.folgaDaLinhaDoMeio)`, ctx.conserto('esqueleto.encaixes'));
  }
  /* o lado espelhado: a peça que só gira e desliza é o reflexo da de origem? */
  for (const c of resultado) {
    const cabeca = c.elos[0].junta;
    if (!cabeca.espelhoDe) continue;
    const origem = resultado.find((o) => o.elos[0].junta.id === cabeca.espelhoDe.id);
    if (!origem) continue;
    const pares = pecasForaDoReflexoComARotacao(origem.instancias.map((i) => ({ id: i.id, pontos: pontosNoMundoMm(i) })), c.instancias.map((i) => ({ id: i.id, pontos: pontosNoMundoMm(i) })), { plano: cabeca.espelhoDe.plano, centro: arvore.raiz.posicao[INDICE[cabeca.espelhoDe.plano]] });
    c.espelho = { de: origem.id, plano: cabeca.espelhoDe.plano, reflexoExato: pares.every((p) => p.semPar === 0), pecasForaDoReflexoComDeslize: pares.filter((p) => p.foraDoReflexoComDeslize).map((p) => p.id), pecasForaDoReflexo: pares.filter((p) => p.foraDoReflexo).map((p) => ({ id: p.id, deslizeMm: R6(p.deslizeMm) })) };
  }
  const montagem = {
    formato: 'mecanifica.montagem', versao: 5, id: `${arvore.id}-encaixes`,
    instancias: resultado.flatMap((c) => c.gerada.montagem.instancias.map((i, k) => (k === 0 ? { ...i, pose: { rotacao: c.pose.rotacao, deslocamento: c.pose.deslocamento } } : i))),
    relacoes: [], etapas: resultado.flatMap((c) => c.gerada.montagem.etapas), vinculos: [], posicoes: resultado.flatMap((c) => c.gerada.montagem.posicoes),
  };
  lerMontagemPersistida(montagem);
  const arquivo = {
    formato: 'mecanifica.montagem-do-esqueleto@1',
    nota: `Gerado de esqueleto.encaixes em proporcoes.json por npm run esqueleto (${arvore.id}). Não edite à mão. Cada cadeia de juntas com atuador é posta pelas portas, e a primeira peça dela leva a pose que alinha o eixo da primeira junta e a direção até a última ao esqueleto; o lado espelhado usa as mesmas receitas, com rotação própria.`,
    montagem,
    receitas: Object.assign({}, ...resultado.map((c) => c.gerada.receitas)),
    articulacoes: resultado.flatMap((c) => c.gerada.articulacoes),
    juntas: resultado.flatMap((c) => c.juntas),
    conferencia: {
      cadeias: resultado.map((c) => ({
        id: c.id, juntas: c.desvios, malhaLocal: hashDaMalha(c.local.resolvida), larguraEmXMm: R6(c.larguraEmX), folgaDaLinhaDoMeioMm: c.folgaDaLinhaDoMeio === null ? null : R6(c.folgaDaLinhaDoMeio),
        ...(c.espelho ? { espelho: c.espelho } : {}),
      })),
    },
  };
  lerMontagemDoEsqueleto(arquivo);
  const resolvida = { instancias: resultado.flatMap((c) => c.instancias) };
  /* o que sai do cache é o mesmo objeto em toda chamada: congelado, para um consumidor que o muda falhar na hora em vez de vazar para a geração seguinte */
  congelar(arquivo); congelar(resolvida.instancias.map((i) => i.poseMundo)); congelar(resultado.map((c) => [c.pose, c.desvios, c.espelho]));
  Object.freeze(resolvida.instancias); Object.freeze(resultado);
  const saida = Object.freeze({ arquivo, resolvida: Object.freeze(resolvida), cadeias: resultado });
  MONTAGENS.set(memo, saida);
  return saida;
}

/** Os valores de pose em radiano por id de junta (o que `posarMontagem` pede) a partir dos ângulos em graus do esqueleto por id: o ângulo da junta de sentido -1 muda de sinal, porque o eixo executado está ao contrário do do esqueleto. `juntas` é a lista do pacote (`juntas` com `sentido`). */
export function valoresDaPose(juntas, angulosEmGraus) {
  const desconhecidas = Object.keys(angulosEmGraus).filter((id) => !juntas.some((j) => j.id === id));
  if (desconhecidas.length) throw new ErroDasProporcoes(`valoresDaPose com ângulo para ${desconhecidas.map((id) => `'${id}'`).join(', ')}, que não ${desconhecidas.length > 1 ? 'estão' : 'está'} nas juntas da montagem gerada`, `ids de junta do pacote: ${juntas.map((j) => j.id).join(', ')}`, 'tire o ângulo, ou declare o encaixe da junta em esqueleto.encaixes.juntas e rode npm run esqueleto -- --proporcoes=<proporcoes.json> --escrever');
  return Object.fromEntries(juntas.map((j) => [j.id, (((angulosEmGraus[j.id] ?? 0) * (j.sentido ?? 1)) * Math.PI) / 180]));
}

/** Esvazia o cache da montagem gerada e o das cadeias resolvidas: a geração seguinte refaz tudo (o teste de determinismo a usa). */
export function limparCacheDosEncaixes() { LOCAL.clear(); MONTAGENS.clear(); NEUTROS.clear(); }

const congelar = (v) => { if (v && typeof v === 'object' && !(v instanceof Map) && !(v instanceof Set) && !Object.isFrozen(v)) { Object.freeze(v); for (const x of Object.values(v)) congelar(x); } return v; };

/**
 * Lê o pacote `mecanifica.montagem-do-esqueleto@1` que o comando grava (o `montagem-gerada.json`): o formato, a montagem v5 pelo leitor da montagem persistida, e que cada instância tem a receita dela
 * no pacote e que as articulações e as juntas citam instâncias que a montagem tem. Não é uma montagem persistida do acervo (as peças são receitas de família, que o resolvedor do acervo não referencia),
 * e por isso `descrever:montagem:persistida` não o abre: este leitor é o dele. Devolve o próprio pacote; lança com o que faltou.
 */
export function lerMontagemDoEsqueleto(dado) {
  const falhar = (o) => { throw new ErroDasProporcoes(o, 'um pacote mecanifica.montagem-do-esqueleto@1 com montagem v5, receitas, articulacoes, juntas e conferencia coerentes', 'npm run esqueleto -- --proporcoes=<proporcoes.json> --escrever'); };
  if (!objeto(dado) || dado.formato !== 'mecanifica.montagem-do-esqueleto@1') falhar(`o formato ${mostrar(dado?.formato)}`);
  for (const k of ['montagem', 'receitas', 'articulacoes', 'juntas', 'conferencia']) if (dado[k] === undefined) falhar(`o pacote sem "${k}"`);
  lerMontagemPersistida(dado.montagem);
  const ids = new Set(dado.montagem.instancias.map((i) => i.id));
  for (const i of dado.montagem.instancias) if (!objeto(dado.receitas[i.alvo.ref])) falhar(`a instância '${i.id}' com a receita '${i.alvo.ref}', que o pacote não tem`);
  for (const j of dado.juntas) if (j.sentido !== 1 && j.sentido !== -1) falhar(`a junta '${j.id}' com sentido ${mostrar(j.sentido)}`);
  const citadas = [
    ...dado.articulacoes.flatMap((a) => [a.fixo.caminho[0], a.movel.caminho[0], ...(a.acompanham ?? []).map((c) => c[0])].map((id) => [`a articulação '${a.id}'`, id])),
    ...dado.juntas.flatMap((j) => [j.carcaca, j.saida, ...j.moveis].map((id) => [`a junta '${j.id}'`, id])),
  ];
  for (const [quem, id] of citadas) if (!ids.has(id)) falhar(`${quem} cita a instância '${id}', que a montagem não tem`);
  return dado;
}

/** As linhas que o comando imprime sobre a montagem gerada: a malha, a largura e a folga de cada cadeia, o desvio de cada junta e o espelho. */
export function linhasDaMontagem(montagem) {
  const mm = (n) => `${n.toFixed(3).replace('.', ',')} mm`;
  const linhas = [];
  for (const c of montagem.arquivo.conferencia.cadeias) {
    linhas.push(`cadeia ${c.id}: malha no referencial da cadeia ${c.malhaLocal}, largura em x ${mm(c.larguraEmXMm)}${c.folgaDaLinhaDoMeioMm === null ? '' : `, folga da linha do meio ${mm(c.folgaDaLinhaDoMeioMm)}`}`);
    for (const j of c.juntas) linhas.push(`  desvio de ${j.junta}: ${mm(j.aoLongoDoEixoMm)} ao longo do eixo, ${mm(j.foraDoEixoMm)} fora dele, ${j.anguloDoEixoGraus.toFixed(4).replace('.', ',')} graus de diferença no eixo${j.sentido === -1 ? ' (sentido -1)' : ''}${j.sentidoDoDeslizeEmX ? `; o deslize em x vai ${j.sentidoDoDeslizeEmX.replaceAll('-', ' ')}` : ''}`);
    if (c.espelho) {
      const e = c.espelho;
      linhas.push(`  espelho de ${e.de} (plano ${e.plano}), por rotação própria, com o eixo executado no sentido oposto e o ângulo negado: ${e.reflexoExato ? 'é o reflexo exato da origem' : 'não é o reflexo exato da origem'}; ${e.pecasForaDoReflexoComDeslize.length ? `nem o deslize ao longo da normal leva ao reflexo (com a mesma rotação): ${e.pecasForaDoReflexoComDeslize.join(', ')}` : 'o deslize ao longo da normal leva cada peça ao reflexo dela'}`);
      if (e.pecasForaDoReflexo.length) linhas.push(`  fora do reflexo, em mm de deslize ao longo da normal do plano: ${e.pecasForaDoReflexo.map((p) => `${p.id} ${p.deslizeMm.toFixed(3).replace('.', ',')}`).join(', ')}`);
    }
  }
  return linhas;
}

/** Os avisos de cada pose (a zero primeiro): [{ pose, avisos }]. */
export function avisosDoEsqueleto(arvore) {
  return posesDoEsqueleto(arvore).map((p) => ({ pose: p.nome, avisos: avisosDaPose(arvore, p.angulos, p.deslocamentoDaRaiz) }));
}

const texto = (o) => `${JSON.stringify(o, null, 2)}\n`;

/** Os dois arquivos gerados, como texto, e o caminho de cada um. */
export function gerarEsqueleto(caminho) {
  const doc = lerProporcoes(caminho);
  const medidas = resolverMedidas(doc, caminho);
  const arvore = resolverEsqueleto(doc, medidas, caminho);
  const base = dirname(resolve(caminho));
  const arquivos = [
    { chave: 'andaime', rotulo: 'o andaime', saida: arvore.saidas.andaime, caminho: resolve(base, arvore.saidas.andaime), json: gerarAndaimeDoEsqueleto(arvore) },
    { chave: 'articulacoes', rotulo: 'as articulações', saida: arvore.saidas.articulacoes, caminho: resolve(base, arvore.saidas.articulacoes), json: gerarArticulacoesDoEsqueleto(arvore) },
  ];
  if (arvore.saidas.esqueleto) arquivos.push({ chave: 'esqueleto', rotulo: 'o esqueleto resolvido', saida: arvore.saidas.esqueleto, caminho: resolve(base, arvore.saidas.esqueleto), json: esqueletoResolvido(arvore) });
  const montagem = arvore.encaixes ? montagemDosEncaixes(arvore, caminho) : null;
  if (montagem) arquivos.push({ chave: 'montagem', rotulo: 'a montagem gerada dos encaixes', saida: arvore.saidas.montagem, caminho: resolve(base, arvore.saidas.montagem), json: montagem.arquivo });
  return { arvore, arquivos, base, montagem };
}

/** Divergências entre os arquivos gravados e o que a árvore gera; vazia quando concordam. Sem seção "esqueleto", vazia. */
export function conferirEsqueleto(caminho, doc = lerProporcoes(caminho)) {
  if (!doc.esqueleto) return [];
  const comando = `npm run esqueleto -- --proporcoes=${curto(caminho)} --escrever`;
  const divergencias = [];
  for (const a of gerarEsqueleto(caminho).arquivos) {
    if (!existsSync(a.caminho)) { divergencias.push({ lugar: curto(a.saida), mensagem: new ErroDasProporcoes(`${a.rotulo} ${curto(a.saida)}, que não existe`, `${a.rotulo} gerado do esqueleto`, comando).message }); continue; }
    const d = primeiraDiferenca(JSON.parse(readFileSync(a.caminho, 'utf8')), a.json);
    if (d) divergencias.push({ lugar: `${curto(a.saida)}${d.onde}`, mensagem: new ErroDasProporcoes(`${curto(a.saida)}${d.onde} = ${d.recebido}`, `${d.esperado}, o que o esqueleto dá`, comando).message });
  }
  return divergencias;
}

/** Grava o andaime e as articulações; devolve os caminhos que mudaram. */
export function escreverEsqueleto(caminho, doc = lerProporcoes(caminho)) {
  if (!doc.esqueleto) return [];
  const mudou = [];
  for (const a of gerarEsqueleto(caminho).arquivos) {
    const t = texto(a.json);
    if (!existsSync(a.caminho) || readFileSync(a.caminho, 'utf8').replace(/\r\n/g, '\n') !== t) { writeFileSync(a.caminho, t); mudou.push(curto(a.saida)); }
  }
  return mudou;
}

const VISTAS_DA_POSE = ['frontal', 'direita', 'superior'];

/** Gera as imagens de frente, lado e de cima de cada pose com `olhar-bancada`, uma receita por pose na própria pasta de saída
 * (a ferramenta de vistas não conhece pose). A pasta fica dentro do repositório (o confinamento recusa fora), por padrão em
 * `tools/bancadas/out/`, que o git ignora. Devolve [{ pose, pasta, imagens }]. */
export function gerarVistasDoEsqueleto(caminho, pastaDeSaida = null) {
  const { arvore, arquivos, base } = gerarEsqueleto(caminho);
  const resolvido = arquivos.find((a) => a.chave === 'esqueleto');
  const ctx = contexto(caminho);
  if (!resolvido) throw new ErroDasProporcoes('esqueleto.saidas sem "esqueleto"', 'o caminho do esqueleto resolvido, como { "esqueleto": "esqueleto.json" }', ctx.conserto('esqueleto.saidas'));
  if (!existsSync(resolvido.caminho)) throw new ErroDasProporcoes(`${curto(resolvido.saida)}, que não existe`, 'o esqueleto resolvido gravado', `${ctx.comando} --escrever`);
  const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const pasta = resolve(repo, pastaDeSaida ?? join('tools', 'bancadas', 'out', `esqueleto-${arvore.id}`));
  const dentro = relative(repo, pasta).replace(/\\/g, '/');
  if (dentro.startsWith('..') || isAbsolute(dentro)) throw new ErroDasProporcoes(`--vistas=${curto(pastaDeSaida)}, fora do repositório`, 'uma pasta dentro do repositório (de preferência em tools/bancadas/out/, que o git ignora)', 'npm run esqueleto -- --proporcoes=<proporcoes.json> --vistas=tools/bancadas/out/esqueleto-<id>');
  mkdirSync(pasta, { recursive: true });
  const especificador = (alvo) => { const r = relative(pasta, alvo).replace(/\\/g, '/'); return r.startsWith('.') ? r : `./${r}`; };
  const modulo = resolve(repo, 'src/autoria/esqueleto-de-bolas.js');
  const feitas = [];
  for (const p of posesDoEsqueleto(arvore)) {
    const receita = join(pasta, `receita-${p.nome}.js`);
    writeFileSync(receita, `/* gerado por npm run esqueleto --vistas: a pose '${p.nome}' do esqueleto '${arvore.id}'. */\nimport esqueleto from '${especificador(resolvido.caminho)}' with { type: 'json' };\nimport { receitaDoEsqueleto } from '${especificador(modulo)}';\n\nexport default receitaDoEsqueleto(esqueleto, { pose: '${p.nome}' });\n`);
    const saida = join(dentro, p.nome);
    const r = spawnSync(process.execPath, [join(repo, 'tools/modelar/olhar-bancada.mjs'), join(dentro, `receita-${p.nome}.js`), `--vistas=${VISTAS_DA_POSE.join(',')}`, '--enquadrar', '--sem-contatos', '--sobrescrever', `--saida=${saida}`], { cwd: repo, encoding: 'utf8', timeout: 300000 });
    if (r.status !== 0) throw new ErroDasProporcoes(`as vistas da pose '${p.nome}' falharam (código ${r.status}): ${(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' | ')}`, 'as imagens frontal, direita e superior', `node tools/modelar/olhar-bancada.mjs ${join(dentro, `receita-${p.nome}.js`)} --ajuda`);
    const imagens = existsSync(join(repo, saida)) ? readdirSync(join(repo, saida)).filter((f) => f.endsWith('.png')).sort().map((f) => join(saida, f).replace(/\\/g, '/')) : [];
    feitas.push({ pose: p.nome, pasta: saida.replace(/\\/g, '/'), imagens });
  }
  return feitas;
}

const AJUDA = `uso: npm run esqueleto -- --proporcoes=<proporcoes.json> [--escrever] [--estrito] [--vistas=<pasta>] [--json]
  confere a árvore de juntas da seção "esqueleto" e, sem --escrever, que o andaime, as articulações e o esqueleto resolvido gravados batem com ela; sai com 1 se divergirem.
  --escrever grava o andaime, as articulações, o esqueleto resolvido e a montagem gerada dos encaixes (se declarados) nos caminhos de "esqueleto.saidas".
  Com "esqueleto.encaixes" (a família de cada junta e de cada segmento) gera a montagem v5 das cadeias de juntas, confere que o eixo executado caiu sobre a junta do esqueleto, imprime o desvio por junta, a largura, a folga da linha do meio e, no lado espelhado, as peças que não saem do reflexo com a mesma rotação.
  Em cada pose (a zero e as de "esqueleto.poses") lista os pares de elementos, bola ou bastão, que se interpenetram (os vizinhos na árvore
  ficam fora da conta) e o elemento abaixo do chão declarado ("esqueleto.chao"). O aviso não reprova.
  --estrito  o aviso de qualquer pose faz o comando sair com 1.
  --vistas=<pasta>  gera as imagens frontal, direita e superior de cada pose (pasta dentro do repositório, de preferência em tools/bancadas/out/, que o git ignora); pede o esqueleto resolvido gravado e um navegador para a bancada.
  --json     imprime divergências e avisos como JSON.
  O formato da árvore está no cabeçalho de tools/modelar/esqueleto.mjs.`;

export function comoCLI(argv, saida = (t) => process.stdout.write(`${t}\n`)) {
  const args = lerArgumentos(argv, { opcoes: ['proporcoes', 'vistas'], bandeiras: ['escrever', 'estrito', 'json', 'ajuda'] });
  if (args.bandeira('ajuda')) { saida(AJUDA); return 0; }
  const caminho = args.opcao('proporcoes');
  if (!caminho) throw new ErroDasProporcoes('nenhum arquivo de proporções', '--proporcoes=<proporcoes.json>', 'npm run esqueleto -- --proporcoes=<pasta-da-montagem>/proporcoes.json');
  const doc = lerProporcoes(caminho);
  if (!doc.esqueleto) throw new ErroDasProporcoes(`${curto(caminho)} sem a seção "esqueleto"`, 'a seção "esqueleto" com raiz, juntas e saidas', `acrescente a seção "esqueleto" em ${curto(caminho)}; o formato está no cabeçalho de tools/modelar/esqueleto.mjs`);
  const json = args.bandeira('json');
  let divergencias = [];
  let escrito = null;
  if (args.bandeira('escrever')) escrito = escreverEsqueleto(caminho, doc);
  else divergencias = conferirEsqueleto(caminho, doc);
  const gerado = gerarEsqueleto(caminho);
  const porPose = avisosDoEsqueleto(gerado.arvore);
  const total = porPose.reduce((n, p) => n + p.avisos.length, 0);
  const vistas = args.opcao('vistas') ? gerarVistasDoEsqueleto(caminho, args.opcao('vistas')) : null;
  if (json) saida(JSON.stringify({ divergencias, avisos: porPose, ...(gerado.montagem ? { montagem: gerado.montagem.arquivo.conferencia } : {}), ...(vistas ? { vistas } : {}) }, null, 2));
  else {
    if (escrito) saida(escrito.length ? `escrito: ${escrito.join(', ')}` : 'nada a escrever: o andaime, as articulações e o esqueleto resolvido já concordam');
    else if (!divergencias.length) saida('esqueleto, andaime e articulações concordam');
    else { saida(`${divergencias.length} divergência(s):`); for (const d of divergencias) saida(`- ${d.mensagem}`); }
    saida(`poses: ${porPose.map((p) => `${p.pose} (${p.avisos.length ? `${p.avisos.length} aviso(s)` : 'sem aviso'})`).join(', ')}`);
    for (const p of porPose) for (const a of p.avisos) saida(`aviso: ${textoDoAviso(p.pose, a)}`);
    if (gerado.montagem) for (const linha of linhasDaMontagem(gerado.montagem)) saida(linha);
    if (vistas) for (const v of vistas) saida(`vistas da pose '${v.pose}': ${v.imagens.join(', ') || v.pasta}`);
  }
  return divergencias.length || (args.bandeira('estrito') && total) ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = comoCLI(process.argv.slice(2)); } catch (erro) { process.stderr.write(`${erro.message}\n`); process.exitCode = 2; }
}
