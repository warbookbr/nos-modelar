#!/usr/bin/env node
/* comparar-lado.mjs — a imagem de referência em cima e a vista do modelo embaixo, na mesma escala e alinhadas por uma régua de dois pontos,
 * com pontos numerados nas duas metades.
 *
 * POR QUE EXISTE. A comparação de lado entre a foto e a lataria foi montada à mão, por script de imagem: recortar a foto, capturar a vista
 * da bancada, espelhar o modelo, escalar até a mesma distância entre dois pontos, alinhar pelo primeiro e marcar os pontos. Aqui o passo é
 * um comando reexecutável: a configuração (JSON ao lado da peça) guarda a vista, o espelho, a régua e os pontos, e só a imagem fica de fora.
 *
 * COMO. A régua tem dois pontos na referência, em px, e os mesmos dois no modelo, em mm do referencial da peça. A bancada captura a vista
 * ortográfica enquadrada e projeta esses pontos (e os dos pares) no quadro da captura (`projetar` de `olharBancada`). O modelo é espelhado,
 * se pedido, escalado para que a distância entre os dois pontos da régua seja a da referência, e deslocado para que o primeiro ponto caia
 * onde o primeiro ponto da referência cai. A rotação não se corrige: a diferença de ângulo entre as duas réguas sai no relato. A metade
 * de baixo tem o tamanho da região da referência e mostra a mesma janela de coordenadas, então um ponto de cima e o do mesmo par embaixo
 * ficam na mesma coluna.
 *
 * A IMAGEM DE REFERÊNCIA. O comando lê o caminho que recebe e nunca a copia. A saída leva pixels da referência, que pode ser foto de
 * terceiro; por isso a saída dentro do repositório é recusada, a não ser em caminho que o git ignora (tmp/, tools/bancadas/out/).
 * A configuração não leva imagem.
 *
 * AS MEDIDAS NOMEADAS. A mesma configuração pode declarar `ancoras` (a calibração por mínimos quadrados, com resíduo), `distanciaDaCamera` e `medidas`
 * (distância, desnível e ângulo entre dois pontos, um par em px na referência e outro em mm no modelo). A conta vive em `medidas-nomeadas.mjs`, sem imagem
 * e sem bancada, e `--so-medidas` a roda sozinha; na comparação de imagem a tabela sai ao fim do relato.
 *
 * Uso: node tools/modelar/comparar-lado.mjs <peça> --config=<json> --foto=<imagem> --saida=<png> [--sobreposto=<png>]
 *      node tools/modelar/comparar-lado.mjs --so-medidas --config=<json> [--json]; `--ajuda` explica o JSON. */
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { lerArgumentos } from './argumentos.mjs';
import { iniciarRegistro } from './diario.mjs';
import { ANGULO_DESDE, TIPOS_DE_MEDIDA, ErroDeMedida, calcularMedidas, relatoDeMedidas } from './medidas-nomeadas.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');

export const VISTAS_ORTOGRAFICAS = Object.freeze(['direita', 'esquerda', 'frontal', 'traseira', 'superior', 'inferior']);
export const ESPELHOS = Object.freeze(['modelo', 'referencia']);
export const RESOLUCAO_PADRAO = 2400;
const ALTURA_DO_ROTULO = 34;
const RAIO_DO_PONTO = 13;
const COR_DO_PONTO = '#d01818';
const COR_DA_REGUA = '#1560d0';
const LIMITE_DE_PIXELS = 60e6;

export class ErroDeComparacao extends Error {}
const recusar = (mensagem) => { throw new ErroDeComparacao(mensagem); };

const ehNumero = (n) => typeof n === 'number' && Number.isFinite(n);
const ehPar = (p) => Array.isArray(p) && p.length === 2 && p.every(ehNumero);
const ehTerno = (p) => Array.isArray(p) && p.length === 3 && p.every(ehNumero);

