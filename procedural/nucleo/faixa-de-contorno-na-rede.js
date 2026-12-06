/* faixa-de-contorno-na-rede.js — gera anéis concêntricos de relevo (chanfro, ombro vincado, bojo suave e aba interna)
 *   para composição direta em `gaiolaPorRede`, sem domínio de objeto.
 *
 * FICHA faixaDeContornoNaRede
 * serve: gera curvas paralelas, nós de ancoragem, vincos e retalhos de quadriláteros ao longo de um contorno aberto ou
 *   fechado sobre uma superfície curva, prontos para espalhar em `gaiolaPorRede`.
 * quando: relevos estampados ou moldados na própria chapa em volta de aberturas ou linhas de caráter (chanfro para dentro,
 *   ombro saliente com vinco externo, alargamento suave G1 e aba dobrada para dentro), antes do corte de painéis.
 * unidades: contorno, larguraMm, deslocamentoMm, profundidadeMm e passo em mm; saída em mm no formato de `gaiolaPorRede`.
 * campos:
 *   nome?: texto (padrão 'faixa') — prefixo determinístico de curvas, nós e retalhos gerados.
 *   contorno: [[x, y, z], ...] em mm — pontos-chave ao longo da curva base (mínimo 2 abertos ou 3 fechados).
 *   fechada?: booleano (padrão false) — indica se o contorno fecha em laço.
 *   fora: [nx, ny, nz] — sentido de referência da normal externa da superfície.
 *   projetar?: (ponto3d) => [x, y, z] | { ponto, normal } — projeta cada ponto deslocado sobre a superfície-guia.
 *   superficieDosRetalhos?: a superfície-guia dos retalhos gerados, declarada como dado (`superficie-declarada.js`), no lugar da que a faixa
 *     tira de `projetar` (o ponto de `projetar` arredondado a 1e-6 mm): a mesma superfície, com chave de conteúdo, e a rede que a recebe pode
 *     ser guardada entre processos. Ela tem de ser a mesma conta de `projetar` com `arredondar: 6`; a faixa não confere.
 *   lado?: 'fora' | 'dentro' | 1 | -1 (padrão 'fora') — lado da curva no plano tangente para onde os anéis se expandem.
 *   faixas: [{ larguraMm, deslocamentoMm, vinco?, continuidade?, passo? }, ...] — estações do perfil transversal da borda para fora.
 *   deslocamentoBaseMm?: número (padrão 0) — deslocamento normal na própria curva base (multiplicado por `modulacao`).
 *   vincoBase?: número | 'viva' — nitidez de vinco opcional na curva base.
 *   modulacao?: (s) => fator | [[s, fator], ...] — modulação longitudinal do deslocamento normal ao longo de s em [0, 1], em comprimento de arco, avaliada em todo ponto que a faixa gera: com modulação, o contorno é adensado sobre a própria curva centrípeta dele (um ponto a cada `passoDaModulacaoMm`, no máximo), e a lista interpola por trecho com derivada contínua.
 *   passoDaModulacaoMm?: número > 0 (padrão 25) — espaçamento máximo, em mm, entre os pontos em que a modulação é avaliada; só vale com `modulacao`.
 *   abaInterna?: { profundidadeMm, anguloGraus?, vinco? } — aba dobrada para o lado interno a partir da curva base.
 *   anelDeAmortecimentoMm?: número — largura em mm de um anel externo neutro (deslocamento 0, sem vinco) isolando o estêncil da subdivisão.
 *   vao?: { baseFrente, topoFrente, topoTras, baseTras, curvaFrente, curvaTopo, curvaTras, nosDoVao, passoTransicaoMm?, divisoesRadiais?, larguraMinimaDoQuadFracao?, passoDoAnelMorfadoMm?, divisoesMinimasDaFaixaInterna?, topoTemVinco? } — costura automática da faixa num vão retangular de 4 lados sem travamento em divisoes=1. divisoesRadiais é teto: o número cai (em pares) até o passo do lado radial mais curto chegar a larguraMinimaDoQuadFracao (0,5 por padrão; 0 desliga) do passoTransicaoMm, com o aviso divisoesRadiaisReduzidas; passoDoAnelMorfadoMm (padrão: metade do passoTransicaoMm) é o passo do anel intermediário morfado, que sem ele cairia no passo da rede e ondularia a superfície; abaixo disso com 2 divisões vem quadEstreitoNoVao, e razão acima de 2,5 entre lado longo e curto vem vaoEstreito. divisoesMinimasDaFaixaInterna (1 por padrão) é o mínimo de divisões da faixa entre o anel morfado e a borda do vão: com 2 a superfície perde o vale de décimos de grau que a luz rasante mostra como listra ao longo da borda, ao preço de uma linha de vértices a mais na faixa, que numa chapa de espessura grande pode passar do raio de curvatura local e ser recusada pela subdivisão.
 *   ancoras?: [indice, ...] — índices de `contorno` onde se criam nós e ligações radiais (padrão: pontas na aberta; 4 quadrantes na fechada).
 * devolve: { nos, curvas, retalhos, cantos, curvaBase, curvaExterna, curvaAba, nosExternos, estatisticas, avisos }.
 * exemplo:
 *   faixaDeContornoNaRede({ nome: 'borda', contorno: [[0, 0, 0], [50, 0, 50], [100, 0, 0]], fora: [0, 1, 0], lado: 'dentro', faixas: [{ larguraMm: 18, deslocamentoMm: 14 }, { larguraMm: 22, deslocamentoMm: 0, vinco: 0.7 }], deslocamentoBaseMm: 10, abaInterna: { profundidadeMm: 14 } })
 * peça: procedural/nucleo/fixtures/faixa-de-contorno-prova.js (chapa curva neutra com chanfro, ombro vincado, bojo G1 e corte multipainel).
 * FIM DA FICHA
 */

import { curvaCentripeta } from './gaiola-interpolada.js';
import { avaliadorDaSuperficie } from './superficie-declarada.js';

const PASSO_DA_MODULACAO_MM = 25;

export const FICHA = Object.freeze({
  nome: 'faixaDeContornoNaRede',
  serve: 'gera anéis concêntricos de quadriláteros com perfil transversal livre, vincos, modulação longitudinal, aba interna e costura opcional de vão para composição em gaiolaPorRede',
  quando: 'relevos estampados ou moldados na própria chapa em volta de aberturas ou curvas de caráter antes do corte de painéis',
  unidades: 'mm (entrada e saída compatíveis com gaiolaPorRede)',
  campos: ['nome', 'contorno', 'fechada', 'fora', 'projetar', 'superficieDosRetalhos', 'lado', 'faixas', 'deslocamentoBaseMm', 'vincoBase', 'modulacao', 'passoDaModulacaoMm', 'abaInterna', 'anelDeAmortecimentoMm', 'vao', 'ancoras'],
  devolve: '{ nos, curvas, retalhos, cantos, curvaBase, curvaExterna, curvaAba, nosExternos, estatisticas, avisos }',
});