/** Lê e confere a configuração (o JSON ao lado da peça). Devolve o objeto normalizado; recusa dizendo o campo. */
export function lerConfiguracao(bruto, nome = 'configuração') {
  const c = bruto;
  if (!c || typeof c !== 'object' || Array.isArray(c)) recusar(`${nome}: esperava um objeto JSON.`);
  const vista = c.vista ?? 'esquerda';
  if (!VISTAS_ORTOGRAFICAS.includes(vista)) recusar(`${nome}: "vista" ${JSON.stringify(vista)} não serve; use uma vista ortográfica de eixo: ${VISTAS_ORTOGRAFICAS.join(', ')}.`);
  const espelhar = c.espelhar ?? null;
  if (espelhar !== null && !ESPELHOS.includes(espelhar)) recusar(`${nome}: "espelhar" ${JSON.stringify(espelhar)} não existe; use "modelo", "referencia" ou omita.`);
  const ancorasBrutas = c.ancoras;
  if (ancorasBrutas !== undefined && (!Array.isArray(ancorasBrutas) || ancorasBrutas.length < 2)) recusar(`${nome}: "ancoras" é uma lista de duas ou mais âncoras { nome, referencia: [x, y] em px, modelo: [x, y, z] em mm }; veio ${JSON.stringify(ancorasBrutas)}.`);
  const ancoras = [];
  const nomesDasAncoras = new Set();
  for (const [i, a] of (ancorasBrutas ?? []).entries()) {
    const rotulo = `${nome}: ancoras[${i}]`;
    if (!a || typeof a !== 'object' || typeof a.nome !== 'string' || !a.nome.trim()) recusar(`${rotulo} precisa de "nome".`);
    if (nomesDasAncoras.has(a.nome)) recusar(`${rotulo}: o nome "${a.nome}" se repete.`);
    nomesDasAncoras.add(a.nome);
    if (!ehPar(a.referencia)) recusar(`${rotulo} ("${a.nome}"): "referencia" são dois números [x, y] em px da referência.`);
    if (!ehTerno(a.modelo)) recusar(`${rotulo} ("${a.nome}"): "modelo" são três números [x, y, z] em mm do referencial da peça.`);
    ancoras.push({ nome: a.nome, referencia: a.referencia, modelo: a.modelo });
  }
  let regua = c.regua;
  if (regua === undefined && ancoras.length) regua = { referencia: [ancoras[0].referencia, ancoras[1].referencia], modelo: [ancoras[0].modelo, ancoras[1].modelo] };
  if (!regua || !Array.isArray(regua.referencia) || regua.referencia.length !== 2 || !regua.referencia.every(ehPar)) {
    recusar(`${nome}: "regua.referencia" são dois pontos [x, y] em px da referência, por exemplo [[237,395],[970,395]]; ou declare "ancoras", e a régua da montagem passa a ser as duas primeiras.`);
  }
  if (!Array.isArray(regua.modelo) || regua.modelo.length !== 2 || !regua.modelo.every(ehTerno)) {
    recusar(`${nome}: "regua.modelo" são dois pontos [x, y, z] em mm do referencial da peça, os mesmos pontos da régua da referência, na mesma ordem.`);
  }
  const [r0, r1] = regua.referencia;
  if (!(Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) > 0)) recusar(`${nome}: os dois pontos de "regua.referencia" são o mesmo; a escala sairia nula.`);
  const [m0, m1] = regua.modelo;
  if (!(Math.hypot(m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]) > 0)) recusar(`${nome}: os dois pontos de "regua.modelo" são o mesmo; a escala sairia nula.`);
  /* sem âncoras, a régua de dois pontos é a calibração (com o aviso de que não prende a escala na perpendicular) */
  const calibracao = ancoras.length ? ancoras : [{ nome: 'régua 1', referencia: regua.referencia[0], modelo: regua.modelo[0] }, { nome: 'régua 2', referencia: regua.referencia[1], modelo: regua.modelo[1] }];
  let distanciaDaCamera = null;
  if (c.distanciaDaCamera !== undefined && c.distanciaDaCamera !== null) {
    const d = c.distanciaDaCamera;
    if (!Array.isArray(d) || d.length !== 2 || !d.every(ehNumero) || !(d[0] > 0) || d[1] < d[0]) recusar(`${nome}: "distanciaDaCamera" são dois números [mínimo, máximo] em metros, com 0 < mínimo <= máximo, por exemplo [8, 25]; veio ${JSON.stringify(d)}.`);
    distanciaDaCamera = [d[0], d[1]];
  }
  if (c.centroDaImagem !== undefined && c.centroDaImagem !== null && !ehPar(c.centroDaImagem)) recusar(`${nome}: "centroDaImagem" são dois números [x, y] em px da referência.`);
  if (c.escalaPorEixo !== undefined && typeof c.escalaPorEixo !== 'boolean') recusar(`${nome}: "escalaPorEixo" é verdadeiro ou falso.`);
  if (c.imagem !== undefined && c.imagem !== null && !(typeof c.imagem === 'object' && /^[0-9a-f]{64}$/.test(c.imagem.sha256 ?? ''))) recusar(`${nome}: "imagem" é { "sha256": "<64 hexadecimais>" }, o hash do arquivo da referência; a configuração não leva pixel.`);
  const medidas = [];
  const nomesDasMedidas = new Set();
  for (const [i, m] of (c.medidas ?? []).entries()) {
    const rotulo = `${nome}: medidas[${i}]`;
    if (!m || typeof m !== 'object') recusar(`${rotulo} precisa ser um objeto { item, nome, tipo, referencia, modelo }.`);
    if (!(ehNumero(m.item) || (typeof m.item === 'string' && m.item.trim()))) recusar(`${rotulo} precisa de "item", o número do item no mapa (ou um rótulo como "F6-1").`);
    if (typeof m.nome !== 'string' || !m.nome.trim()) recusar(`${rotulo} precisa de "nome".`);
    if (nomesDasMedidas.has(m.nome)) recusar(`${rotulo}: o nome "${m.nome}" se repete.`);
    nomesDasMedidas.add(m.nome);
    if (!TIPOS_DE_MEDIDA.includes(m.tipo)) recusar(`${rotulo} ("${m.nome}"): "tipo" ${JSON.stringify(m.tipo)} não existe; use ${TIPOS_DE_MEDIDA.join(', ')}.`);
    let desde = null;
    if (m.tipo === 'angulo') {
      if (!ANGULO_DESDE.includes(m.desde)) recusar(`${rotulo} ("${m.nome}"): "desde" ${JSON.stringify(m.desde)} não serve; o ângulo se conta a partir da "vertical" (positivo se o alto pende para a direita da vista) ou da "horizontal" (positivo se a reta sobe para a direita).`);
      desde = m.desde;
    }
    if (!Array.isArray(m.referencia) || m.referencia.length !== 2 || !m.referencia.every(ehPar)) recusar(`${rotulo} ("${m.nome}"): "referencia" são dois pontos [x, y] em px da referência.`);
    if (!Array.isArray(m.modelo) || m.modelo.length !== 2 || !m.modelo.every(ehTerno)) recusar(`${rotulo} ("${m.nome}"): "modelo" são dois pontos [x, y, z] em mm do referencial da peça.`);
    if (m.tipo !== 'desnivel' && m.referencia[0][0] === m.referencia[1][0] && m.referencia[0][1] === m.referencia[1][1]) recusar(`${rotulo} ("${m.nome}"): os dois pontos da referência são o mesmo.`);
    medidas.push({ item: m.item, nome: m.nome, tipo: m.tipo, desde, referencia: m.referencia, modelo: m.modelo, nota: typeof m.nota === 'string' ? m.nota : null });
  }
  let regiao = null;
  if (c.regiao !== undefined && c.regiao !== null) {
    if (!Array.isArray(c.regiao) || c.regiao.length !== 4 || !c.regiao.every(ehNumero)) recusar(`${nome}: "regiao" são quatro números [x0, y0, x1, y1] em px da referência.`);
    const [a, b, d, e] = c.regiao;
    regiao = [Math.round(Math.min(a, d)), Math.round(Math.min(b, e)), Math.round(Math.max(a, d)), Math.round(Math.max(b, e))];
    if (regiao[2] - regiao[0] < 2 || regiao[3] - regiao[1] < 2) recusar(`${nome}: "regiao" ${JSON.stringify(c.regiao)} tem menos de 2 px de lado.`);
  }
  const resolucao = c.resolucao ?? RESOLUCAO_PADRAO;
  if (!ehNumero(resolucao) || resolucao < 200 || resolucao > 6000) recusar(`${nome}: "resolucao" é a largura da captura em px, entre 200 e 6000; veio ${JSON.stringify(c.resolucao)}.`);
  const projecao = c.projecao ?? 'ortografica';
  if (!['ortografica', 'perspectiva'].includes(projecao)) recusar(`${nome}: "projecao" é "ortografica" (padrão) ou "perspectiva".`);
  const pontos = [];
  const nomes = new Set();
  for (const [i, p] of (c.pontos ?? []).entries()) {
    const rotulo = `${nome}: pontos[${i}]`;
    if (!p || typeof p !== 'object') recusar(`${rotulo} precisa ser um objeto { nome, referencia, modelo }.`);
    if (typeof p.nome !== 'string' || !p.nome.trim()) recusar(`${rotulo} precisa de "nome".`);
    if (nomes.has(p.nome)) recusar(`${rotulo}: o nome "${p.nome}" se repete.`);
    nomes.add(p.nome);
    const temRef = p.referencia !== undefined && p.referencia !== null;
    const temMod = p.modelo !== undefined && p.modelo !== null;
    if (!temRef && !temMod) recusar(`${rotulo} ("${p.nome}") precisa de "referencia" [x, y] em px, "modelo" [x, y, z] em mm, ou os dois.`);
    if (temRef && !ehPar(p.referencia)) recusar(`${rotulo} ("${p.nome}"): "referencia" são dois números [x, y] em px da referência.`);
    if (temMod && !ehTerno(p.modelo)) recusar(`${rotulo} ("${p.nome}"): "modelo" são três números [x, y, z] em mm do referencial da peça.`);
    pontos.push({ nome: p.nome, referencia: temRef ? p.referencia : null, modelo: temMod ? p.modelo : null });
  }
  return {
    vista, espelhar, regua: { referencia: regua.referencia, modelo: regua.modelo }, regiao, resolucao, projecao, pontos,
    ancoras: calibracao, escalaPorEixo: c.escalaPorEixo === true, distanciaDaCamera, centroDaImagem: c.centroDaImagem ?? null, medidas,
    imagem: c.imagem ? { sha256: c.imagem.sha256 } : null, conferidoPelaPessoa: c.conferidoPelaPessoa === true,
  };
}

/** Os pontos em mm a projetar na captura: os dois da régua e depois os dos pares que têm lado de modelo. */
export function pontosParaProjetar(config) {
  return [...config.regua.modelo, ...config.pontos.filter((p) => p.modelo).map((p) => p.modelo)];
}

/** Do relato de projeção da bancada (`projecaoMm`, px do quadro CSS) aos pixels da imagem gravada, na ordem de `pontosParaProjetar`. */
export function projecaoNaImagem(projecaoMm, larguraDaImagem) {
  if (!projecaoMm?.pixels || !projecaoMm.quadro) recusar('a bancada não devolveu a projeção dos pontos nesta vista.');
  const fator = larguraDaImagem / projecaoMm.quadro[0];
  return projecaoMm.pixels.map(([x, y]) => [x * fator, y * fator]);
}

/**
 * A geometria da comparação, sem imagem. Coordenadas contínuas, em px da referência inteira (`referencia`) e da captura do modelo
 * (`modelo`, com `largura` e `altura`). Devolve a escala do modelo, o deslocamento dele na janela e a posição de cada ponto na janela.
 * `reguaModelo` e `pontosModelo` são pixels da captura SEM espelho: o espelho é aplicado aqui.
 */
export function geometriaDaComparacao({ regiao, referencia, espelhar = null, reguaReferencia, reguaModelo, modelo, pontos = [] }) {
  const [x0, y0, x1, y1] = regiao;
  const refX = (x) => (espelhar === 'referencia' ? referencia.largura - x : x);
  const modX = (x) => (espelhar === 'modelo' ? modelo.largura - x : x);
  const rr = reguaReferencia.map(([x, y]) => [refX(x), y]);
  const rm = reguaModelo.map(([x, y]) => [modX(x), y]);
  const distanciaRef = Math.hypot(rr[1][0] - rr[0][0], rr[1][1] - rr[0][1]);
  const distanciaMod = Math.hypot(rm[1][0] - rm[0][0], rm[1][1] - rm[0][1]);
  if (!(distanciaRef > 0) || !(distanciaMod > 0)) recusar('a régua tem comprimento nulo na referência ou no modelo projetado; confira se os dois pontos dela estão na vista.');
  const escala = distanciaRef / distanciaMod;
  const larguraEscalada = Math.max(1, Math.round(modelo.largura * escala));
  const alturaEscalada = Math.max(1, Math.round(modelo.altura * escala));
  const ex = larguraEscalada / modelo.largura;
  const ey = alturaEscalada / modelo.altura;
  /* o primeiro ponto da régua do modelo cai onde o da referência cai, na janela da região */
  const deslocamentoX = Math.round(rr[0][0] - x0 - rm[0][0] * ex);
  const deslocamentoY = Math.round(rr[0][1] - y0 - rm[0][1] * ey);
  const noModelo = ([x, y]) => [modX(x) * ex + deslocamentoX, y * ey + deslocamentoY];
  const naReferencia = ([x, y]) => [refX(x) - x0, y - y0];
  const angulo = (p) => Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
  const dif = angulo(rm) - angulo(rr);
  const diferencaDeAnguloGraus = Math.round(Math.atan2(Math.sin(dif), Math.cos(dif)) * 1800 / Math.PI) / 10;
  return {
    janela: [x1 - x0, y1 - y0],
    escala, escalaX: ex, escalaY: ey, larguraEscalada, alturaEscalada, deslocamento: [deslocamentoX, deslocamentoY],
    diferencaDeAnguloGraus,
    reguaNaReferencia: reguaReferencia.map(naReferencia),
    reguaNoModelo: reguaModelo.map(noModelo),
    pontos: pontos.map((p) => ({ nome: p.nome, referencia: p.referencia ? naReferencia(p.referencia) : null, modelo: p.modelo ? noModelo(p.modelo) : null })),
  };
}