export class ErroFaixaDeContorno extends RangeError {
  constructor(mensagem, detalhes = {}) {
    super(`faixaDeContornoNaRede: ${mensagem}`);
    this.name = 'ErroFaixaDeContorno';
    Object.assign(this, detalhes);
  }
}

const EPS = 1e-9;
/* vão: fração do passoTransicaoMm abaixo da qual o quad do pé não desce, e razão entre lado longo e curto acima da qual o vão avisa */
const FRACAO_MINIMA_DO_QUAD_NO_VAO = 0.5;
const RAZAO_MAXIMA_DO_LADO_DO_VAO = 2.5;
/* vão: o anel morfado sem `passo` caía no passo da rede (centenas de mm) e a superfície se afastava dele entre os pontos (a curva vira 30 a 40 graus numa só divisão),
 * criando rugas em leque na luz rasante; medido em 1,9 graus (p90) e 4,8 graus (máximo) de diedro na região do pé, 1,1 e 2,6 com meio passo de transição */
const FRACAO_DO_PASSO_DE_TRANSICAO_NO_ANEL_MORFADO = 0.5;
/** Divisões mínimas, entre o anel morfado e a borda do vão, da faixa que costura a faixa de contorno à grade vizinha. O padrão (1) é o do anel sem divisão a mais; a receita com `alinharSuperficie` e chapa fina declara 2 para fechar o vale ao longo da borda (ver o comentário do cálculo em `faixaDeContornoNaRede`). */
const DIVISOES_MINIMAS_DA_FAIXA_INTERNA = 1;
const finito = (x) => typeof x === 'number' && Number.isFinite(x);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = norm(a); return l > EPS ? esc(a, 1 / l) : null; };
const arred = (x) => Math.round(x * 1e6) / 1e6;
const arredP = (p) => [arred(p[0]), arred(p[1]), arred(p[2])];

function avaliarModulacao(modulacao, s) {
  if (modulacao === undefined || modulacao === null) return 1;
  if (typeof modulacao === 'function') {
    const v = modulacao(s);
    if (!finito(v)) throw new ErroFaixaDeContorno(`modulacao(${s}) devolveu valor não finito`, { motivo: 'modulacao-invalida', s });
    return v;
  }
  if (!Array.isArray(modulacao) || modulacao.length === 0) {
    throw new ErroFaixaDeContorno('modulacao deve ser função ou lista não vazia de pares [s, fator]', { motivo: 'modulacao-invalida' });
  }
  if (s <= modulacao[0][0]) return modulacao[0][1];
  const ult = modulacao[modulacao.length - 1];
  if (s >= ult[0]) return ult[1];
  for (let i = 0; i < modulacao.length - 1; i += 1) {
    const [s0, f0] = modulacao[i];
    const [s1, f1] = modulacao[i + 1];
    if (s >= s0 && s <= s1) {
      const t = s1 === s0 ? 0 : (s - s0) / (s1 - s0);
      const smooth = t * t * (3 - 2 * t);
      return f0 + (f1 - f0) * smooth;
    }
  }
  return ult[1];
}

/** Adensa o contorno sobre a curva centrípeta que a gaiola vai traçar por ele, para a modulação ser avaliada contínua e não só nos pontos-chave. */
function adensarContorno(contorno, fechada, passoMm) {
  const n = contorno.length;
  let ponto;
  try {
    if (fechada) {
      const curva = curvaCentripeta([contorno[n - 1], ...contorno, contorno[0], contorno[1]]);
      ponto = (k, u) => curva.ponto(k + 1, u);
    } else {
      const curva = curvaCentripeta(contorno);
      ponto = (k, u) => curva.ponto(k, u);
    }
  } catch {
    return null;
  }
  const pontos = [];
  const origem = [];
  const trechos = fechada ? n : n - 1;
  for (let k = 0; k < trechos; k += 1) {
    const comp = norm(sub(contorno[(k + 1) % n], contorno[k]));
    const nSub = Math.max(1, Math.ceil(comp / passoMm));
    origem.push(pontos.length);
    pontos.push(contorno[k]);
    for (let q = 1; q < nSub; q += 1) pontos.push(ponto(k, q / nSub).map(arred));
  }
  origem.push(pontos.length);
  if (!fechada) pontos.push(contorno[n - 1]);
  return { pontos, origem };
}

function normalLocal(ponto, foraUnit, projetar) {
  if (!projetar) return { ponto, normal: foraUnit };
  const res = projetar(ponto);
  if (Array.isArray(res) && res.length === 3) {
    return { ponto: res, normal: foraUnit };
  }
  if (res && Array.isArray(res.ponto) && Array.isArray(res.normal)) {
    const n = unit(res.normal) ?? foraUnit;
    return { ponto: res.ponto, normal: dot(n, foraUnit) < 0 ? esc(n, -1) : n };
  }
  throw new ErroFaixaDeContorno('projetar deve devolver [x, y, z] ou { ponto, normal }', { motivo: 'projetar-invalido' });
}

function tangenteNoIndice(pts, k, fechada) {
  const n = pts.length;
  let dir;
  if (fechada) {
    dir = sub(pts[(k + 1) % n], pts[(k - 1 + n) % n]);
  } else if (k === 0 && n >= 3) {
    /* derivada unilateral de 2ª ordem: -3*p0 + 4*p1 - p2 (tangente exata em arcos sem inclinar a borda) */
    dir = sub(sub(esc(pts[1], 4), esc(pts[0], 3)), pts[2]);
  } else if (k === n - 1 && n >= 3) {
    dir = sub(sub(esc(pts[n - 1], 3), esc(pts[n - 2], 4)), esc(pts[n - 3], -1));
  } else {
    const prev = k > 0 ? pts[k - 1] : pts[k];
    const next = k < n - 1 ? pts[k + 1] : pts[k];
    dir = sub(next, prev);
  }
  const t = unit(dir);
  if (!t) throw new ErroFaixaDeContorno(`contorno tem pontos coincidentes perto do índice ${k}`, { motivo: 'ponto-repetido', indice: k });
  return t;
}