const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** O SVG de marcas sobre a imagem empilhada: um círculo numerado por ponto em cada metade, e uma cruz azul nos dois pontos da régua. */
export function marcasEmSvg({ largura, altura, alturaDaJanela, geometria, deslocamentoDeCima, deslocamentoDeBaixo }) {
  const partes = [];
  const circulo = (x, y, numero, cor) => {
    partes.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${RAIO_DO_PONTO}" fill="none" stroke="${cor}" stroke-width="3"/>`);
    partes.push(`<text x="${(x + RAIO_DO_PONTO + 3).toFixed(2)}" y="${(y - RAIO_DO_PONTO / 2).toFixed(2)}" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="bold" fill="${cor}">${escapar(numero)}</text>`);
  };
  const cruz = (x, y, numero) => {
    partes.push(`<path d="M${(x - 10).toFixed(2)} ${y.toFixed(2)}H${(x + 10).toFixed(2)}M${x.toFixed(2)} ${(y - 10).toFixed(2)}V${(y + 10).toFixed(2)}" stroke="${COR_DA_REGUA}" stroke-width="3"/>`);
    partes.push(`<text x="${(x + 12).toFixed(2)}" y="${(y - 8).toFixed(2)}" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" font-weight="bold" fill="${COR_DA_REGUA}">${escapar(numero)}</text>`);
  };
  geometria.reguaNaReferencia.forEach(([x, y], i) => cruz(x, y + deslocamentoDeCima, `R${i + 1}`));
  geometria.reguaNoModelo.forEach(([x, y], i) => cruz(x, y + deslocamentoDeBaixo, `R${i + 1}`));
  geometria.pontos.forEach((p, i) => {
    if (p.referencia) circulo(p.referencia[0], p.referencia[1] + deslocamentoDeCima, String(i + 1), COR_DO_PONTO);
    if (p.modelo) circulo(p.modelo[0], p.modelo[1] + deslocamentoDeBaixo, String(i + 1), COR_DO_PONTO);
  });
  void alturaDaJanela;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}">${partes.join('')}</svg>`;
}

const rotuloEmSvg = (largura, texto) => `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${ALTURA_DO_ROTULO}"><text x="8" y="25" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" fill="#222">${escapar(texto)}</text></svg>`;

/**
 * Monta as imagens. `referenciaImagem` e `modeloImagem` são buffers (png, jpg, webp). `reguaModelo` e os `modelo` dos pontos estão em px da
 * captura do modelo, sem espelho (veja `projecaoNaImagem`). Devolve `{ png, sobreposto, geometria, tamanho }`; `sobreposto` só se pedido.
 */
export async function comporComparacao({ referenciaImagem, modeloImagem, config, reguaModelo, pontos, sobreposto = false }) {
  const refMeta = await sharp(referenciaImagem).metadata();
  const modMeta = await sharp(modeloImagem).metadata();
  const referencia = { largura: refMeta.width, altura: refMeta.height };
  const modelo = { largura: modMeta.width, altura: modMeta.height };
  const regiao = config.regiao ?? [0, 0, referencia.largura, referencia.altura];
  if (regiao[0] < 0 || regiao[1] < 0 || regiao[2] > referencia.largura || regiao[3] > referencia.altura) {
    recusar(`a região ${JSON.stringify(regiao)} sai da referência, que tem ${referencia.largura} por ${referencia.altura} px.`);
  }
  /* a região vem em px da referência como ela é; com a referência espelhada, a janela é a mesma, vista no espelho */
  const regiaoNaImagem = config.espelhar === 'referencia' ? [referencia.largura - regiao[2], regiao[1], referencia.largura - regiao[0], regiao[3]] : regiao;
  const g = geometriaDaComparacao({ regiao: regiaoNaImagem, referencia, espelhar: config.espelhar, reguaReferencia: config.regua.referencia, reguaModelo, modelo, pontos });
  const [W, H] = g.janela;
  if (g.larguraEscalada * g.alturaEscalada > LIMITE_DE_PIXELS) recusar(`o modelo escalado teria ${g.larguraEscalada} por ${g.alturaEscalada} px (escala ${g.escala.toFixed(3)}); confira a régua.`);

  let ref = sharp(referenciaImagem).removeAlpha();
  if (config.espelhar === 'referencia') ref = ref.flop();
  const metadeDeCima = await ref.extract({ left: regiaoNaImagem[0], top: regiaoNaImagem[1], width: W, height: H }).png().toBuffer();

  let mod = sharp(modeloImagem).removeAlpha();
  if (config.espelhar === 'modelo') mod = mod.flop();
  const escalado = await mod.resize(g.larguraEscalada, g.alturaEscalada, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer();
  /* o fundo da janela é o do canto do modelo, para a parte da janela fora da captura não parecer parte da peça */
  const canto = await sharp(modeloImagem).removeAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  const fundo = { r: canto[0], g: canto[1], b: canto[2] };
  const [dx, dy] = g.deslocamento;
  const esq = Math.max(0, dx);
  const topo = Math.max(0, dy);
  const dir = Math.min(W, dx + g.larguraEscalada);
  const base = Math.min(H, dy + g.alturaEscalada);
  if (dir <= esq || base <= topo) recusar('depois de escalar e alinhar pela régua, o modelo não cai dentro da região da referência; confira os pontos da régua e a região.');
  const recorte = await sharp(escalado).extract({ left: esq - dx, top: topo - dy, width: dir - esq, height: base - topo }).png().toBuffer();
  const metadeDeBaixo = await sharp({ create: { width: W, height: H, channels: 3, background: fundo } }).composite([{ input: recorte, left: esq, top: topo }]).png().toBuffer();

  const altura = 2 * (H + ALTURA_DO_ROTULO);
  const deslocamentoDeCima = ALTURA_DO_ROTULO;
  const deslocamentoDeBaixo = 2 * ALTURA_DO_ROTULO + H;
  const textoDeBaixo = `modelo${config.espelhar === 'modelo' ? ', espelhado' : ''}, mesma distância entre R1 e R2 (escala ${g.escala.toFixed(3)})`;
  const textoDeCima = `referência${config.espelhar === 'referencia' ? ', espelhada' : ''}`;
  const marcas = marcasEmSvg({ largura: W, altura, alturaDaJanela: H, geometria: g, deslocamentoDeCima, deslocamentoDeBaixo });
  const png = await sharp({ create: { width: W, height: altura, channels: 3, background: '#ffffff' } })
    .composite([
      { input: Buffer.from(rotuloEmSvg(W, textoDeCima)), left: 0, top: 0 },
      { input: metadeDeCima, left: 0, top: deslocamentoDeCima },
      { input: Buffer.from(rotuloEmSvg(W, textoDeBaixo)), left: 0, top: ALTURA_DO_ROTULO + H },
      { input: metadeDeBaixo, left: 0, top: deslocamentoDeBaixo },
      { input: Buffer.from(marcas), left: 0, top: 0 },
    ]).png().toBuffer();

  let sobreposta = null;
  if (sobreposto) {
    const a = await sharp(metadeDeCima).removeAlpha().raw().toBuffer();
    const b = await sharp(metadeDeBaixo).removeAlpha().raw().toBuffer();
    const mistura = Buffer.alloc(a.length);
    for (let i = 0; i < a.length; i += 1) mistura[i] = Math.round((a[i] + b[i]) / 2);
    const marcasSobrepostas = marcasEmSvg({ largura: W, altura: H, alturaDaJanela: H, geometria: g, deslocamentoDeCima: 0, deslocamentoDeBaixo: 0 });
    sobreposta = await sharp(mistura, { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(marcasSobrepostas), left: 0, top: 0 }]).png().toBuffer();
  }
  return { png, sobreposto: sobreposta, geometria: g, tamanho: [W, altura], deslocamentos: { cima: deslocamentoDeCima, baixo: deslocamentoDeBaixo } };
}