/** Raio de curvatura local no plano tangente, com sinal (> 0 quando o centro de curvatura está no lado `direcaoOffset`). */
function raioConcavoNoIndice(pts, k, fechada, direcaoOffset) {
  const n = pts.length;
  if (!fechada && (k === 0 || k === n - 1)) return Infinity;
  const pPrev = pts[(k - 1 + n) % n];
  const pCur = pts[k];
  const pNext = pts[(k + 1) % n];
  const a = sub(pCur, pPrev);
  const b = sub(pNext, pCur);
  const c = sub(pNext, pPrev);
  const la = norm(a);
  const lb = norm(b);
  const lc = norm(c);
  if (la < EPS || lb < EPS || lc < EPS) return Infinity;
  const area2 = norm(cruz(a, b));
  if (area2 < EPS) return Infinity;
  const raio = (la * lb * lc) / (2 * area2);
  /* vetor apontando para o lado côncavo (centro de curvatura): b/|b| - a/|a| */
  const curvDir = sub(esc(b, 1 / lb), esc(a, 1 / la));
  const sentidoConcavo = dot(curvDir, direcaoOffset);
  return sentidoConcavo > EPS ? raio : Infinity;
}

function normalizarAncoras(n, fechada, ancoras) {
  if (Array.isArray(ancoras) && ancoras.length > 0) {
    const limpas = [...new Set(ancoras.map((i) => Math.trunc(i)))].sort((a, b) => a - b);
    for (const i of limpas) {
      if (i < 0 || i >= n) throw new ErroFaixaDeContorno(`âncora ${i} fora do intervalo [0, ${n - 1}]`, { motivo: 'ancora-invalida', indice: i });
    }
    if (!fechada) {
      if (limpas[0] !== 0) limpas.unshift(0);
      if (limpas[limpas.length - 1] !== n - 1) limpas.push(n - 1);
    } else if (limpas.length < 2) {
      throw new ErroFaixaDeContorno('contorno fechado exige pelo menos 2 âncoras', { motivo: 'ancora-invalida' });
    }
    return limpas;
  }
  if (!fechada) return [0, n - 1];
  const passo = Math.max(1, Math.floor(n / 4));
  const res = [];
  for (let i = 0; i < 4 && i * passo < n; i += 1) res.push(i * passo);
  return res.length >= 2 ? res : [0, Math.floor(n / 2)];
}