/** A saída leva pixels da referência: recusa caminho dentro do repositório que o git não ignora. `ignorado` é injetável no teste. */
export function conferirSaida(caminho, { repo = REPO, ignorado = null } = {}) {
  const abs = resolve(caminho);
  if (!/\.png$/i.test(abs)) recusar(`a saída '${caminho}' precisa terminar em .png.`);
  let real = abs;
  try { real = resolve(realpathSync(dirname(abs)), abs.slice(dirname(abs).length + 1)); } catch { /* a pasta ainda não existe: vale o caminho lexical */ }
  let dentro = !relative(repo, abs).startsWith('..') || !relative(repo, real).startsWith('..');
  if (relative(repo, abs) === '' ) dentro = true;
  if (!dentro) return abs;
  const ignora = ignorado ?? ((c) => {
    try { execFileSync('git', ['-C', repo, 'check-ignore', '-q', relative(repo, c)], { stdio: 'ignore' }); return true; } catch { return false; }
  });
  if (!ignora(abs)) recusar(`a saída '${caminho}' fica dentro do repositório e o git não a ignora; ela leva pixels da referência, que pode ser de terceiro. Grave fora do repositório (por exemplo no scratchpad) ou em tmp/ ou tools/bancadas/out/, que o git ignora.`);
  return abs;
}

/** O hash da referência confere com o da configuração (se ela o traz); a configuração não leva pixel, só o hash do arquivo. */
export function conferirHashDaReferencia(config, bytes) {
  if (!config.imagem) return;
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (hash !== config.imagem.sha256) recusar(`a imagem de --foto tem sha256 ${hash}, e a configuração foi marcada sobre ${config.imagem.sha256}; as coordenadas em px não valem para outra imagem. Use a imagem certa, ou marque de novo e grave o hash novo.`);
}

/** Só as medidas nomeadas: a conta sem foto e sem bancada. `foto`, se vier, só confere o hash. Devolve o resultado de `calcularMedidas`. */
export function medirSemImagem({ config: configBruta, foto = null }) {
  if (!configBruta) recusar('falta --config=<json> com as âncoras e as medidas (veja --ajuda).');
  const config = lerConfiguracao(configBruta);
  if (!config.medidas.length) recusar('a configuração não declara "medidas"; o modo só de medidas não teria o que calcular.');
  if (foto) {
    const abs = resolve(foto);
    if (!existsSync(abs)) recusar(`--foto: '${foto}' não existe.`);
    conferirHashDaReferencia(config, readFileSync(abs));
  }
  return { ...calcularMedidas(config), conferidoPelaPessoa: config.conferidoPelaPessoa };
}

/**
 * O comando inteiro: lê a configuração, captura a vista na bancada (`olhar` injetável), projeta os pontos, monta e grava.
 * Devolve `{ saida, sobreposto, medidas }`; a referência só é lida.
 */
export async function compararLado({ peca, config: configBruta, foto, saida, sobreposto = null }, { olhar = null, logger = () => {} } = {}) {
  if (!peca) recusar('falta a peça: node tools/modelar/comparar-lado.mjs <peça> --config=<json> --foto=<imagem> --saida=<png>.');
  if (!configBruta) recusar('falta --config=<json> com a vista, a régua e os pontos (veja --ajuda).');
  if (!foto) recusar('falta --foto=<imagem> da referência (fora do repositório, se for de terceiro).');
  if (!saida) recusar('falta --saida=<png>, fora do repositório (a saída leva pixels da referência).');
  const config = lerConfiguracao(configBruta);
  const fotoAbs = resolve(foto);
  if (!existsSync(fotoAbs)) recusar(`--foto: '${foto}' não existe.`);
  const saidaAbs = conferirSaida(saida);
  const sobrepostoAbs = sobreposto ? conferirSaida(sobreposto) : null;
  const referenciaImagem = readFileSync(fotoAbs);
  conferirHashDaReferencia(config, referenciaImagem);
  const nomeadas = config.medidas.length ? calcularMedidas(config) : null;
  const olharBancada = olhar ?? (await import('./olhar-bancada.mjs')).olharBancada;
  const paraProjetar = pontosParaProjetar(config);
  logger(`comparar-lado: capturando ${peca} na vista ${config.vista}, ${config.projecao}, ${config.resolucao} px`);
  const r = await olharBancada({
    peca, vistas: [config.vista], res: config.resolucao, projecao: config.projecao, ambiente: 'estudio', enquadrar: true, auditoria: true,
    medirContatos: false, capturarEmMemoria: true, projetar: paraProjetar, aoProgredir: logger,
  });
  if (!r.ok) recusar(`a bancada recusou a captura: ${r.erro?.mensagem ?? ''}\n${r.stderr ?? ''}`.trim());
  const captura = r.resultado.capturas[0];
  const px = projecaoNaImagem(r.resultado.vistas[0].projecaoMm, captura.largura);
  const reguaModelo = px.slice(0, 2);
  let k = 2;
  const pontos = config.pontos.map((p) => ({ nome: p.nome, referencia: p.referencia, modelo: p.modelo ? px[k++] : null }));
  const out = await comporComparacao({ referenciaImagem, modeloImagem: Buffer.from(captura.dados), config, reguaModelo, pontos, sobreposto: Boolean(sobrepostoAbs) });
  mkdirSync(dirname(saidaAbs), { recursive: true });
  writeFileSync(saidaAbs, out.png);
  if (sobrepostoAbs && out.sobreposto) { mkdirSync(dirname(sobrepostoAbs), { recursive: true }); writeFileSync(sobrepostoAbs, out.sobreposto); }
  return { saida: saidaAbs, sobreposto: sobrepostoAbs, nomeadas, medidas: { peca, vista: config.vista, espelhar: config.espelhar, tamanho: out.tamanho, ...out.geometria } };
}

export const OPCOES_DA_CLI = ['config', 'foto', 'saida', 'sobreposto'];
export const BANDEIRAS_DA_CLI = ['so-medidas', 'json'];
export const AJUDA = `node tools/modelar/comparar-lado.mjs <peça> --config=<json> --foto=<imagem> --saida=<png> [--sobreposto=<png>]
node tools/modelar/comparar-lado.mjs --so-medidas --config=<json> [--json] [--foto=<imagem>]
Põe a imagem de referência em cima e a vista ortográfica do modelo embaixo, na mesma escala, alinhadas por uma régua de dois pontos, com
pontos numerados nas duas metades; e, se a configuração declara "medidas", dá por item uma medida nomeada com o valor da referência e o do
modelo na mesma unidade. Serve a qualquer objeto: âncoras, pontos e medidas são coordenadas, não nomes de parte.

  --config=<json>      a configuração, ao lado da peça (ex.: procedural/pecas/<objeto>/referencias/comparar-lado.json); não leva pixel
  --foto=<imagem>      a referência, jpg, png ou webp; é lida e nunca copiada; fora do repositório, se for de terceiro; com "imagem.sha256" na configuração, o hash tem de bater
  --saida=<png>        a comparação; recusada dentro do repositório, salvo em caminho que o git ignora (tmp/, tools/bancadas/out/)
  --sobreposto=<png>   opcional: o modelo a 50% sobre a referência, na mesma janela, com as mesmas marcas; mesma regra de saída
  --so-medidas         só a conta das medidas nomeadas: sem foto, sem bancada, em milissegundos; uma linha por medida
  --json               com --so-medidas, a saída em JSON (calibração, resíduos, medidas e faixa de perspectiva)

A configuração:
  {
    "versao": 2,
    "vista": "direita",                  vista ortográfica da bancada: ${VISTAS_ORTOGRAFICAS.join(', ')}; escolha a que já olha como a referência
    "espelhar": "modelo",                só se nenhuma vista olha como a referência ("modelo" ou "referencia"); a conta avisa quando a vista oposta serve
    "regiao": [0, 0, 1840, 520],         opcional: a janela da referência em px [x0, y0, x1, y1]; padrão a imagem inteira
    "resolucao": 2400,                   opcional: largura da captura em px (padrão ${RESOLUCAO_PADRAO})
    "projecao": "ortografica",           opcional: "ortografica" (padrão) ou "perspectiva"
    "imagem": { "sha256": "<hash>" },    opcional: o hash do arquivo da referência (nenhum pixel entra aqui)
    "conferidoPelaPessoa": false,        a pessoa o assina depois de conferir uma vez a folha com os pontos marcados
    "distanciaDaCamera": [8, 25],        opcional: faixa da distância da câmera da foto ao plano das âncoras, em m; liga a faixa por perspectiva
    "centroDaImagem": [620, 260],        opcional: o eixo óptico em px; padrão o centro das âncoras
    "escalaPorEixo": false,              opcional: uma escala para x e outra para y (imagem gerada por IA); pede âncoras espalhadas nos dois eixos
    "ancoras": [                         três ou mais: escala e origem por mínimos quadrados, com o resíduo de cada uma
      { "nome": "centro da roda da frente", "referencia": [237, 395], "modelo": [700, 290, 1235] },
      { "nome": "centro da roda de trás", "referencia": [970, 395], "modelo": [700, 290, -1125] },
      { "nome": "topo do teto", "referencia": [970, 52], "modelo": [0, 1396, -1125] }
    ],
    "regua": {                           opcional se há "ancoras" (a montagem usa as duas primeiras); sozinha, é a calibração de dois pontos, com aviso
      "referencia": [[237, 395], [970, 395]],       dois pontos em px da imagem de referência
      "modelo": [[0, 290, 1235], [0, 290, -1125]]   os mesmos dois pontos em mm [x, y, z] do referencial da peça, na mesma ordem
    },
    "pontos": [                          opcional: pares numerados na ordem da lista; um dos lados pode faltar
      { "nome": "retrovisor", "referencia": [432, 167], "modelo": [900, 790, 700] },
      { "nome": "so-no-modelo", "modelo": [900, 100, 0] }
    ],
    "medidas": [                         opcional: uma por item do mapa
      { "item": 2, "nome": "coluna do meio, vidro a vidro", "tipo": "distancia", "referencia": [[716, 140], [773, 140]], "modelo": [[692, 1168, -361], [683, 1168, -417]] },
      { "item": 5, "nome": "inclinação do vinco", "tipo": "angulo", "desde": "horizontal", "referencia": [[120, 270], [1180, 244]], "modelo": [[818, 760, 1600], [809, 849, -1790]] },
      { "item": 5, "nome": "altura do vinco", "tipo": "desnivel", "referencia": [[972, 414], [560, 256]], "modelo": [[766, 290, -1125], [836, 843, 199]] }
    ]
  }
Medidas: "distancia" em mm entre os dois pontos; "desnivel" em mm, segundo ponto menos primeiro (positivo se o segundo está mais alto); "angulo" em graus,
com "desde": "horizontal" (positivo se a reta sobe para a direita da vista) ou "vertical" (positivo se o alto pende para a direita da vista). A diferença é
modelo menos referência, com a palavra do crítico (maior, menor, alta, baixa, mais em pé, mais deitada). Com "distanciaDaCamera", cada medida traz a
faixa da diferença que a perspectiva sozinha produziria e diz "não dá para distinguir" quando o zero cabe nela.
Na montagem de imagem, o modelo é escalado até a distância entre R1 e R2 igualar a da referência e deslocado para que o R1 dele caia no R1 da referência; a
rotação não é corrigida e a diferença de ângulo entre as duas réguas sai no relato. Os pontos de régua aparecem em azul (R1, R2) e os pares em vermelho.`;