export function faixaDeContornoNaRede({
  nome = 'faixa',
  contorno,
  fechada = false,
  fora,
  projetar = null,
  superficieDosRetalhos = null,
  lado = 'fora',
  faixas,
  deslocamentoBaseMm = 0,
  vincoBase = undefined,
  modulacao = null,
  passoDaModulacaoMm = PASSO_DA_MODULACAO_MM,
  abaInterna = null,
  anelDeAmortecimentoMm = undefined,
  vao = null,
  ancoras = null,
} = {}) {
  if (!Array.isArray(contorno) || contorno.length < (fechada ? 3 : 2)) {
    throw new ErroFaixaDeContorno(`contorno precisa de pelo menos ${fechada ? 3 : 2} pontos`, { motivo: 'contorno-curto' });
  }
  const foraUnit = Array.isArray(fora) && fora.length === 3 ? unit(fora) : null;
  if (!foraUnit) throw new ErroFaixaDeContorno('fora deve ser vetor 3D não nulo', { motivo: 'fora-invalido' });
  if (!Array.isArray(faixas) || faixas.length === 0) {
    throw new ErroFaixaDeContorno('faixas deve ser lista não vazia de { larguraMm, deslocamentoMm }', { motivo: 'faixas-vazias' });
  }
  if (!finito(deslocamentoBaseMm)) {
    throw new ErroFaixaDeContorno('deslocamentoBaseMm deve ser número finito', { motivo: 'deslocamento-invalido' });
  }
  const sinalLado = lado === 'dentro' || lado === -1 ? -1 : 1;

  const ultimaFaixa = faixas[faixas.length - 1];
  const amortPadrao = vao && (ultimaFaixa?.vinco !== undefined || ultimaFaixa?.deslocamentoMm !== 0) ? 20 : 0;
  const amortMm = anelDeAmortecimentoMm === undefined ? amortPadrao : anelDeAmortecimentoMm;
  if (!finito(amortMm) || amortMm < 0) {
    throw new ErroFaixaDeContorno('anelDeAmortecimentoMm deve ser número >= 0', { motivo: 'amortecimento-invalido' });
  }
  const faixasEfetivas = amortMm > 0
    ? [...faixas, { larguraMm: amortMm, deslocamentoMm: 0 }]
    : faixas;

  let larguraTotalMm = 0;
  for (let i = 0; i < faixasEfetivas.length; i += 1) {
    const f = faixasEfetivas[i];
    if (!f || !finito(f.larguraMm) || f.larguraMm <= 0) {
      throw new ErroFaixaDeContorno(`faixas[${i}].larguraMm deve ser > 0`, { motivo: 'largura-invalida', indice: i });
    }
    if (!finito(f.deslocamentoMm)) {
      throw new ErroFaixaDeContorno(`faixas[${i}].deslocamentoMm deve ser número finito`, { motivo: 'deslocamento-invalido', indice: i });
    }
    larguraTotalMm += f.larguraMm;
  }

  if (abaInterna !== null && abaInterna !== undefined) {
    if (!finito(abaInterna.profundidadeMm) || abaInterna.profundidadeMm <= 0) {
      throw new ErroFaixaDeContorno('abaInterna.profundidadeMm deve ser > 0', { motivo: 'aba-invalida' });
    }
  }

  if (!(finito(passoDaModulacaoMm) && passoDaModulacaoMm > 0)) {
    throw new ErroFaixaDeContorno('passoDaModulacaoMm deve ser número > 0', { motivo: 'modulacao-passo-invalido' });
  }
  const nOriginal = contorno.length;
  const ancorasOriginais = normalizarAncoras(nOriginal, fechada, ancoras);
  let indiceOriginal = (k) => k;
  let indiceDenso = (k) => k;
  if (modulacao !== null && modulacao !== undefined) {
    const denso = adensarContorno(contorno, fechada, passoDaModulacaoMm);
    if (denso) {
      contorno = denso.pontos;
      const origem = denso.origem;
      indiceDenso = (k) => origem[k];
      indiceOriginal = (k) => {
        let i = 0;
        while (i + 1 < nOriginal && origem[i + 1] <= k) i += 1;
        return i;
      };
    }
  }
  const n = contorno.length;
  const avisos = [];

  /* comprimentos acumulados para s em [0, 1] */
  const acum = [0];
  const nTrechos = fechada ? n : n - 1;
  for (let k = 0; k < nTrechos; k += 1) {
    acum.push(acum[k] + norm(sub(contorno[(k + 1) % n], contorno[k])));
  }
  const compTotal = acum[nTrechos];
  if (!(compTotal > EPS)) throw new ErroFaixaDeContorno('contorno tem comprimento nulo', { motivo: 'contorno-nulo' });

  /* quadro local (ponto, normal, direcaoOffset) e conferência de auto-interseção por raio mínimo */
  const quadros = [];
  let raioMinimoConcavoMm = Infinity;
  let indiceRaioMin = -1;

  for (let k = 0; k < n; k += 1) {
    const base = normalLocal(contorno[k], foraUnit, projetar);
    const tang = tangenteNoIndice(contorno, k, fechada);
    const uBruto = cruz(base.normal, tang);
    const dirOff = unit(esc(uBruto, sinalLado));
    if (!dirOff) {
      throw new ErroFaixaDeContorno(`tangente paralela à normal no ponto ${indiceOriginal(k)}`, { motivo: 'tangente-paralela', indice: indiceOriginal(k) });
    }
    const s = acum[k] / compTotal;
    const fator = avaliarModulacao(modulacao, s);
    const rConc = raioConcavoNoIndice(contorno, k, fechada, dirOff);
    if (rConc < raioMinimoConcavoMm) {
      raioMinimoConcavoMm = rConc;
      indiceRaioMin = k;
    }
    quadros.push({ ...base, dirOff, s, fator });
  }

  if (larguraTotalMm >= raioMinimoConcavoMm) {
    throw new ErroFaixaDeContorno(
      `largura total (${larguraTotalMm.toFixed(1)} mm) atinge ou excede o raio côncavo mínimo (${raioMinimoConcavoMm.toFixed(1)} mm) no índice ${indiceOriginal(indiceRaioMin)}; reduzir larguraMm ou suavizar o contorno`,
      {
        motivo: 'auto-intersecao-por-raio',
        indice: indiceOriginal(indiceRaioMin),
        ponto: arredP(contorno[indiceRaioMin]),
        raioMinimoMm: arred(raioMinimoConcavoMm),
        larguraTotalMm: arred(larguraTotalMm),
      },
    );
  }

  /* gerar anéis 0..K (0 = curva base, 1..K = anéis das faixas) */
  const aneis = [];
  let deslocamentoMaximoMm = 0;

  /* anel 0 (base) */
  const anel0 = quadros.map((q) => {
    const d = deslocamentoBaseMm * q.fator;
    deslocamentoMaximoMm = Math.max(deslocamentoMaximoMm, Math.abs(d));
    return arredP(soma(q.ponto, esc(q.normal, d)));
  });
  aneis.push({
    nome: `${nome}_anel0`,
    pontos: anel0,
    vinco: vincoBase,
    continuidade: undefined,
    passo: undefined,
  });

  /* anéis 1..K */
  let larguraAcum = 0;
  for (let i = 0; i < faixasEfetivas.length; i += 1) {
    const f = faixasEfetivas[i];
    larguraAcum += f.larguraMm;
    const ptsAnel = quadros.map((q) => {
      const pBruto = soma(q.ponto, esc(q.dirOff, larguraAcum));
      const proj = normalLocal(pBruto, q.normal, projetar);
      const d = f.deslocamentoMm * q.fator;
      deslocamentoMaximoMm = Math.max(deslocamentoMaximoMm, Math.abs(d));
      return arredP(soma(proj.ponto, esc(proj.normal, d)));
    });
    aneis.push({
      nome: `${nome}_anel${i + 1}`,
      pontos: ptsAnel,
      vinco: f.vinco,
      continuidade: f.continuidade,
      passo: f.passo,
    });
  }

  /* aba interna opcional (anel -1 antes do anel 0) */
  let anelAba = null;
  if (abaInterna) {
    const ang = ((abaInterna.anguloGraus ?? 90) * Math.PI) / 180;
    const prof = abaInterna.profundidadeMm;
    const compNormal = -prof * Math.sin(ang);
    const compTang = -prof * Math.cos(ang);
    const ptsAba = quadros.map((q, k) => {
      const p0 = anel0[k];
      return arredP(soma(p0, soma(esc(q.normal, compNormal), esc(q.dirOff, compTang))));
    });
    anelAba = {
      nome: `${nome}_aba`,
      pontos: ptsAba,
      vinco: abaInterna.vinco,
      continuidade: undefined,
      passo: undefined,
    };
  }

  /* montar nós, curvas e retalhos de quadriláteros para gaiolaPorRede */
  const listaAncoras = ancorasOriginais.map(indiceDenso);
  const todosAneis = anelAba ? [anelAba, ...aneis] : aneis;
  const nos = {};
  const curvas = [];
  const retalhos = [];

  const nomeNo = (aIdx, ancPos) => `${nome}_a${aIdx}_n${ancPos}`;

  for (let aIdx = 0; aIdx < todosAneis.length; aIdx += 1) {
    const anel = todosAneis[aIdx];
    const ptsCurva = anel.pontos.map((p) => p);
    for (let j = 0; j < listaAncoras.length; j += 1) {
      const k = listaAncoras[j];
      const idNo = nomeNo(aIdx, j);
      nos[idNo] = anel.pontos[k];
      ptsCurva[k] = idNo;
    }
    const curva = { nome: anel.nome, pontos: ptsCurva };
    if (fechada) curva.fechada = true;
    if (anel.vinco !== undefined) curva.vinco = anel.vinco;
    if (anel.continuidade !== undefined) curva.continuidade = anel.continuidade;
    if (anel.passo !== undefined) curva.passo = anel.passo;
    curvas.push(curva);
  }

  /* ligações radiais entre anéis consecutivos em cada âncora + retalhos de 4 lados */
  /* a declarada vai à rede como dado (validada aqui, para a recusa dizer de onde veio); sem ela, a função tirada de `projetar` */
  if (superficieDosRetalhos != null) {
    const declarada = avaliadorDaSuperficie(superficieDosRetalhos, `faixaDeContornoNaRede ${JSON.stringify(nome)}: superficieDosRetalhos`);
    /* a declarada tem de ser a conta de `projetar` (arredondada): conferida nos pontos do contorno e no meio de cada trecho, bit a bit */
    if (projetar) {
      const amostras = [...contorno];
      for (let k = 0; k + 1 < contorno.length; k += 1) amostras.push(contorno[k].map((c, e) => (c + contorno[k + 1][e]) / 2));
      for (const p of amostras) {
        const a = declarada(p); const b = arredP(normalLocal(p, foraUnit, projetar).ponto);
        if (a.some((c, e) => !Object.is(c, b[e]))) {
          throw new ErroFaixaDeContorno(`superficieDosRetalhos diverge de projetar no ponto [${p.join(', ')}]: a declarada dá [${a.join(', ')}] e projetar dá [${b.join(', ')}]; declare a mesma superfície de projetar, com arredondar: 6`, { motivo: 'superficie-diverge-de-projetar' });
        }
      }
    }
  }
  const superficieRetalho = superficieDosRetalhos ?? (projetar
    ? (p) => arredP(normalLocal(p, foraUnit, projetar).ponto)
    : undefined);
  const anelAmortNeutro = amortMm > 0 && ultimaFaixa.deslocamentoMm === 0;
  if (amortMm > 0 && ultimaFaixa.larguraMm > 0 && amortMm < 0.5 * ultimaFaixa.larguraMm) {
    avisos.push({
      ref: 'amortecimentoEstreito',
      anelDeAmortecimentoMm: arred(amortMm),
      larguraUltimaFaixaMm: arred(ultimaFaixa.larguraMm),
      texto: `anelDeAmortecimentoMm (${amortMm} mm) é menor que metade da última faixa (${ultimaFaixa.larguraMm} mm): uma tira muito estreita cria salto brusco de tamanho de quad na transição; aproxime anelDeAmortecimentoMm da largura da última faixa`,
    });
  }
  const nTrechosAnc = fechada ? listaAncoras.length : listaAncoras.length - 1;
  for (let aIdx = 0; aIdx < todosAneis.length - 1; aIdx += 1) {
    const anelA = todosAneis[aIdx];
    const anelB = todosAneis[aIdx + 1];
    const ehAnelDeAmortecimento = anelAmortNeutro && aIdx === todosAneis.length - 2;
    for (let j = 0; j < listaAncoras.length; j += 1) {
      curvas.push({
        nome: `${nome}_lig_${aIdx}_${j}`,
        pontos: [nomeNo(aIdx, j), nomeNo(aIdx + 1, j)],
      });
    }
    for (let t = 0; t < nTrechosAnc; t += 1) {
      const j0 = t;
      const j1 = (t + 1) % listaAncoras.length;
      const lig0 = `${nome}_lig_${aIdx}_${j0}`;
      const lig1 = `${nome}_lig_${aIdx}_${j1}`;
      const bordaA = (!fechada && listaAncoras.length === 2)
        ? anelA.nome
        : { curva: anelA.nome, de: nomeNo(aIdx, j0), ate: nomeNo(aIdx, j1) };
      const bordaB = (!fechada && listaAncoras.length === 2)
        ? anelB.nome
        : { curva: anelB.nome, de: nomeNo(aIdx + 1, j0), ate: nomeNo(aIdx + 1, j1) };
      retalhos.push({
        nome: `${nome}_ret_${aIdx}_${t}`,
        borda: [bordaA, lig1, bordaB, lig0],
        ...(ehAnelDeAmortecimento && superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
    }
  }

  const ultimoIdx = todosAneis.length - 1;
  const nosExternos = listaAncoras.map((_, j) => nomeNo(ultimoIdx, j));
  const curvaExterna = `${nome}_anel${faixasEfetivas.length}`;
  const idxBase = anelAba ? 1 : 0;
  const cantos = fechada ? [] : [nomeNo(idxBase, 0), nomeNo(idxBase, listaAncoras.length - 1)];

  /* costura automática opcional num vão retangular de 4 lados */
  if (vao) {
    if (fechada) throw new ErroFaixaDeContorno('vao não suporta contorno fechado', { motivo: 'vao-fechado' });
    if (vao.topoTemVinco === true) {
      throw new ErroFaixaDeContorno(
        'topo do vão não pode ser diretamente uma curva com vinco (gera polo valência 5 sobre o vinco); interponha uma faixa de apoio uniforme abaixo do vinco',
        { motivo: 'vao-em-vinco' },
      );
    }
    if (nosExternos.length !== 4) {
      throw new ErroFaixaDeContorno('vao exige exatamente 4 âncoras no contorno (ex.: [0, 3, 9, 12])', { motivo: 'vao-ancoras' });
    }
    const {
      baseFrente, topoFrente, topoTras, baseTras,
      curvaFrente, curvaTopo, curvaTras, nosDoVao,
      passoTransicaoMm = 85,
      divisoesRadiais = null,
      larguraMinimaDoQuadFracao = FRACAO_MINIMA_DO_QUAD_NO_VAO,
      passoDoAnelMorfadoMm = passoTransicaoMm * FRACAO_DO_PASSO_DE_TRANSICAO_NO_ANEL_MORFADO,
      divisoesMinimasDaFaixaInterna = DIVISOES_MINIMAS_DA_FAIXA_INTERNA,
    } = vao;
    if (!(Number.isInteger(divisoesMinimasDaFaixaInterna) && divisoesMinimasDaFaixaInterna >= 1)) {
      throw new ErroFaixaDeContorno(`vao.divisoesMinimasDaFaixaInterna deve ser inteiro >= 1 (recebeu ${divisoesMinimasDaFaixaInterna})`, { motivo: 'vao-divisoes-internas-invalidas', recebido: divisoesMinimasDaFaixaInterna });
    }
    if (!(finito(passoDoAnelMorfadoMm) && passoDoAnelMorfadoMm > 0)) {
      throw new ErroFaixaDeContorno(`vao.passoDoAnelMorfadoMm deve ser número > 0 (recebeu ${passoDoAnelMorfadoMm})`, { motivo: 'vao-passo-morfado-invalido', recebido: passoDoAnelMorfadoMm });
    }
    if (!(larguraMinimaDoQuadFracao >= 0 && larguraMinimaDoQuadFracao <= 1)) {
      throw new ErroFaixaDeContorno(
        `vao.larguraMinimaDoQuadFracao deve estar entre 0 e 1 (recebeu ${larguraMinimaDoQuadFracao})`,
        { motivo: 'vao-fracao-invalida', recebido: larguraMinimaDoQuadFracao },
      );
    }
    if (!nosDoVao || !nosDoVao[baseFrente] || !nosDoVao[topoFrente] || !nosDoVao[topoTras] || !nosDoVao[baseTras]) {
      throw new ErroFaixaDeContorno('vao.nosDoVao precisa fornecer coordenadas dos 4 cantos (baseFrente, topoFrente, topoTras, baseTras)', { motivo: 'vao-nos-ausentes' });
    }
    const [n0, n1, n2, n3] = nosExternos;
    const coord = (id) => nos[id] ?? nosDoVao[id];

    /* calibra n1 e n2 em curvaExterna pela proporção altura:largura do vão */
    const curvaExtObj = curvas.find((c) => c.nome === curvaExterna);
    if (curvaExtObj && Array.isArray(curvaExtObj.pontos) && curvaExtObj.pontos.length >= 4) {
      const ptsOrig = curvaExtObj.pontos.map((p) => (typeof p === 'string' ? coord(p) : p));
      const acumExt = [0];
      for (let i = 0; i < ptsOrig.length - 1; i += 1) {
        acumExt.push(acumExt[i] + norm(sub(ptsOrig[i + 1], ptsOrig[i])));
      }
      const compExt = acumExt[acumExt.length - 1];
      const lenLadoF = norm(sub(coord(topoFrente), coord(baseFrente)));
      const lenTopo = norm(sub(coord(topoTras), coord(topoFrente)));
      const lenLadoT = norm(sub(coord(topoTras), coord(baseTras)));
      const somaVao = lenLadoF + lenTopo + lenLadoT;
      if (compExt > EPS && somaVao > EPS) {
        const s1 = Math.max(0.25, Math.min(0.38, lenLadoF / somaVao));
        const s2 = Math.max(0.62, Math.min(0.75, (lenLadoF + lenTopo) / somaVao));
        const amostrarEmS = (s) => {
          const alvo = s * compExt;
          let idx = 0;
          while (idx < acumExt.length - 2 && acumExt[idx + 1] < alvo) idx += 1;
          const seg = acumExt[idx + 1] - acumExt[idx];
          const u = seg > EPS ? (alvo - acumExt[idx]) / seg : 0;
          const a = ptsOrig[idx];
          const b = ptsOrig[idx + 1];
          const pLin = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
          return arredP(normalLocal(pLin, foraUnit, projetar).ponto);
        };
        nos[n1] = amostrarEmS(s1);
        nos[n2] = amostrarEmS(s2);
        const novosPontos = [n0];
        const nSubSeg = 4;
        for (let k = 1; k < nSubSeg; k += 1) novosPontos.push(amostrarEmS((s1 * k) / nSubSeg));
        novosPontos.push(n1);
        for (let k = 1; k < nSubSeg; k += 1) novosPontos.push(amostrarEmS(s1 + ((s2 - s1) * k) / nSubSeg));
        novosPontos.push(n2);
        for (let k = 1; k < nSubSeg; k += 1) novosPontos.push(amostrarEmS(s2 + ((1 - s2) * k) / nSubSeg));
        novosPontos.push(n3);
        curvaExtObj.pontos = novosPontos;
      }
    }

    const lenLigF = norm(sub(coord(topoFrente), coord(n1)));
    const lenLigT = norm(sub(coord(topoTras), coord(n2)));
    const lenSolF = norm(sub(coord(n0), coord(baseFrente)));
    const lenSolT = norm(sub(coord(baseTras), coord(n3)));
    const nRadPedido = divisoesRadiais ?? Math.max(2, Math.ceil(Math.max(lenLigF, lenLigT) / passoTransicaoMm));
    /* o lado radial mais curto (pé) recebe o mesmo número de divisões que o mais longo (lados opostos do retalho): o número cai
     * até o passo do lado curto chegar à fração declarada do passo da transição (piso de 2 divisões) */
    const menorLadoRadial = Math.min(lenLigF, lenLigT, lenSolF, lenSolT);
    /* a rede só fecha com número par de divisões entre lados opostos: um número ímpar sobe para o par seguinte, e o limite conta o par */
    const nMaxPeloLadoCurto = 2 * Math.floor(menorLadoRadial / Math.max(1e-6, larguraMinimaDoQuadFracao * passoTransicaoMm) / 2);
    const nRad = larguraMinimaDoQuadFracao > 0 ? Math.max(2, Math.min(nRadPedido, nMaxPeloLadoCurto)) : nRadPedido;
    if (nRad < nRadPedido) {
      avisos.push({
        ref: 'divisoesRadiaisReduzidas',
        pedidas: nRadPedido,
        usadas: nRad,
        texto: `divisoesRadiais ${nRadPedido} reduzidas para ${nRad}: o lado radial mais curto do vão (${menorLadoRadial.toFixed(1)} mm) daria quad mais estreito que ${(larguraMinimaDoQuadFracao * 100).toFixed(0)}% do passoTransicaoMm (${passoTransicaoMm} mm)`,
      });
    }
    /* o anel morfado divide a distância entre o contorno e a borda do vão em duas faixas: a externa, junto do contorno, com a metade das divisões (arredondada
     * para cima), e a interna, junto da borda do vão, com a outra metade e no mínimo divisoesMinimasDaFaixaInterna. Com uma só célula entre o anel e a borda
     * do vão a superfície abre um vale de décimos de grau ao longo da borda, onde a grade vizinha tem célula bem mais larga (a luz rasante o mostra como
     * listra); com duas, o ripple medido no erro de normal cai de 0,43 para 0,29 graus pico a pico na média (estudo-arcos). O anel fica no meio do caminho
     * em qualquer divisão: levá-lo para perto do contorno aproxima o relevo da espessura da chapa e a faz inverter faces */
    const usarAnelMorfado = menorLadoRadial >= 35 && (divisoesRadiais === null || divisoesRadiais >= 3);
    const nRadIntBase = Math.max(1, Math.floor(nRad / 2));
    const nRadInt = Math.max(divisoesMinimasDaFaixaInterna, nRadIntBase);
    const nRadExt = Math.max(1, nRad - nRadIntBase);
    const celulasNoLado = usarAnelMorfado ? nRadInt + nRadExt : nRad + (nRad % 2);
    const passoMinimoDoLado = menorLadoRadial / celulasNoLado;
    if (larguraMinimaDoQuadFracao > 0 && passoMinimoDoLado < larguraMinimaDoQuadFracao * passoTransicaoMm - 1e-6) {
      avisos.push({
        ref: 'quadEstreitoNoVao',
        larguraMinimaMm: arred(passoMinimoDoLado),
        limiteMm: arred(larguraMinimaDoQuadFracao * passoTransicaoMm),
        texto: `mesmo com ${nRad} divisões radiais o quad do pé do vão tem ${passoMinimoDoLado.toFixed(1)} mm, abaixo de ${(larguraMinimaDoQuadFracao * 100).toFixed(0)}% do passoTransicaoMm (${passoTransicaoMm} mm): afaste o vão do arco`,
      });
    }

    for (const [ladoNome, compBase, compTopo] of [['frente', lenSolF, lenLigF], ['tras', lenSolT, lenLigT]]) {
      const menor = Math.min(compBase, compTopo);
      const razao = Math.max(compBase, compTopo) / Math.max(1e-6, menor);
      if (menor < 15 || razao > RAZAO_MAXIMA_DO_LADO_DO_VAO) {
        avisos.push({
          ref: 'vaoEstreito',
          lado: ladoNome,
          comprimentoBaseMm: arred(compBase),
          comprimentoTopoMm: arred(compTopo),
          razaoAfunilamento: Math.round(razao * 10) / 10,
          texto: `o lado '${ladoNome}' do vão ficou espremido (base ${compBase.toFixed(1)} mm, topo ${compTopo.toFixed(1)} mm, razão ${razao.toFixed(1)}x): quads muito estreitos causam salto de normal na fronteira do vão; afaste a estação lateral do vão ou reduza a largura total das faixas`,
        });
      }
    }

    const amostrarNaSuperficie = (idA, idB, nInt) => {
      const a = coord(idA);
      const b = coord(idB);
      const pts = [idA];
      for (let k = 1; k <= nInt; k += 1) {
        const t = k / (nInt + 1);
        const pLin = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        pts.push(arredP(normalLocal(pLin, foraUnit, projetar).ponto));
      }
      pts.push(idB);
      return pts;
    };

    /* passo calibrado em solF/solT/ligF/ligT para o sistema inteiro escolher divisoes = nRad nos lados radiais */
    const folgaMinMm = Math.min(lenLigF, lenLigT, lenSolF, lenSolT);
    if (!usarAnelMorfado) {
      avisos.push({
        ref: 'vaoSemFolgaParaAnelMorfado',
        folgaMinMm: arred(folgaMinMm),
        texto: `folga entre curvaExterna e o vão (${folgaMinMm.toFixed(1)} mm) é menor que 35 mm: anel intermediário morfado omitido automaticamente`,
      });
    }

    if (usarAnelMorfado) {
      const ponderar = (a, b, wA) => arredP(normalLocal([
        wA * a[0] + (1 - wA) * b[0],
        wA * a[1] + (1 - wA) * b[1],
        wA * a[2] + (1 - wA) * b[2],
      ], foraUnit, projetar).ponto);
      const meio = (a, b) => ponderar(a, b, 0.5);
      const m0 = `${nome}_m0`;
      const m1 = `${nome}_m1`;
      const m2 = `${nome}_m2`;
      const m3 = `${nome}_m3`;
      const garantirAnguloMinimo = (pNo, pAnt, pPos, pAlvo) => {
        const t = [pPos[0] - pAnt[0], pPos[1] - pAnt[1], pPos[2] - pAnt[2]];
        const tLen = Math.hypot(t[0], t[1], t[2]) || 1;
        const tU = [t[0] / tLen, t[1] / tLen, t[2] / tLen];
        const d = [pAlvo[0] - pNo[0], pAlvo[1] - pNo[1], pAlvo[2] - pNo[2]];
        const dLen = Math.hypot(d[0], d[1], d[2]) || 1;
        const projT = d[0] * tU[0] + d[1] * tU[1] + d[2] * tU[2];
        const perp = [d[0] - projT * tU[0], d[1] - projT * tU[1], d[2] - projT * tU[2]];
        const perpLen = Math.hypot(perp[0], perp[1], perp[2]);
        const minPerp = 0.75 * dLen;
        if (perpLen >= minPerp || perpLen < 1e-6) return pAlvo;
        const escala = dLen / perpLen;
        const ajustado = [
          pNo[0] + perp[0] * escala,
          pNo[1] + perp[1] * escala,
          pNo[2] + perp[2] * escala,
        ];
        return arredP(normalLocal(ajustado, foraUnit, projetar).ponto);
      };
      const anelMorfadoNome = `${nome}_anelMorfado`;
      const ptsExt = curvaExtObj ? curvaExtObj.pontos.map((p) => (typeof p === 'string' ? coord(p) : p)) : [coord(n0), coord(n1), coord(n2), coord(n3)];
      const idxN1 = curvaExtObj ? curvaExtObj.pontos.indexOf(n1) : 1;
      const idxN2 = curvaExtObj ? curvaExtObj.pontos.indexOf(n2) : 2;
      const pAntN1 = ptsExt[Math.max(0, idxN1 - 1)] ?? coord(n0);
      const pPosN1 = ptsExt[Math.min(ptsExt.length - 1, idxN1 + 1)] ?? coord(n2);
      const pAntN2 = ptsExt[Math.max(0, idxN2 - 1)] ?? coord(n1);
      const pPosN2 = ptsExt[Math.min(ptsExt.length - 1, idxN2 + 1)] ?? coord(n3);
      nos[m0] = meio(coord(baseFrente), coord(n0));
      nos[m1] = garantirAnguloMinimo(coord(n1), pAntN1, pPosN1, ponderar(coord(topoFrente), coord(n1), 0.55));
      nos[m2] = garantirAnguloMinimo(coord(n2), pAntN2, pPosN2, ponderar(coord(topoTras), coord(n2), 0.55));
      nos[m3] = meio(coord(baseTras), coord(n3));
      const morfarTrecho = (segExt, pA, pB, mA, mB) => {
        const res = [];
        const m = segExt.length - 1;
        const baseA = meio(pA, segExt[0]);
        const baseB = meio(pB, segExt[m]);
        const dA = [mA[0] - baseA[0], mA[1] - baseA[1], mA[2] - baseA[2]];
        const dB = [mB[0] - baseB[0], mB[1] - baseB[1], mB[2] - baseB[2]];
        for (let k = 1; k < m; k += 1) {
          const u = k / m;
          const pVao = [pA[0] + (pB[0] - pA[0]) * u, pA[1] + (pB[1] - pA[1]) * u, pA[2] + (pB[2] - pA[2]) * u];
          const pBase = meio(segExt[k], pVao);
          const pCorr = [
            pBase[0] + (1 - u) * dA[0] + u * dB[0],
            pBase[1] + (1 - u) * dA[1] + u * dB[1],
            pBase[2] + (1 - u) * dA[2] + u * dB[2],
          ];
          res.push(arredP(normalLocal(pCorr, foraUnit, projetar).ponto));
        }
        return res;
      };
      const ptsMorf = [
        m0,
        ...morfarTrecho(ptsExt.slice(0, idxN1 + 1), coord(baseFrente), coord(topoFrente), nos[m0], nos[m1]),
        m1,
        ...morfarTrecho(ptsExt.slice(idxN1, idxN2 + 1), coord(topoFrente), coord(topoTras), nos[m1], nos[m2]),
        m2,
        ...morfarTrecho(ptsExt.slice(idxN2), coord(topoTras), coord(baseTras), nos[m2], nos[m3]),
        m3,
      ];
      /* o anel é uma curva por trecho (frente, topo e trás), com o canto do vão no nó entre elas: numa curva só, a Catmull-Rom passa por m1 e m2 com a
       * poligonal virando 64 graus (contra 5 a 10 nos outros vértices), e a divisão que contém o nó vira 33 a 40 graus de uma vez (o limite da gaiola é
       * 1,5 anguloMax); a rede não tem divisões para isso (precisaria de 19 ou mais, contra 7 e 11), a superfície se afasta da curva entre os pontos e o
       * pé do arco ganha ondulação na luz rasante. Cada trecho é uma curva aberta de tangente própria na ponta, e o canto fica entre curvas, como o do vão */
      const iM1 = ptsMorf.indexOf(m1);
      const iM2 = ptsMorf.indexOf(m2);
      for (const [sufixo, ini, fim] of [['F', 0, iM1], ['T', iM1, iM2], ['R', iM2, ptsMorf.length - 1]]) {
        curvas.push({ nome: `${anelMorfadoNome}_${sufixo}`, pontos: ptsMorf.slice(ini, fim + 1), passo: arred(passoDoAnelMorfadoMm) });
      }

      const passoSolF = Math.max(1, lenSolF / nRad);
      const passoSolT = Math.max(1, lenSolT / nRad);
      const passoLigF = Math.max(1, lenLigF / nRad);
      const passoLigT = Math.max(1, lenLigT / nRad);
      /* a faixa interna com divisões a mais que o padrão tem passo próprio (o comprimento dela dividido pelas divisões); sem elas o passo é o de sempre */
      const dividida = nRadInt > nRadIntBase;
      const passoInterno = (u, v, padrao) => (dividida ? arred(Math.max(1, norm(sub(coord(u), coord(v))) / nRadInt)) : arred(padrao));

      curvas.push({ nome: `${nome}_solF`, pontos: amostrarNaSuperficie(baseFrente, m0, Math.max(0, nRadInt - 1)), passo: passoInterno(baseFrente, m0, passoSolF) });
      curvas.push({ nome: `${nome}_solF_ext`, pontos: amostrarNaSuperficie(m0, n0, Math.max(0, nRadExt - 1)), passo: arred(passoSolF) });
      curvas.push({ nome: `${nome}_solT`, pontos: amostrarNaSuperficie(m3, baseTras, Math.max(0, nRadInt - 1)), passo: passoInterno(m3, baseTras, passoSolT) });
      curvas.push({ nome: `${nome}_solT_ext`, pontos: amostrarNaSuperficie(n3, m3, Math.max(0, nRadExt - 1)), passo: arred(passoSolT) });
      curvas.push({ nome: `${nome}_ligF`, pontos: amostrarNaSuperficie(m1, topoFrente, Math.max(0, nRadInt - 1)), passo: passoInterno(m1, topoFrente, passoLigF) });
      curvas.push({ nome: `${nome}_ligF_ext`, pontos: amostrarNaSuperficie(n1, m1, Math.max(0, nRadExt - 1)), passo: arred(passoLigF) });
      curvas.push({ nome: `${nome}_ligT`, pontos: amostrarNaSuperficie(m2, topoTras, Math.max(0, nRadInt - 1)), passo: passoInterno(m2, topoTras, passoLigT) });
      curvas.push({ nome: `${nome}_ligT_ext`, pontos: amostrarNaSuperficie(n2, m2, Math.max(0, nRadExt - 1)), passo: arred(passoLigT) });

      retalhos.push({
        nome: `${nome}_pFrenteExt`,
        borda: [`${nome}_solF_ext`, { curva: curvaExterna, de: n0, ate: n1 }, `${nome}_ligF_ext`, `${anelMorfadoNome}_F`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTopoExt`,
        borda: [{ curva: curvaExterna, de: n1, ate: n2 }, `${nome}_ligT_ext`, `${anelMorfadoNome}_T`, `${nome}_ligF_ext`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTrasExt`,
        borda: [{ curva: curvaExterna, de: n2, ate: n3 }, `${nome}_solT_ext`, `${anelMorfadoNome}_R`, `${nome}_ligT_ext`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pFrente`,
        borda: [`${nome}_solF`, `${anelMorfadoNome}_F`, `${nome}_ligF`, curvaFrente],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTopo`,
        borda: [`${anelMorfadoNome}_T`, `${nome}_ligT`, curvaTopo, `${nome}_ligF`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTras`,
        borda: [`${anelMorfadoNome}_R`, `${nome}_solT`, curvaTras, `${nome}_ligT`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
    } else {
      const passoSolF = Math.max(1, lenSolF / nRad);
      const passoSolT = Math.max(1, lenSolT / nRad);
      const passoLigF = Math.max(1, lenLigF / nRad);
      const passoLigT = Math.max(1, lenLigT / nRad);

      curvas.push({ nome: `${nome}_solF`, pontos: amostrarNaSuperficie(baseFrente, n0, Math.max(1, nRad - 1)), passo: arred(passoSolF) });
      curvas.push({ nome: `${nome}_solT`, pontos: amostrarNaSuperficie(n3, baseTras, Math.max(1, nRad - 1)), passo: arred(passoSolT) });
      curvas.push({ nome: `${nome}_ligF`, pontos: amostrarNaSuperficie(n1, topoFrente, Math.max(2, nRad)), passo: arred(passoLigF) });
      curvas.push({ nome: `${nome}_ligT`, pontos: amostrarNaSuperficie(n2, topoTras, Math.max(2, nRad)), passo: arred(passoLigT) });

      retalhos.push({
        nome: `${nome}_pFrente`,
        borda: [`${nome}_solF`, { curva: curvaExterna, de: n0, ate: n1 }, `${nome}_ligF`, curvaFrente],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTopo`,
        borda: [{ curva: curvaExterna, de: n1, ate: n2 }, `${nome}_ligT`, curvaTopo, `${nome}_ligF`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
      retalhos.push({
        nome: `${nome}_pTras`,
        borda: [{ curva: curvaExterna, de: n2, ate: n3 }, `${nome}_solT`, curvaTras, `${nome}_ligT`],
        ...(superficieRetalho ? { superficie: superficieRetalho } : {}),
      });
    }
  }

  return {
    nos,
    curvas: curvas.map((c) => (c.gerada ? c : { ...c, gerada: 'faixaDeContornoNaRede' })),
    retalhos,
    cantos,
    curvaBase: `${nome}_anel0`,
    curvaExterna,
    curvaAba: anelAba ? anelAba.nome : null,
    nosExternos,
    estatisticas: {
      numeroAneis: faixasEfetivas.length,
      anelDeAmortecimentoMm: arred(amortMm),
      larguraTotalMm: arred(larguraTotalMm),
      raioMinimoConcavoMm: Number.isFinite(raioMinimoConcavoMm) ? arred(raioMinimoConcavoMm) : null,
      deslocamentoMaximoMm: arred(deslocamentoMaximoMm),
      numeroRetalhos: retalhos.length,
    },
    avisos,
  };
}