export async function comoCLI(argv, { logger = (l) => process.stderr.write(`${l}\n`), ...injetar } = {}) {
  if (argv.includes('--ajuda') || argv.includes('--help') || argv.includes('-h')) return { codigo: 0, stdout: `${AJUDA}\n`, stderr: '' };
  try {
    const lido = lerArgumentos(argv, { opcoes: OPCOES_DA_CLI, bandeiras: BANDEIRAS_DA_CLI, posicional: { nome: 'a peça', obrigatorio: false } });
    const caminhoDaConfig = lido.opcao('config');
    if (!caminhoDaConfig) recusar('falta --config=<json>.');
    let config;
    try { config = JSON.parse(readFileSync(resolve(caminhoDaConfig), 'utf8')); } catch (erro) { recusar(`--config '${caminhoDaConfig}' não se lê como JSON: ${erro.message}`); }
    const soMedidas = lido.bandeira('so-medidas');
    if (lido.bandeira('json') && !soMedidas) recusar('--json só vale com --so-medidas; a comparação de imagem não tem saída em JSON.');
    if (soMedidas) {
      if (lido.opcao('saida') || lido.opcao('sobreposto')) recusar('--so-medidas não grava imagem; tire --saida e --sobreposto, ou tire --so-medidas.');
      const r = medirSemImagem({ config, foto: lido.opcao('foto') });
      return { codigo: 0, stdout: lido.bandeira('json') ? `${JSON.stringify(r, null, 2)}\n` : `${relatoDeMedidas(r)}\n`, stderr: '' };
    }
    const r = await compararLado({ peca: lido.posicional, config, foto: lido.opcao('foto'), saida: lido.opcao('saida'), sobreposto: lido.opcao('sobreposto') }, { logger, ...injetar });
    const m = r.medidas;
    const linhas = [
      `comparação: ${r.saida}`,
      ...(r.sobreposto ? [`sobreposição: ${r.sobreposto}`] : []),
      `imagem: ${m.tamanho.join(' x ')} px; janela de cada metade: ${m.janela.join(' x ')} px`,
      `escala do modelo: ${m.escala.toFixed(4)} (deslocamento ${m.deslocamento.join(', ')} px); diferença de ângulo entre as réguas: ${m.diferencaDeAnguloGraus} graus`,
      ...m.pontos.map((p, i) => `  ${i + 1} ${p.nome}: referência ${p.referencia ? p.referencia.map((v) => v.toFixed(1)).join(', ') : '-'}; modelo ${p.modelo ? p.modelo.map((v) => v.toFixed(1)).join(', ') : '-'}`),
      ...(r.nomeadas ? [relatoDeMedidas(r.nomeadas)] : []),
    ];
    return { codigo: 0, stdout: `${linhas.join('\n')}\n`, stderr: '' };
  } catch (erro) {
    return { codigo: erro instanceof ErroDeComparacao || erro instanceof ErroDeMedida || /argumento|opção|bandeira/i.test(erro.message) ? 2 : 1, stdout: '', stderr: `comparar-lado: ${erro.message}\n` };
  }
}

const executadoComoCLI = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (executadoComoCLI) {
  const argv = process.argv.slice(2);
  const fechar = iniciarRegistro('comparar-lado', argv.find((a) => !a.startsWith('-')));
  const r = await comoCLI(argv);
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  fechar({ codigo: r.codigo, prometeu: [], medidas: null, erro: r.codigo ? r.stderr.trim() : null });
  process.exit(r.codigo);
}
