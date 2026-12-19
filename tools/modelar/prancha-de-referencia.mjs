#!/usr/bin/env node
/* prancha-de-referencia.mjs — a prancha modelo e foto: a vista da peça (ou de uma parte isolada) ao lado da foto de referência, as
 * duas na mesma escala em mm, com um comando.
 *
 * POR QUE EXISTE. Na sessão da bicicleta (plano de comparar com a referência, 2026-11-16) a prancha era refeita à mão a cada rodada:
 * 163 scripts de imagem recortando, escalando e colando, e foi neles que entraram a régua da foto frontal errada, o contorno do selim
 * invertido e a escala diferente entre as metades de uma prancha do pedal. Aqui a escala de cada metade é medida, e não estimada: a do
 * modelo vem da câmera ortográfica da bancada (três pontos em mm projetados no quadro da vista), e a da foto vem da régua declarada,
 * uma medida conhecida da foto em px e em mm.
 *
 * COMO. A bancada captura a vista em memória, em projeção ortográfica, com a parte isolada e enquadrada (`--parte`) ou com a peça
 * enquadrada inteira. A prancha é montada no Chromium sem WebGL, que lê jpg, webp e png sem conversão (decisão da fatia 1, com a medida
 * no README da pasta do plano no banco de provas): a página decodifica as imagens, mede a extensão do que não é fundo e desenha o
 * plano que `disporPrancha` monta em Node; só o PNG volta, em base64. Toda a geometria da prancha (escala comum, recortes, réguas,
 * rótulos) é das funções puras deste módulo, testadas sem navegador.
 *
 * O QUE NÃO FAZ, de propósito: medir a foto. A extensão que ela relata é a do que difere do fundo dentro da região pedida, e serve à
 * leitura e ao enquadramento; a medição livre na foto (máscara por cor, varredura por linha, o trecho escolhido) continua por script,
 * e a régua e a região daqui são os parâmetros que ele pode reaproveitar.
 *
 * Uso: node tools/modelar/prancha-de-referencia.mjs <peça> --foto=<arquivo> --regua=<medida> [opções]; `--ajuda` lista as opções. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lerArgumentos } from './argumentos.mjs';
import { verificarCaminhoConfinado } from './caminho-confinado.mjs';
import { iniciarRegistro } from './diario.mjs';
import { eixosDaVistaDaBancada, eixosMedidosNaImagem, ladoDaVistaDaBancada } from './lados-das-vistas.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../..');
const OUT = join(REPO, 'tools/bancadas/out');
/* O tamanho da captura da vista. Com 1280 por 720 os dois pedais enquadrados saíam a 1,4 px/mm e a prancha os ampliava; com 1920 por
   1080 o selim sai a 3,5 px/mm e os pedais a 2, perto da escala comum que a prancha escolhe para eles. */
export const RESOLUCAO_DA_CAPTURA = '1920x1080';

/* As vistas em que a câmera ortográfica olha ao longo de um eixo: nelas a escala em px por mm é uma só no quadro inteiro. */
export const VISTAS_DA_PRANCHA = Object.freeze(['direita', 'esquerda', 'frontal', 'traseira', 'superior', 'inferior']);
export const DISPOSICOES = Object.freeze(['lado', 'sobreposto']);
/* Separa os valores de `--foto`, `--regua`, `--regiao` quando há mais de uma vista (a vírgula já é das coordenadas). */
export const SEPARADOR_POR_VISTA = ';';
/* Os pontos projetados para a escala do modelo: a origem e 100 mm em cada eixo do referencial da peça. */
const PASSO_DA_ESCALA_MM = 100;
export const PONTOS_DA_ESCALA = Object.freeze([[0, 0, 0], [PASSO_DA_ESCALA_MM, 0, 0], [0, PASSO_DA_ESCALA_MM, 0], [0, 0, PASSO_DA_ESCALA_MM]]);
/* A diferença, por canal de 0 a 255, a partir da qual um pixel deixa de ser fundo. O fundo da bancada sem interface é liso; o da foto
   de produto é quase branco, com ruído de compressão de poucos níveis (medido no jpg da bicicleta: até 9 por canal entre decodificadores). */
export const LIMIAR_DO_FUNDO = 24;
/* A folga em volta da extensão, em fração da maior dimensão dela, nos recortes por extensão. */
export const FOLGA_DA_EXTENSAO = 0.08;
/* A altura de desenho de cada linha da prancha e a largura máxima dela, em px; a escala comum é a maior que respeita as duas. */
export const ALTURA_DA_LINHA = 460;
export const LARGURA_MAXIMA = 2400;
const MARGEM = 24;
const ESPACO = 36;
const ALTURA_DO_TITULO = 30;
const ALTURA_DO_ROTULO = 40;
const ALTURA_DA_REGUA = 30;
const LARGURA_DA_REGUA = 46;
const COR_DO_MODELO = '#1f6fb2';
const COR_DA_FOTO = '#c4561b';

export class ErroDePrancha extends Error {}
const recusar = (mensagem) => { throw new ErroDePrancha(mensagem); };

/** `--regua`: uma medida da foto em px e em mm, como `<px>=<mm>` ou pelos dois pontos `x0,y0,x1,y1=<mm>`. */
export function lerRegua(texto) {
  const bruto = String(texto ?? '').trim();
  const casado = /^([^=]+)=([^=]+)$/.exec(bruto);
  const forma = 'escreva <px>=<mm> (ex.: 649=670) ou os dois pontos da medida na foto, x0,y0,x1,y1=<mm> (ex.: 1162,738,1811,738=670)';
  if (!casado) recusar(`--regua '${bruto}' não se lê: ${forma}.`);
  const mm = Number(casado[2]);
  if (!(mm > 0)) recusar(`--regua '${bruto}': a medida em mm precisa ser maior que zero; ${forma}.`);
  const numeros = casado[1].split(',').map((n) => Number(n.trim()));
  if (numeros.some((n) => !Number.isFinite(n))) recusar(`--regua '${bruto}': há número que não se lê; ${forma}.`);
  let px;
  let pontos = null;
  if (numeros.length === 1) px = numeros[0];
  else if (numeros.length === 4) { pontos = numeros; px = Math.hypot(numeros[2] - numeros[0], numeros[3] - numeros[1]); }
  else recusar(`--regua '${bruto}': veio ${numeros.length} número(s) antes do '='; ${forma}.`);
  if (!(px > 0)) recusar(`--regua '${bruto}': a medida em px precisa ser maior que zero; ${forma}.`);
  return { px, mm, pxPorMm: px / mm, ...(pontos ? { pontos } : {}) };
}

/** `--regiao`: a caixa em px da foto, `x0,y0,x1,y1` (dois cantos opostos), ou `auto` pela extensão do que não é fundo. */
export function lerRegiao(texto) {
  const bruto = String(texto ?? 'auto').trim();
  if (bruto === 'auto') return null;
  const numeros = bruto.split(',').map((n) => Number(n.trim()));
  if (numeros.length !== 4 || numeros.some((n) => !Number.isFinite(n))) {
    recusar(`--regiao '${bruto}' não se lê: escreva auto, ou x0,y0,x1,y1 em px da foto (dois cantos opostos, ex.: 560,110,860,240).`);
  }
  const [x0, x1] = [Math.round(Math.min(numeros[0], numeros[2])), Math.round(Math.max(numeros[0], numeros[2]))];
  const [y0, y1] = [Math.round(Math.min(numeros[1], numeros[3])), Math.round(Math.max(numeros[1], numeros[3]))];
  if (x1 - x0 < 2 || y1 - y0 < 2) recusar(`--regiao '${bruto}' tem ${x1 - x0} por ${y1 - y0} px; a caixa precisa de pelo menos 2 px de cada lado.`);
  return [x0, y0, x1, y1];
}

/** Um valor por vista: o texto separado por ';' com um item (vale para todas) ou um por vista, na ordem de `--vistas`. */
export function porVista(texto, vistas, nome) {
  if (texto === undefined || texto === null) return vistas.map(() => null);
  const itens = String(texto).split(SEPARADOR_POR_VISTA).map((s) => s.trim());
  if (itens.length === 1) return vistas.map(() => itens[0]);
  if (itens.length !== vistas.length) {
    recusar(`--${nome} tem ${itens.length} valores separados por '${SEPARADOR_POR_VISTA}' e --vistas tem ${vistas.length} (${vistas.join(', ')}); dê um valor só, que vale para todas, ou um por vista, na mesma ordem.`);
  }
  return itens;
}

/** As vistas da prancha: só as ortográficas de eixo, sem repetição. */
export function lerVistas(texto) {
  const vistas = String(texto ?? 'direita').split(',').map((s) => s.trim()).filter(Boolean);
  if (!vistas.length) recusar('--vistas veio vazia.');
  for (const v of vistas) {
    if (!VISTAS_DA_PRANCHA.includes(v)) recusar(`--vistas: '${v}' não serve à prancha; ela pede uma vista ortográfica de eixo, em que a escala é uma só no quadro: ${VISTAS_DA_PRANCHA.join(', ')}.`);
  }
  if (new Set(vistas).size !== vistas.length) recusar(`--vistas repete vista: ${vistas.join(', ')}.`);
  return vistas;
}

/**
 * A escala do modelo numa vista, em px da imagem gravada por mm do referencial da peça, pela projeção de `PONTOS_DA_ESCALA`
 * (`projecaoMm` da bancada, em px do quadro CSS) e pela largura da imagem gravada. Na vista ortográfica de eixo, dois dos três eixos
 * ficam no plano da imagem com o mesmo comprimento e o terceiro some; uma vista em que isso não vale é recusada.
 */
export function escalaDaVista(projecaoMm, larguraDaImagem) {
  if (!projecaoMm?.pixels || projecaoMm.pixels.length !== 4 || !projecaoMm.quadro) recusar('a bancada não devolveu a projeção dos pontos da escala nesta vista.');
  const fator = larguraDaImagem / projecaoMm.quadro[0];
  const [o, ...eixos] = projecaoMm.pixels;
  const comprimentos = eixos.map((p) => Math.hypot(p[0] - o[0], p[1] - o[1]) * fator / PASSO_DA_ESCALA_MM).sort((a, b) => a - b);
  const [menor, meio, maior] = comprimentos;
  if (!(maior > 0) || menor > maior * 0.02 || Math.abs(meio - maior) > maior * 0.02) {
    recusar(`a vista não é ortográfica de eixo: os três eixos projetam ${comprimentos.map((c) => c.toFixed(3)).join(', ')} px/mm, e a prancha pede dois iguais e um nulo.`);
  }
  return maior;
}

/* ---------- O que roda também na página (autossuficiente: vai como texto para o navegador) ---------- */

/** A cor do fundo de uma caixa da imagem RGBA: a mais comum na borda da caixa, quantizada em 16 níveis por canal e devolvida pela média do grupo. */
export function fundoDaCaixa(dados, largura, caixa) {
  const [x0, y0, x1, y1] = caixa;
  const grupos = new Map();
  const somar = (x, y) => {
    const i = (y * largura + x) * 4;
    const chave = ((dados[i] >> 4) << 8) | ((dados[i + 1] >> 4) << 4) | (dados[i + 2] >> 4);
    const g = grupos.get(chave) ?? { n: 0, r: 0, g: 0, b: 0 };
    g.n += 1; g.r += dados[i]; g.g += dados[i + 1]; g.b += dados[i + 2];
    grupos.set(chave, g);
  };
  for (let x = x0; x < x1; x++) { somar(x, y0); somar(x, y1 - 1); }
  for (let y = y0 + 1; y < y1 - 1; y++) { somar(x0, y); somar(x1 - 1, y); }
  let melhor = null;
  for (const [chave, g] of grupos) if (!melhor || g.n > melhor.n || (g.n === melhor.n && chave < melhor.chave)) melhor = { ...g, chave };
  return [Math.round(melhor.r / melhor.n), Math.round(melhor.g / melhor.n), Math.round(melhor.b / melhor.n)];
}

/** A extensão do que difere do fundo dentro da caixa, `[x0, y0, x1, y1]` em px (fim exclusivo), ou null se só há fundo. */
export function extensaoNaImagem(dados, largura, caixa, fundo, limiar) {
  const [cx0, cy0, cx1, cy1] = caixa;
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (let y = cy0; y < cy1; y++) {
    for (let x = cx0; x < cx1; x++) {
      const i = (y * largura + x) * 4;
      if (dados[i + 3] === 0) continue;
      const d = Math.max(Math.abs(dados[i] - fundo[0]), Math.abs(dados[i + 1] - fundo[1]), Math.abs(dados[i + 2] - fundo[2]));
      if (d > limiar) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  return x1 < x0 ? null : [x0, y0, x1 + 1, y1 + 1];
}

/* Fase 1, na página: decodifica as imagens (guardadas em `window.__prancha` para a fase 2) e mede fundo e extensão de cada uma. */
async function carregarEMedirNaPagina({ modelos, fotos, limiar }) {
  /* o SVG não decodifica por blob no createImageBitmap do Chromium; passa pelo elemento de imagem, que o rasteriza no tamanho do desenho */
  const ler = async (url) => {
    if (!url.startsWith('data:image/svg+xml')) return createImageBitmap(await (await fetch(url)).blob());
    const img = new Image();
    img.src = url;
    await img.decode();
    return createImageBitmap(img);
  };
  const pixels = (bm) => {
    const c = new OffscreenCanvas(bm.width, bm.height);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(bm, 0, 0);
    return g.getImageData(0, 0, bm.width, bm.height).data;
  };
  const guardadas = { modelos: [], fotos: [] };
  const medir = async (url, regiao) => {
    const bm = await ler(url);
    const dados = pixels(bm);
    const inteira = [0, 0, bm.width, bm.height];
    const caixa = regiao ? [Math.max(0, regiao[0]), Math.max(0, regiao[1]), Math.min(bm.width, regiao[2]), Math.min(bm.height, regiao[3])] : inteira;
    const fora = !(caixa[2] - caixa[0] >= 2 && caixa[3] - caixa[1] >= 2);
    const fundo = fora ? null : window.fundoDaCaixa(dados, bm.width, caixa);
    const extensao = fora ? null : window.extensaoNaImagem(dados, bm.width, caixa, fundo, limiar);
    return { bm, medida: { largura: bm.width, altura: bm.height, fundo, extensao, fora } };
  };
  const resposta = { modelos: [], fotos: [] };
  for (const url of modelos) { const { bm, medida } = await medir(url, null); guardadas.modelos.push(bm); resposta.modelos.push(medida); }
  for (const { url, regiao } of fotos) { const { bm, medida } = await medir(url, regiao); guardadas.fotos.push(bm); resposta.fotos.push(medida); }
  window.__prancha = guardadas;
  return resposta;
}

/** O limite abaixo do qual a silhueta do modelo, posta sobre o desenho pelas coordenadas, é dita fora dele: o lado ou o giro declarados podem estar errados. */
export const LIMITE_DA_COBERTURA = 0.85;
/** Abaixo desta fração da imagem do desenho dentro do contorno, o contorno é dito aberto: um carro fechado ocupa bem mais. */
export const LIMITE_DO_INTERIOR = 0.08;

/* Fase 3, na página: a fração dos pixels do modelo que caem dentro do contorno do desenho. O "dentro" é o que a água não alcança vindo da
   borda da imagem do desenho, com os traços engrossados de 1 px para fechar frestas; a imagem do desenho é reduzida à metade. */
async function medirCoberturaNaPagina({ linhas, limiar }) {
  const S = 0.5;
  const resposta = [];
  for (const l of linhas) {
    const bm = window.__prancha.fotos[l.indice];
    const w = Math.ceil(bm.width * S); const h = Math.ceil(bm.height * S);
    const cv = new OffscreenCanvas(w, h);
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(bm, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const tinta = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] === 0) continue;
      if (Math.max(Math.abs(d[i * 4] - l.fundoDesenho[0]), Math.abs(d[i * 4 + 1] - l.fundoDesenho[1]), Math.abs(d[i * 4 + 2] - l.fundoDesenho[2])) > limiar) tinta[i] = 1;
    }
    const grossa = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!tinta[y * w + x]) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; const yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) grossa[yy * w + xx] = 1; }
    }
    const fora = new Uint8Array(w * h);
    const pilha = [];
    const semear = (x, y) => { const i = y * w + x; if (!grossa[i] && !fora[i]) { fora[i] = 1; pilha.push(i); } };
    for (let x = 0; x < w; x++) { semear(x, 0); semear(x, h - 1); }
    for (let y = 0; y < h; y++) { semear(0, y); semear(w - 1, y); }
    while (pilha.length) {
      const i = pilha.pop(); const x = i % w; const y = (i - x) / w;
      if (x > 0) semear(x - 1, y); if (x < w - 1) semear(x + 1, y); if (y > 0) semear(x, y - 1); if (y < h - 1) semear(x, y + 1);
    }
    const mm = window.__prancha.modelos[l.indice];
    const cm = new OffscreenCanvas(mm.width, mm.height);
    const gm = cm.getContext('2d', { willReadFrequently: true });
    gm.drawImage(mm, 0, 0);
    const dm = gm.getImageData(0, 0, mm.width, mm.height).data;
    let total = 0; let dentro = 0;
    for (let y = 0; y < mm.height; y += 2) for (let x = 0; x < mm.width; x += 2) {
      const i = (y * mm.width + x) * 4;
      if (dm[i + 3] === 0 || Math.max(Math.abs(dm[i] - l.fundoModelo[0]), Math.abs(dm[i + 1] - l.fundoModelo[1]), Math.abs(dm[i + 2] - l.fundoModelo[2])) <= limiar) continue;
      total += 1;
      const hmm = (x - l.origemModelo[0]) / l.kModelo; const vmm = (l.origemModelo[1] - y) / l.kModelo;
      const px = Math.round((l.origemDesenho[0] + hmm * l.kDesenho) * S); const py = Math.round((l.origemDesenho[1] - vmm * l.kDesenho) * S);
      if (px >= 0 && py >= 0 && px < w && py < h && !fora[py * w + px]) dentro += 1;
    }
    let interior = 0;
    for (let i = 0; i < w * h; i++) if (!fora[i]) interior += 1;
    resposta.push({ total, dentro, interior: interior / (w * h) });
  }
  return resposta;
}

/* Fase 2, na página: executa o plano de desenho de `disporPrancha` e devolve o PNG em base64. */
async function desenharNaPagina(plano) {
  const c = new OffscreenCanvas(plano.largura, plano.altura);
  const g = c.getContext('2d');
  g.fillStyle = plano.fundo;
  g.fillRect(0, 0, plano.largura, plano.altura);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  for (const op of plano.operacoes) {
    g.save();
    if (op.tipo === 'imagem') {
      const bm = window.__prancha[op.fonte][op.indice];
      g.globalAlpha = op.alfa ?? 1;
      g.beginPath();
      g.rect(op.destino[0], op.destino[1], op.destino[2], op.destino[3]);
      g.clip();
      const [sx, sy, sw, sh] = op.recorte;
      const [dx, dy, dw, dh] = op.destino;
      if (op.espelhar) { g.translate(dx + dw, dy); g.scale(-1, 1); g.drawImage(bm, sx, sy, sw, sh, 0, 0, dw, dh); }
      else g.drawImage(bm, sx, sy, sw, sh, dx, dy, dw, dh);
    } else if (op.tipo === 'retangulo') {
      if (op.preencher) { g.fillStyle = op.preencher; g.fillRect(...op.caixa); }
      if (op.cor) {
        g.strokeStyle = op.cor; g.lineWidth = op.espessura ?? 1;
        if (op.tracejado) g.setLineDash(op.tracejado);
        g.strokeRect(...op.caixa);
      }
    } else if (op.tipo === 'linha') {
      g.strokeStyle = op.cor; g.lineWidth = op.espessura ?? 1;
      g.beginPath(); g.moveTo(op.de[0], op.de[1]); g.lineTo(op.ate[0], op.ate[1]); g.stroke();
    } else if (op.tipo === 'caminho') {
      g.beginPath();
      g.rect(op.recorte[0], op.recorte[1], op.recorte[2], op.recorte[3]);
      g.clip();
      g.strokeStyle = op.cor; g.lineWidth = op.espessura ?? 2; g.lineJoin = 'round';
      if (op.tracejado) g.setLineDash(op.tracejado);
      g.beginPath();
      op.pontos.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
      if (op.fechado) g.closePath();
      g.stroke();
    } else if (op.tipo === 'texto') {
      g.fillStyle = op.cor ?? '#222';
      g.font = `${op.peso ?? 'normal'} ${op.tamanho ?? 14}px sans-serif`;
      g.textAlign = op.alinhar ?? 'left';
      g.textBaseline = op.base ?? 'alphabetic';
      g.fillText(op.texto, op.em[0], op.em[1]);
    }
    g.restore();
  }
  const blob = await c.convertToBlob({ type: 'image/png' });
  const u8 = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
}

/* ---------- O plano da prancha, em Node ---------- */

const mm1 = (v) => (Math.round(v * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const casa = (v, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** O recorte a mostrar: a caixa pedida, ou a extensão com folga, limitada à imagem. */
export function recorteComFolga(extensao, largura, altura, folga = FOLGA_DA_EXTENSAO) {
  const [x0, y0, x1, y1] = extensao;
  const f = Math.round(Math.max(x1 - x0, y1 - y0) * folga);
  return [Math.max(0, x0 - f), Math.max(0, y0 - f), Math.min(largura, x1 + f), Math.min(altura, y1 + f)];
}

/** O passo das marcas da régua, em mm: o menor da série 1-2-5 cujas marcas ficam a pelo menos `minimoPx` uma da outra. */
export function passoDaRegua(pxPorMm, minimoPx = 34) {
  for (let ordem = 1; ordem < 1e6; ordem *= 10) {
    for (const m of [1, 2, 5]) if (m * ordem * pxPorMm >= minimoPx) return m * ordem;
  }
  return 1e6;
}

/* As marcas de uma régua em mm ao longo de um lado do painel, com o zero no início da extensão. */
function reguaDoPainel(ops, { painel, zeroX, zeroY, comprimentoX, comprimentoY, escala, cor, minimoX = 0, minimoY = 0 }) {
  const passo = passoDaRegua(escala);
  const [px, py, pw, ph] = painel;
  const yBase = py + ph + 4;
  ops.push({ tipo: 'linha', de: [px, yBase], ate: [px + pw, yBase], cor: '#999' });
  for (let mm = Math.ceil(minimoX / passo - 1e-9) * passo; mm <= comprimentoX + 1e-9; mm += passo) {
    const x = zeroX + mm * escala;
    if (x < px - 0.5 || x > px + pw + 0.5) continue;
    ops.push({ tipo: 'linha', de: [x, yBase], ate: [x, yBase + 8], cor });
    ops.push({ tipo: 'texto', texto: `${mm}`, em: [x, yBase + 21], tamanho: 12, alinhar: 'center', cor: '#444' });
  }
  const xBase = px - 4;
  ops.push({ tipo: 'linha', de: [xBase, py], ate: [xBase, py + ph], cor: '#999' });
  for (let mm = Math.ceil(minimoY / passo - 1e-9) * passo; mm <= comprimentoY + 1e-9; mm += passo) {
    const y = zeroY - mm * escala;
    if (y < py - 0.5 || y > py + ph + 0.5) continue;
    ops.push({ tipo: 'linha', de: [xBase - 8, y], ate: [xBase, y], cor });
    ops.push({ tipo: 'texto', texto: `${mm}`, em: [xBase - 11, y], tamanho: 12, alinhar: 'right', base: 'middle', cor: '#444' });
  }
  return passo;
}

/**
 * Monta o plano de desenho da prancha a partir das medidas: uma linha por vista, com a escala comum (px da prancha por mm) a maior que
 * cabe em `alturaDaLinha` e em `larguraMaxima`. `linhas[i]` traz:
 * - `vista`, e `modelo`: `{ largura, altura, extensao, pxPorMm, eixos? }` da imagem da bancada, com `eixos` como `eixosDaVista` os dá;
 * - `foto`: `{ nome, largura, altura, regiao (caixa pedida ou null), extensao, pxPorMm, espelhar, regua }`.
 * Devolve `{ largura, altura, fundo, operacoes, escala, linhas }`, e `linhas` traz as medidas em mm que vão também para o JSON.
 */
export function disporPrancha({ titulo, linhas, disposicao = 'lado', alturaDaLinha = ALTURA_DA_LINHA, larguraMaxima = LARGURA_MAXIMA, rotulo = 'foto' }) {
  if (!DISPOSICOES.includes(disposicao)) recusar(`--disposicao '${disposicao}' não existe; use ${DISPOSICOES.join(' ou ')}.`);
  /* o que cada painel mostra, em px da imagem de origem e em mm */
  const medidas = linhas.map((l) => {
    if (!l.modelo.extensao) recusar(`a vista ${l.vista} do modelo saiu só com fundo: a parte não aparece nela.`);
    if (!l.foto.extensao) recusar(`a foto ${l.foto.nome} não tem nada além do fundo na região ${l.foto.regiao ? l.foto.regiao.join(',') : 'inteira'}.`);
    /* pelas coordenadas, as duas metades são recortadas pela mesma caixa em mm (`alinhamento.caixaMm`: h mín, v mín, h máx, v máx, com h para a direita e v para cima) */
    const pelaCaixa = (o, k, largura, altura) => {
      const [h0, v0, h1, v1] = l.alinhamento.caixaMm;
      return [Math.max(0, Math.round(o[0] + h0 * k)), Math.max(0, Math.round(o[1] - v1 * k)), Math.min(largura, Math.round(o[0] + h1 * k)), Math.min(altura, Math.round(o[1] - v0 * k))];
    };
    const coord = l.alinhamento?.tipo === 'coordenadas' && l.alinhamento.caixaMm && l.modelo.origemPx && l.foto.origemPx && !l.foto.espelhar;
    const recM = coord ? pelaCaixa(l.modelo.origemPx, l.modelo.pxPorMm, l.modelo.largura, l.modelo.altura) : recorteComFolga(l.modelo.extensao, l.modelo.largura, l.modelo.altura);
    const recF = coord ? pelaCaixa(l.foto.origemPx, l.foto.pxPorMm, l.foto.largura, l.foto.altura) : l.foto.regiao
      ? [Math.max(0, l.foto.regiao[0]), Math.max(0, l.foto.regiao[1]), Math.min(l.foto.largura, l.foto.regiao[2]), Math.min(l.foto.altura, l.foto.regiao[3])]
      : recorteComFolga(l.foto.extensao, l.foto.largura, l.foto.altura);
    const emMm = (caixa, k) => [(caixa[2] - caixa[0]) / k, (caixa[3] - caixa[1]) / k];
    return {
      recM, recF, coord,
      recMmm: emMm(recM, l.modelo.pxPorMm), recFmm: emMm(recF, l.foto.pxPorMm),
      extMmm: emMm(l.modelo.extensao, l.modelo.pxPorMm), extFmm: emMm(l.foto.extensao, l.foto.pxPorMm),
    };
  });
  /* em `sobreposto` o painel é a união dos dois recortes, alinhados pelo centro das extensões */
  const uniao = medidas.map((m, i) => {
    const l = linhas[i];
    const centro = (ext, k) => [(ext[0] + ext[2]) / 2 / k, (ext[1] + ext[3]) / 2 / k];
    /* pelas coordenadas, o ponto comum é a origem do referencial em mm, que cada imagem declara em px (`origemPx`); sem elas, o centro */
    const porCoordenadas = l.alinhamento?.tipo === 'coordenadas' && l.modelo.origemPx && l.foto.origemPx;
    const [cmx, cmy] = porCoordenadas ? [l.modelo.origemPx[0] / l.modelo.pxPorMm, l.modelo.origemPx[1] / l.modelo.pxPorMm] : centro(l.modelo.extensao, l.modelo.pxPorMm);
    const fx = porCoordenadas ? (l.foto.espelhar ? l.foto.largura - l.foto.origemPx[0] : l.foto.origemPx[0]) / l.foto.pxPorMm
      : l.foto.espelhar ? (l.foto.largura - (l.foto.extensao[0] + l.foto.extensao[2]) / 2) / l.foto.pxPorMm : (l.foto.extensao[0] + l.foto.extensao[2]) / 2 / l.foto.pxPorMm;
    const fy = porCoordenadas ? l.foto.origemPx[1] / l.foto.pxPorMm : (l.foto.extensao[1] + l.foto.extensao[3]) / 2 / l.foto.pxPorMm;
    /* as caixas em mm relativas ao centro da extensão de cada uma */
    const caixaM = [m.recM[0] / l.modelo.pxPorMm - cmx, m.recM[1] / l.modelo.pxPorMm - cmy, m.recM[2] / l.modelo.pxPorMm - cmx, m.recM[3] / l.modelo.pxPorMm - cmy];
    const fX0 = l.foto.espelhar ? (l.foto.largura - m.recF[2]) : m.recF[0];
    const fX1 = l.foto.espelhar ? (l.foto.largura - m.recF[0]) : m.recF[2];
    const caixaF = [fX0 / l.foto.pxPorMm - fx, m.recF[1] / l.foto.pxPorMm - fy, fX1 / l.foto.pxPorMm - fx, m.recF[3] / l.foto.pxPorMm - fy];
    const u = [Math.min(caixaM[0], caixaF[0]), Math.min(caixaM[1], caixaF[1]), Math.max(caixaM[2], caixaF[2]), Math.max(caixaM[3], caixaF[3])];
    /* as extensões do que não é fundo, no mesmo referencial das caixas */
    const extM = [l.modelo.extensao[0] / l.modelo.pxPorMm - cmx, l.modelo.extensao[1] / l.modelo.pxPorMm - cmy, l.modelo.extensao[2] / l.modelo.pxPorMm - cmx, l.modelo.extensao[3] / l.modelo.pxPorMm - cmy];
    const eF = l.foto.extensao;
    const extF = [(l.foto.espelhar ? l.foto.largura - eF[2] : eF[0]) / l.foto.pxPorMm - fx, eF[1] / l.foto.pxPorMm - fy, (l.foto.espelhar ? l.foto.largura - eF[0] : eF[2]) / l.foto.pxPorMm - fx, eF[3] / l.foto.pxPorMm - fy];
    return { caixaM, caixaF, u, extM, extF, porCoordenadas: Boolean(porCoordenadas) };
  });
  const larguraDaLinhaMm = (i) => (disposicao === 'lado'
    ? medidas[i].recMmm[0] + medidas[i].recFmm[0]
    : uniao[i].u[2] - uniao[i].u[0]);
  const paineis = disposicao === 'lado' ? 2 : 1;
  const alturaMm = Math.max(...medidas.map((m, i) => (disposicao === 'lado' ? Math.max(m.recMmm[1], m.recFmm[1]) : uniao[i].u[3] - uniao[i].u[1])));
  const sobraLargura = larguraMaxima - 2 * MARGEM - paineis * LARGURA_DA_REGUA - (paineis - 1) * ESPACO;
  const escala = Math.min(alturaDaLinha / alturaMm, ...linhas.map((_, i) => sobraLargura / larguraDaLinhaMm(i)));

  const ops = [];
  let y = MARGEM;
  ops.push({ tipo: 'texto', texto: titulo, em: [MARGEM, y + 18], tamanho: 18, peso: 'bold' });
  ops.push({ tipo: 'texto', texto: `mesma escala nas duas metades: ${casa(escala)} px da prancha por mm; ${medidas.some((m) => m.coord) ? 'régua em mm do referencial do objeto, com o zero na origem (as duas metades recortadas pela mesma caixa em mm)' : 'régua em mm, com o zero no canto de baixo à esquerda da extensão (caixa tracejada)'}`, em: [MARGEM, y + ALTURA_DO_TITULO + 12], tamanho: 13, cor: '#555' });
  y += ALTURA_DO_TITULO + 24;
  let largura = Math.ceil(MARGEM + larguraDoTexto('mesma escala nas duas metades: 0,00 px da prancha por mm; régua em mm, com o zero no canto de baixo à esquerda da extensão (caixa tracejada)', 13) + MARGEM);
  const relato = [];
  for (const [i, l] of linhas.entries()) {
    const m = medidas[i];
    const alturaDaLinhaPx = Math.round((disposicao === 'lado' ? Math.max(m.recMmm[1], m.recFmm[1]) : uniao[i].u[3] - uniao[i].u[1]) * escala);
    /* a frase de lado do modelo vai numa terceira linha do rótulo */
    const fraseDosEixos = l.modelo.eixos ? `eixos do modelo: ${l.modelo.eixos.frase}` : null;
    const topo = y + ALTURA_DO_ROTULO + (fraseDosEixos ? 17 : 0);
    const fotoTexto = `${rotulo} ${l.foto.nome}${l.foto.espelhar ? ' (espelhada)' : ''}, régua ${mm1(l.foto.regua.mm)} mm = ${mm1(l.foto.regua.px)} px`;
    const linhaRelato = {
      vista: l.vista,
      alinhamento: uniao[i].porCoordenadas ? { tipo: 'coordenadas', caixaMm: l.alinhamento.caixaMm, ...(l.alinhamento.cobertura !== undefined ? { cobertura: l.alinhamento.cobertura } : {}), ...(l.alinhamento.contornoAberto ? { contornoAberto: true } : {}) } : { tipo: 'centro', ...(l.alinhamento?.motivo ? { motivo: l.alinhamento.motivo } : {}) },
      modelo: { pxPorMm: l.modelo.pxPorMm, extensaoPx: l.modelo.extensao, extensaoMm: m.extMmm.map((v) => Number(v.toFixed(1))), ...(l.modelo.eixos ? { eixos: l.modelo.eixos } : {}) },
      foto: {
        nome: l.foto.nome, espelhada: Boolean(l.foto.espelhar), pxPorMm: l.foto.pxPorMm, regiaoPx: l.foto.regiao ?? 'auto',
        extensaoPx: l.foto.extensao, extensaoMm: m.extFmm.map((v) => Number(v.toFixed(1))),
      },
    };
    if (disposicao === 'lado') {
      let x = MARGEM + LARGURA_DA_REGUA;
      const desenhar = ({ fonte, rec, k, ext, espelhar, larguraFonte, cor, rotulo, origem = null }) => {
        const w = Math.round((rec[2] - rec[0]) / k * escala);
        const h = Math.round((rec[3] - rec[1]) / k * escala);
        const dy = topo + Math.round((alturaDaLinhaPx - h) / 2);
        const painel = [x, dy, w, h];
        ops.push({ tipo: 'texto', texto: rotulo[0], em: [x, y + 16], tamanho: 14, peso: 'bold', cor });
        ops.push({ tipo: 'texto', texto: rotulo[1], em: [x, y + 33], tamanho: 12, cor: '#444' });
        largura = Math.max(largura, x + larguraDoTexto(rotulo[0], 14) * 1.1 + MARGEM, x + larguraDoTexto(rotulo[1], 12) + MARGEM);
        if (rotulo[2]) ops.push({ tipo: 'texto', texto: rotulo[2], em: [x, y + 50], tamanho: 12, cor, eixos: true });
        ops.push({ tipo: 'retangulo', caixa: painel, preencher: '#ffffff' });
        ops.push({ tipo: 'imagem', fonte, indice: i, recorte: [rec[0], rec[1], rec[2] - rec[0], rec[3] - rec[1]], destino: painel, espelhar });
        ops.push({ tipo: 'retangulo', caixa: painel, cor: '#bbb' });
        /* a extensão na prancha, com o espelho aplicado */
        const ex0 = espelhar ? rec[2] - ext[2] : ext[0] - rec[0];
        const ex1 = espelhar ? rec[2] - ext[0] : ext[2] - rec[0];
        const caixaExt = [x + ex0 / k * escala, dy + (ext[1] - rec[1]) / k * escala, (ex1 - ex0) / k * escala, (ext[3] - ext[1]) / k * escala];
        ops.push({ tipo: 'retangulo', caixa: caixaExt.map((v) => Math.round(v * 2) / 2), cor, tracejado: [5, 4] });
        if (origem) {
          /* a régua em mm do referencial: o zero na origem do objeto, que cai a (origem - recorte) px do canto do painel */
          const hEsq = (rec[0] - origem[0]) / k; const vTopo = (origem[1] - rec[1]) / k;
          reguaDoPainel(ops, { painel, zeroX: x - hEsq * escala, zeroY: dy + vTopo * escala, comprimentoX: (rec[2] - origem[0]) / k, comprimentoY: vTopo, minimoX: hEsq, minimoY: (origem[1] - rec[3]) / k, escala, cor });
        } else reguaDoPainel(ops, { painel, zeroX: caixaExt[0], zeroY: caixaExt[1] + caixaExt[3], comprimentoX: (rec[2] - rec[0]) / k, comprimentoY: (rec[3] - rec[1]) / k, escala, cor });
        x += w + ESPACO + LARGURA_DA_REGUA;
        void larguraFonte;
      };
      desenhar({
        fonte: 'modelos', rec: m.recM, k: l.modelo.pxPorMm, ext: l.modelo.extensao, espelhar: false, cor: COR_DO_MODELO, origem: m.coord ? l.modelo.origemPx : null,
        rotulo: [`modelo, vista ${l.vista} (ortográfica)`, `extensão ${mm1(m.extMmm[0])} x ${mm1(m.extMmm[1])} mm`, fraseDosEixos],
      });
      desenhar({
        fonte: 'fotos', rec: m.recF, k: l.foto.pxPorMm, ext: l.foto.extensao, espelhar: Boolean(l.foto.espelhar), cor: COR_DA_FOTO, origem: m.coord ? l.foto.origemPx : null,
        rotulo: [fotoTexto, `região ${l.foto.regiao ? `${l.foto.regiao.join(',')} px` : 'auto'}; extensão do que não é fundo ${mm1(m.extFmm[0])} x ${mm1(m.extFmm[1])} mm`],
      });
      largura = Math.max(largura, x - ESPACO + MARGEM, fraseDosEixos ? MARGEM + LARGURA_DA_REGUA + larguraDoTexto(fraseDosEixos, 12) + MARGEM : 0);
    } else {
      const u = uniao[i];
      const x0 = MARGEM + LARGURA_DA_REGUA;
      const painel = [x0, topo, Math.round((u.u[2] - u.u[0]) * escala), alturaDaLinhaPx];
      const emPx = (c) => [x0 + (c[0] - u.u[0]) * escala, topo + (c[1] - u.u[1]) * escala, (c[2] - c[0]) * escala, (c[3] - c[1]) * escala].map((v) => Math.round(v));
      ops.push({ tipo: 'texto', texto: `vista ${l.vista}: modelo translúcido (caixa azul) sobre a ${fotoTexto}`, em: [x0, y + 16], tamanho: 14, peso: 'bold', cor: COR_DO_MODELO });
      ops.push({ tipo: 'texto', texto: `${u.porCoordenadas ? 'alinhados pelas coordenadas em mm (a mesma origem do referencial nas duas imagens)' : `alinhados pelo centro das extensões${l.alinhamento?.motivo ? ` (${l.alinhamento.motivo})` : ''}`}; modelo ${mm1(m.extMmm[0])} x ${mm1(m.extMmm[1])} mm, ${rotulo} ${mm1(m.extFmm[0])} x ${mm1(m.extFmm[1])} mm`, em: [x0, y + 33], tamanho: 12, cor: '#444' });
      if (fraseDosEixos) ops.push({ tipo: 'texto', texto: fraseDosEixos, em: [x0, y + 50], tamanho: 12, cor: COR_DO_MODELO, eixos: true });
      largura = Math.max(largura, x0 + larguraDoTexto(`vista ${l.vista}: modelo translúcido (caixa azul) sobre a ${fotoTexto}`, 14) * 1.1 + MARGEM);
      ops.push({ tipo: 'retangulo', caixa: painel, preencher: '#ffffff' });
      ops.push({ tipo: 'imagem', fonte: 'fotos', indice: i, recorte: [m.recF[0], m.recF[1], m.recF[2] - m.recF[0], m.recF[3] - m.recF[1]], destino: emPx(u.caixaF), espelhar: Boolean(l.foto.espelhar) });
      ops.push({ tipo: 'imagem', fonte: 'modelos', indice: i, recorte: [m.recM[0], m.recM[1], m.recM[2] - m.recM[0], m.recM[3] - m.recM[1]], destino: emPx(u.caixaM), alfa: 0.55 });
      ops.push({ tipo: 'retangulo', caixa: painel, cor: '#bbb' });
      const caixaM = emPx(u.extM);
      ops.push({ tipo: 'retangulo', caixa: caixaM, cor: COR_DO_MODELO, tracejado: [5, 4] });
      ops.push({ tipo: 'retangulo', caixa: emPx(u.extF), cor: COR_DA_FOTO, tracejado: [5, 4] });
      if (u.porCoordenadas) {
        reguaDoPainel(ops, { painel, zeroX: x0 - u.u[0] * escala, zeroY: topo - u.u[1] * escala, comprimentoX: u.u[2], comprimentoY: -u.u[1], minimoX: u.u[0], minimoY: -u.u[3], escala, cor: COR_DO_MODELO });
      } else reguaDoPainel(ops, { painel, zeroX: caixaM[0], zeroY: caixaM[1] + caixaM[3], comprimentoX: u.u[2] - u.u[0], comprimentoY: u.u[3] - u.u[1], escala, cor: COR_DO_MODELO });
      largura = Math.max(largura, x0 + painel[2] + MARGEM, fraseDosEixos ? x0 + larguraDoTexto(fraseDosEixos, 12) + MARGEM : 0);
    }
    relato.push(linhaRelato);
    y = topo + alturaDaLinhaPx + ALTURA_DA_REGUA + ESPACO;
  }
  /* nenhuma legenda passa da borda direita: a imagem cobre cada texto desenhado, também a segunda linha do sobreposto, que leva o
     motivo do alinhamento e saía cortada (rodada 2 do carro de base, 2026-12-19) */
  for (const o of ops) if (o.tipo === 'texto') largura = Math.max(largura, o.em[0] + larguraDoTextoDesenhado(o) + MARGEM);
  return { largura: Math.ceil(Math.max(largura, 900)), altura: Math.ceil(y - ESPACO + MARGEM), fundo: '#f4f4f2', operacoes: ops, escala, linhas: relato };
}

/**
 * PARA ONDE CADA EIXO DO MODELO CAI NA IMAGEM DA VISTA, pela frase de lado de `lados-das-vistas.mjs` e conferido pela projeção que a
 * bancada mediu (`projecaoMm` dos `PONTOS_DA_ESCALA`). Na sessão da bicicleta a vista direita mostrava a frente à esquerda e a foto
 * lateral, à direita, e o espelhamento só foi visto na prancha montada; a frase vai na prancha e no JSON para ele não passar sem aviso.
 * Uma frase que não bate com a medida é recusada, porque ela diria o lado errado. Devolve `{ frase, medidos }`.
 */
export function eixosDaVista(vista, projecaoMm) {
  const frase = ladoDaVistaDaBancada(vista);
  if (frase === null) recusar(`a vista '${vista}' não tem frase de lado; as vistas da prancha são ${VISTAS_DA_PRANCHA.join(', ')}.`);
  if (!projecaoMm?.pixels || projecaoMm.pixels.length !== 4) recusar('a bancada não devolveu a projeção dos pontos da escala nesta vista.');
  const medidos = eixosMedidosNaImagem(projecaoMm.pixels);
  const esperados = eixosDaVistaDaBancada(vista);
  const diferentes = Object.keys(esperados).filter((e) => esperados[e] !== medidos[e]);
  if (diferentes.length) {
    recusar(`a vista ${vista} da bancada não projeta como a frase de lado diz (${frase}): ${diferentes.map((e) => `${e} ${medidos[e] ?? 'some'} na captura`).join(', ')}; a prancha não sai com o lado errado escrito nela.`);
  }
  return { frase, medidos };
}

/* ---------- O contorno medido sobre a vista do modelo (fatia 5) ----------
 *
 * O pacote do crítico leva, quando a peça tem contorno medido (`mecanifica.contornos@1`, o que `npm run contorno` grava), a vista
 * ortográfica do modelo com a linha desse contorno desenhada por cima, no lugar em mm em que o referencial da peça a põe. Ali não há
 * régua de foto nem alinhamento por centro: a linha é posta pela mesma projeção da câmera que dá a escala do modelo, e a diferença entre
 * a linha e a silhueta é diferença de posição e de tamanho em mm, que a régua do painel lê. */

/* As vistas do contorno e o olho de cada vista da bancada (de que lado olha, no referencial da peça). */
export const VISTAS_DO_CONTORNO = Object.freeze(['frontal', 'lateral', 'superior']);
export const OLHO_DA_BANCADA = Object.freeze({
  frontal: [0, 0, 1], traseira: [0, 0, -1], direita: [1, 0, 0], esquerda: [-1, 0, 0], superior: [0, 1, 0], inferior: [0, -1, 0],
});
export const CORES_DO_CONTORNO = Object.freeze(['#d2361f', '#1b8a3a', '#8a2bb5', '#b07800']);
export const ALTURA_DO_CONTORNO = 640;
export const FOLGA_DO_CONTORNO = 0.06;
/* o traço do trecho de encontro, e a distância à borda da caixa, em mm, em que um lado do anel conta para o lado da caixa */
export const TRACEJADO_DO_ENCONTRO = Object.freeze([7, 5]);
const FOLGA_DO_LADO_MM = 3;

/** O ponto (h, v) em mm de um contorno da `vista` (frontal, lateral, superior) no referencial em que ele foi medido, com o eixo do olho
 *  em 0: na frontal h é x e v é y, na lateral h é z e v é y, na superior h é x e v é menos z (`EIXOS_DA_VISTA` do comparador). */
export function pontoDoContorno(vista, [h, v]) {
  if (vista === 'frontal') return [h, v, 0];
  if (vista === 'lateral') return [0, v, h];
  if (vista === 'superior') return [h, 0, -v];
  return recusar(`o contorno da vista '${vista}' não tem eixo declarado; as vistas do contorno são ${VISTAS_DO_CONTORNO.join(', ')}.`);
}

/* A folga, em px da imagem de referência, entre um trecho da região e a silhueta para ele contar como silhueta: o contorno da região é
   simplificado e anda até uns 2 px da silhueta densa nos lados que são borda (o lado direito do ombro do braço robótico, 0,5 a 1,4 px). */
export const FOLGA_DA_SILHUETA_PX = 3;
const AMOSTRAS_DO_TRECHO = 11;

const distanciaAoSegmento = (p, a, b) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
const distanciaAosAneis = (p, aneis) => {
  let m = Infinity;
  for (const anel of aneis) for (let i = 0; i < anel.length; i += 1) m = Math.min(m, distanciaAoSegmento(p, anel[i], anel[(i + 1) % anel.length]));
  return m;
};
const mediana = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];

/**
 * Cada lado (do ponto i ao i + 1, fechando no primeiro) de um anel em (h, v) mm de uma região do mapa, classificado: é silhueta quando a
 * mediana da distância das amostras dele à silhueta do objeto fica até `folgaMm`, e é encontro quando não fica, porque ali a região
 * divide fronteira com outra região do mapa (outra parte encosta nela ou a tapa na referência) e o trecho não é borda da peça contra o
 * fundo. `silhueta` são os anéis da silhueta, `vizinhas` os anéis das outras regiões por nome; a vizinha do encontro é a mais próxima
 * até duas folgas, ou null. Devolve `[{ encontro, vizinha }]`, um por lado. Puro.
 */
export function encontrosDoAnel(anel, { silhueta, vizinhas = {}, folgaMm }) {
  return anel.map((a, i) => {
    const b = anel[(i + 1) % anel.length];
    const amostras = Array.from({ length: AMOSTRAS_DO_TRECHO }, (_, k) => [a[0] + (b[0] - a[0]) * k / (AMOSTRAS_DO_TRECHO - 1), a[1] + (b[1] - a[1]) * k / (AMOSTRAS_DO_TRECHO - 1)]);
    if (mediana(amostras.map((p) => distanciaAosAneis(p, silhueta))) <= folgaMm) return { encontro: false, vizinha: null };
    let vizinha = null;
    let menor = 2 * folgaMm;
    for (const [nome, aneis] of Object.entries(vizinhas)) {
      const d = mediana(amostras.map((p) => distanciaAosAneis(p, aneis)));
      if (d <= menor) { menor = d; vizinha = nome; }
    }
    return { encontro: true, vizinha };
  });
}

/* Os trechos seguidos de um anel fechado com a mesma classificação: `[{ encontro, pontos }]`, cada um aberto, do primeiro ponto do
   primeiro lado ao último ponto do último lado. Sem lado de encontro, um trecho só, fechado. */
export function trechosDoAnel(pontos, lados) {
  const n = pontos.length;
  if (!lados?.some((l) => l.encontro)) return [{ encontro: false, fechado: true, pontos }];
  if (lados.every((l) => l.encontro)) return [{ encontro: true, fechado: true, pontos }];
  /* começa num lado que muda de classe em relação ao anterior, para nenhum trecho ficar partido na volta */
  const inicio = lados.findIndex((l, i) => l.encontro !== lados[(i - 1 + n) % n].encontro);
  const trechos = [];
  for (let k = 0; k < n; k += 1) {
    const i = (inicio + k) % n;
    const atual = trechos.at(-1);
    if (!atual || atual.encontro !== lados[i].encontro) trechos.push({ encontro: lados[i].encontro, fechado: false, pontos: [pontos[i]] });
    trechos.at(-1).pontos.push(pontos[(i + 1) % n]);
  }
  return trechos;
}

const LADOS_DA_CAIXA = Object.freeze([['esquerdo', 0, 0], ['de baixo', 1, 3], ['direito', 0, 2], ['de cima', 1, 1]]);

/** "o lado de baixo da caixa cai" ou "os lados esquerdo e de baixo da caixa caem": os lados de `ladosDaCaixaNoEncontro` em palavras. */
export function ladosEmTexto(lados) {
  if (lados.length === 1) return `o lado ${lados[0]} da caixa cai no encontro e não mede a peça`;
  return `os lados ${lados.slice(0, -1).join(', ')} e ${lados.at(-1)} da caixa caem no encontro e não medem a peça`;
}

/**
 * Os lados da caixa de um anel em px (y para baixo) que caem num encontro: para cada lado, os lados do anel com os dois pontos até
 * `folgaPx` da borda da caixa decidem pelo comprimento, encontro contra silhueta; sem nenhum, decide o ponto extremo, que é encontro só
 * quando os dois lados do anel que saem dele são. `pedacos` são `[{ pontos, lados }]`. Devolve os nomes (esquerdo, de baixo, direito,
 * de cima).
 */
export function ladosDaCaixaNoEncontro(pedacos, caixa, folgaPx) {
  const fora = [];
  for (const [nome, eixo, k] of LADOS_DA_CAIXA) {
    const borda = caixa[k];
    let doEncontro = 0;
    let daSilhueta = 0;
    const extremos = [];
    for (const { pontos, lados } of pedacos) {
      const n = pontos.length;
      pontos.forEach((p, i) => {
        const q = pontos[(i + 1) % n];
        const encontro = Boolean(lados?.[i]?.encontro);
        if (Math.abs(p[eixo] - borda) <= folgaPx && Math.abs(q[eixo] - borda) <= folgaPx) {
          const c = Math.hypot(q[0] - p[0], q[1] - p[1]);
          if (encontro) doEncontro += c; else daSilhueta += c;
        }
        if (Math.abs(p[eixo] - borda) < 1e-9) extremos.push(Boolean(lados?.[i]?.encontro && lados?.[(i - 1 + n) % n]?.encontro));
      });
    }
    const encontro = doEncontro + daSilhueta > 0 ? doEncontro > daSilhueta : extremos.length > 0 && extremos.every(Boolean);
    if (encontro) fora.push(nome);
  }
  return fora;
}

const rotacaoIdentidade = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

/** Leva um ponto em mm do mundo da montagem ao referencial da peça, pela pose da instância (`{ rotacao, deslocamento em metro, escala }`,
 *  a de `transformar`: mundo = deslocamento + escala · rotação · peça). Sem pose, o ponto já é da peça. */
export function aoReferencialDaPeca(ponto, pose = null) {
  if (!pose) return ponto;
  const d = (pose.deslocamento ?? [0, 0, 0]).map((c) => c * 1000);
  const R = pose.rotacao ?? rotacaoIdentidade;
  const e = pose.escala ?? 1;
  const q = [ponto[0] - d[0], ponto[1] - d[1], ponto[2] - d[2]];
  /* a inversa da rotação é a transposta */
  return [0, 1, 2].map((j) => (R[0][j] * q[0] + R[1][j] * q[1] + R[2][j] * q[2]) / e);
}

/** A vista da bancada, no referencial da peça, que olha do mesmo lado que a vista `mundo` da bancada olha no mundo da montagem: com a
 *  pose girada, o olho gira com ela. Null quando o olho girado não cai sobre um eixo, e a linha do contorno não seria uma vista de eixo. */
export function vistaNaPeca(mundo, pose = null) {
  const olho = OLHO_DA_BANCADA[mundo];
  if (!olho) return null;
  const local = aoReferencialDaPeca(olho, pose ? { ...pose, deslocamento: [0, 0, 0], escala: 1 } : null);
  const achada = Object.entries(OLHO_DA_BANCADA).find(([, o]) => o.every((c, k) => Math.abs(c - local[k]) < 1e-6));
  return achada ? achada[0] : null;
}

/** A projeção da vista da bancada como função de ponto em mm da peça para px da imagem gravada, pelos quatro pontos de `PONTOS_DA_ESCALA`
 *  projetados (`projecaoMm`): na ortográfica a projeção é afim, e os três eixos de 100 mm a dão inteira. */
export function projetorDaVista(projecaoMm, larguraDaImagem) {
  if (!projecaoMm?.pixels || projecaoMm.pixels.length !== 4 || !projecaoMm.quadro) recusar('a bancada não devolveu a projeção dos pontos da escala nesta vista.');
  const fator = larguraDaImagem / projecaoMm.quadro[0];
  const [o, ex, ey, ez] = projecaoMm.pixels;
  const eixo = (p) => [(p[0] - o[0]) / PASSO_DA_ESCALA_MM, (p[1] - o[1]) / PASSO_DA_ESCALA_MM];
  const [ax, ay, az] = [eixo(ex), eixo(ey), eixo(ez)];
  return ([x, y, z]) => [
    (o[0] + ax[0] * x + ay[0] * y + az[0] * z) * fator,
    (o[1] + ax[1] * x + ay[1] * y + az[1] * z) * fator,
  ];
}

/* a largura de uma linha de texto sans-serif, estimada por letra, com folga */
const larguraDoTexto = (texto, tamanho) => Math.ceil(String(texto).length * tamanho * 0.56);
/** A largura estimada de uma operação de texto do plano, com o negrito 10% mais largo. */
export const larguraDoTextoDesenhado = (o) => Math.ceil(larguraDoTexto(o.texto, o.tamanho) * (o.peso === 'bold' ? 1.1 : 1));

const caixaDosPontos = (pontos) => [
  Math.min(...pontos.map((p) => p[0])), Math.min(...pontos.map((p) => p[1])), Math.max(...pontos.map((p) => p[0])), Math.max(...pontos.map((p) => p[1])),
];

/**
 * O plano de desenho da prancha do contorno: uma linha por vista, com a vista do modelo e os anéis do contorno por cima, na mesma
 * escala. `linhas[i]` traz `vista`, `rotulo` (de onde veio o contorno), `modelo` (`{ largura, altura, extensao, pxPorMm }` da imagem
 * da bancada) e `aneis` (`[{ nome, pontosPx: [[[x, y], ...], ...], encontros? }]`, cada um com os pedaços dele, já em px da imagem, e
 * `encontros[p]` os lados do pedaço p como `encontrosDoAnel` os dá: o trecho de encontro sai tracejado, e a legenda diz com que região
 * ele é encontro e que lados da caixa do contorno caem nele, que não medem a borda da peça). O painel é a
 * união da extensão do modelo com a caixa dos anéis, com folga, mesmo quando passa da imagem: o anel que sai do quadro da bancada
 * aparece inteiro sobre o fundo. Devolve `{ largura, altura, fundo, operacoes, escala, linhas }`.
 */
export function disporContorno({ titulo, linhas, alturaDaLinha = ALTURA_DO_CONTORNO, larguraMaxima = LARGURA_MAXIMA }) {
  if (!linhas.length) recusar('não há contorno a desenhar.');
  const medidas = linhas.map((l) => {
    if (!l.modelo.extensao) recusar(`a vista ${l.vista} do modelo saiu só com fundo: a peça não aparece nela.`);
    const caixas = l.aneis.map((a) => caixaDosPontos(a.pontosPx.flat()));
    const tudo = [l.modelo.extensao, ...caixas];
    const u = [Math.min(...tudo.map((c) => c[0])), Math.min(...tudo.map((c) => c[1])), Math.max(...tudo.map((c) => c[2])), Math.max(...tudo.map((c) => c[3]))];
    const f = Math.max(u[2] - u[0], u[3] - u[1]) * FOLGA_DO_CONTORNO;
    const painelPx = [u[0] - f, u[1] - f, u[2] + f, u[3] + f];
    const k = l.modelo.pxPorMm;
    return { caixas, painelPx, larguraMm: (painelPx[2] - painelPx[0]) / k, alturaMm: (painelPx[3] - painelPx[1]) / k };
  });
  const sobraLargura = larguraMaxima - 2 * MARGEM - LARGURA_DA_REGUA;
  const escala = Math.min(...medidas.map((m) => Math.min(alturaDaLinha / m.alturaMm, sobraLargura / m.larguraMm)));
  const ops = [];
  let y = MARGEM;
  ops.push({ tipo: 'texto', texto: titulo, em: [MARGEM, y + 18], tamanho: 18, peso: 'bold' });
  const subtitulo = [
    'a linha colorida é o contorno medido na referência, em mm, posta no referencial da peça pela câmera da vista; o trecho tracejado é encontro',
    'com outra região do mapa (outra parte encosta ou tapa a peça na referência), não é borda da peça e não serve de medida;',
    `${casa(escala)} px da prancha por mm; régua em mm com o zero no canto de baixo à esquerda da extensão do modelo (caixa azul tracejada)`,
  ];
  subtitulo.forEach((texto, j) => ops.push({ tipo: 'texto', texto, em: [MARGEM, y + ALTURA_DO_TITULO + 12 + 17 * j], tamanho: 13, cor: '#555' }));
  y += ALTURA_DO_TITULO + 24 + 17 * (subtitulo.length - 1);
  /* a largura que o texto pede, estimada pelo tamanho da letra, para a legenda não passar da borda */
  let largura = Math.max(MARGEM + larguraDoTexto(titulo, 18), ...subtitulo.map((t) => MARGEM + larguraDoTexto(t, 13))) + MARGEM;
  const relato = [];
  for (const [i, l] of linhas.entries()) {
    const m = medidas[i];
    const k = l.modelo.pxPorMm;
    const s = escala / k;
    const x0 = MARGEM + LARGURA_DA_REGUA;
    const comEncontro = l.aneis.filter((a) => a.encontros?.some((lados) => lados.some((x) => x.encontro))).length;
    const alturaDoRotulo = ALTURA_DO_ROTULO + 17 * (l.aneis.length + comEncontro + 1);
    const topo = y + alturaDoRotulo;
    const painel = [x0, topo, Math.round((m.painelPx[2] - m.painelPx[0]) * s), Math.round((m.painelPx[3] - m.painelPx[1]) * s)];
    const emPrancha = ([px, py]) => [x0 + (px - m.painelPx[0]) * s, topo + (py - m.painelPx[1]) * s];
    const extMm = [(l.modelo.extensao[2] - l.modelo.extensao[0]) / k, (l.modelo.extensao[3] - l.modelo.extensao[1]) / k];
    const legenda = [`vista ${l.vista} do modelo (ortográfica)`, l.rotulo, `modelo: extensão ${mm1(extMm[0])} x ${mm1(extMm[1])} mm`];
    ops.push({ tipo: 'texto', texto: legenda[0], em: [x0, y + 16], tamanho: 14, peso: 'bold', cor: COR_DO_MODELO });
    ops.push({ tipo: 'texto', texto: legenda[1], em: [x0, y + 33], tamanho: 12, cor: '#444' });
    ops.push({ tipo: 'texto', texto: legenda[2], em: [x0, y + 50], tamanho: 12, cor: COR_DO_MODELO });
    largura = Math.max(largura, x0 + larguraDoTexto(legenda[0], 14) + MARGEM, ...legenda.slice(1).map((t) => x0 + larguraDoTexto(t, 12) + MARGEM));
    let linhaDaLegenda = 0;
    const aneisRelato = l.aneis.map((a, j) => {
      const c = m.caixas[j];
      const cor = CORES_DO_CONTORNO[j % CORES_DO_CONTORNO.length];
      const ext = [(c[2] - c[0]) / k, (c[3] - c[1]) / k];
      /* a distância em mm entre o canto de baixo à esquerda do contorno e o do modelo, com y para cima */
      const deslocado = [(c[0] - l.modelo.extensao[0]) / k, (l.modelo.extensao[3] - c[3]) / k];
      const textos = [`contorno ${a.nome}: extensão ${mm1(ext[0])} x ${mm1(ext[1])} mm; canto de baixo à esquerda a ${mm1(deslocado[0])} mm na horizontal e ${mm1(deslocado[1])} mm na vertical do canto do modelo`];
      const relato = { nome: a.nome, cor, extensaoMm: ext.map((v) => Number(v.toFixed(1))), cantoMenosModeloMm: deslocado.map((v) => Number(v.toFixed(1))) };
      const pedacos = a.pontosPx.map((pontos, p) => ({ pontos, lados: a.encontros?.[p] ?? null }));
      if (pedacos.some((pd) => pd.lados?.some((x) => x.encontro))) {
        let comprimento = 0;
        const vizinhas = new Set();
        for (const { pontos, lados } of pedacos) {
          (lados ?? []).forEach((x, i) => {
            if (!x.encontro) return;
            const q = pontos[(i + 1) % pontos.length];
            comprimento += Math.hypot(q[0] - pontos[i][0], q[1] - pontos[i][1]) / k;
            vizinhas.add(x.vizinha ?? 'o resto do objeto');
          });
        }
        const lados = ladosDaCaixaNoEncontro(pedacos, c, FOLGA_DO_LADO_MM * k);
        relato.encontro = { vizinhas: [...vizinhas].sort(), comprimentoMm: Number(comprimento.toFixed(1)), ladosDaCaixa: lados };
        textos.push(`  tracejado: ${mm1(comprimento)} mm de encontro com ${relato.encontro.vizinhas.join(', ')}, não é borda da peça`
          + (lados.length ? `; ${ladosEmTexto(lados)}` : ''));
      }
      for (const texto of textos) {
        ops.push({ tipo: 'texto', texto, em: [x0, y + 67 + 17 * linhaDaLegenda], tamanho: 12, cor });
        largura = Math.max(largura, x0 + larguraDoTexto(texto, 12) + MARGEM);
        linhaDaLegenda += 1;
      }
      return relato;
    });
    ops.push({ tipo: 'retangulo', caixa: painel, preencher: '#ffffff' });
    /* a parte da imagem da bancada que cai no painel */
    const rec = [Math.max(0, m.painelPx[0]), Math.max(0, m.painelPx[1]), Math.min(l.modelo.largura, m.painelPx[2]), Math.min(l.modelo.altura, m.painelPx[3])];
    const [dx, dy] = emPrancha([rec[0], rec[1]]);
    ops.push({ tipo: 'imagem', fonte: 'modelos', indice: i, recorte: [rec[0], rec[1], rec[2] - rec[0], rec[3] - rec[1]], destino: [dx, dy, (rec[2] - rec[0]) * s, (rec[3] - rec[1]) * s] });
    ops.push({ tipo: 'retangulo', caixa: painel, cor: '#bbb' });
    const [ex0, ey0] = emPrancha([l.modelo.extensao[0], l.modelo.extensao[1]]);
    const [ex1, ey1] = emPrancha([l.modelo.extensao[2], l.modelo.extensao[3]]);
    const caixaExt = [ex0, ey0, ex1 - ex0, ey1 - ey0].map((v) => Math.round(v * 2) / 2);
    ops.push({ tipo: 'retangulo', caixa: caixaExt, cor: COR_DO_MODELO, tracejado: [5, 4] });
    for (const [j, a] of l.aneis.entries()) {
      const cor = CORES_DO_CONTORNO[j % CORES_DO_CONTORNO.length];
      for (const [p, pedaco] of a.pontosPx.entries()) {
        for (const trecho of trechosDoAnel(pedaco, a.encontros?.[p])) {
          ops.push({
            tipo: 'caminho', pontos: trecho.pontos.map((q) => emPrancha(q).map((v) => Math.round(v * 10) / 10)), fechado: trecho.fechado, cor,
            espessura: 2, recorte: painel, ...(trecho.encontro ? { tracejado: TRACEJADO_DO_ENCONTRO, encontro: true } : {}),
          });
        }
      }
    }
    reguaDoPainel(ops, { painel, zeroX: caixaExt[0], zeroY: caixaExt[1] + caixaExt[3], comprimentoX: m.larguraMm, comprimentoY: m.alturaMm, escala, cor: COR_DO_MODELO });
    largura = Math.max(largura, x0 + painel[2] + MARGEM);
    relato.push({ vista: l.vista, rotulo: l.rotulo, modelo: { pxPorMm: k, extensaoPx: l.modelo.extensao, extensaoMm: extMm.map((v) => Number(v.toFixed(1))) }, contornos: aneisRelato });
    y = topo + painel[3] + ALTURA_DA_REGUA + ESPACO;
  }
  return { largura: Math.ceil(Math.max(largura, 900)), altura: Math.ceil(y - ESPACO + MARGEM), fundo: '#f4f4f2', operacoes: ops, escala, linhas: relato };
}

/**
 * A prancha do contorno medido sobre o modelo: captura as vistas pedidas na bancada, em ortográfica e com a peça enquadrada, põe os
 * anéis de cada contorno no quadro pela projeção da câmera e grava o PNG e o JSON das medidas. `contornos` são
 * `[{ vista (da bancada, no referencial da peça), rotulo, aneis: [{ nome, pontosMm: [[[x, y, z], ...], ...], encontros? }] }]`, os pontos
 * já no referencial da peça e `encontros` os lados de cada pedaço (`encontrosDoAnel`), que seguem à prancha; `arquivo` é o PNG a gravar. `olhar` é o `olharBancada` (o pacote passa o da sessão compartilhada). Devolve
 * `{ arquivo, json, medidas }`.
 */
export async function prancharContorno({ peca, contornos, arquivo, titulo = null }, { olhar = null, chromium = null, lancar = null, logger = () => {} } = {}) {
  if (!contornos?.length) recusar('não há contorno a sobrepor.');
  const vistas = [...new Set(contornos.map((c) => c.vista))];
  for (const v of vistas) if (!VISTAS_DA_PRANCHA.includes(v)) recusar(`a vista '${v}' não serve ao contorno sobreposto; ela pede uma vista ortográfica de eixo: ${VISTAS_DA_PRANCHA.join(', ')}.`);
  const olharBancada = olhar ?? (await import('./olhar-bancada.mjs')).olharBancada;
  logger(`contorno sobreposto: capturando ${peca} nas vistas ${vistas.join(', ')}, em projeção ortográfica`);
  const r = await olharBancada({
    peca, vistas, res: RESOLUCAO_DA_CAPTURA, projecao: 'ortografica', auditoria: true, capturarEmMemoria: true, medirContatos: false,
    projetar: PONTOS_DA_ESCALA, enquadrar: true, aoProgredir: logger,
  });
  if (!r.ok) recusar(`a bancada recusou a captura do contorno sobreposto: ${r.erro?.mensagem ?? ''}\n${r.stderr ?? ''}`.trim());
  const capturas = r.resultado.capturas;
  const indiceDa = (v) => vistas.indexOf(v);
  const navegador = chromium ?? (await import('playwright')).chromium;
  const lancarChromium = lancar ?? (await import('./navegador.mjs')).lancarChromium;
  const browser = await lancarChromium(navegador, { webgl: false });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: `window.fundoDaCaixa = ${fundoDaCaixa.toString()};\nwindow.extensaoNaImagem = ${extensaoNaImagem.toString()};` });
    /* uma imagem do modelo por linha, na ordem dos contornos (a mesma vista pode servir a dois contornos) */
    const medidas = await page.evaluate(carregarEMedirNaPagina, {
      modelos: contornos.map((c) => dataUrl(capturas[indiceDa(c.vista)].dados, 'image/png')), fotos: [], limiar: LIMIAR_DO_FUNDO,
    });
    const linhas = contornos.map((c, i) => {
      const j = indiceDa(c.vista);
      const largura = capturas[j].largura;
      const vistaRelatada = r.resultado.vistas[j];
      const projetar = projetorDaVista(vistaRelatada.projecaoMm, largura);
      return {
        vista: c.vista, rotulo: c.rotulo,
        modelo: { largura: medidas.modelos[i].largura, altura: medidas.modelos[i].altura, extensao: medidas.modelos[i].extensao, pxPorMm: escalaDaVista(vistaRelatada.projecaoMm, largura) },
        aneis: c.aneis.map((a) => ({ nome: a.nome, pontosPx: a.pontosMm.map((pedaco) => pedaco.map(projetar)), ...(a.encontros ? { encontros: a.encontros } : {}) })),
      };
    });
    const plano = disporContorno({ titulo: titulo ?? `${peca}: o contorno medido sobre o modelo`, linhas });
    const png = await page.evaluate(desenharNaPagina, { largura: plano.largura, altura: plano.altura, fundo: plano.fundo, operacoes: plano.operacoes });
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, Buffer.from(png, 'base64'));
    const json = arquivo.replace(/\.png$/i, '.json');
    const relato = { peca, escalaDaPrancha: plano.escala, largura: plano.largura, altura: plano.altura, linhas: plano.linhas };
    writeFileSync(json, `${JSON.stringify(relato, null, 2)}\n`);
    return { arquivo, json, medidas: relato };
  } finally {
    await browser.close().catch(() => {});
  }
}

/* ---------- O alinhamento pelas coordenadas em mm ---------- */

export const MARGEM_DO_RECORTE = 0.10;
const TOLERANCIA_DA_CAIXA = 0.05;

/**
 * O recorte da prancha desenhada que cobre a caixa do modelo naquela vista, com `margem` (fração da maior extensão do modelo), para as
 * duas imagens se compararem no mesmo trecho e se sobreporem pelas coordenadas em mm. Os dois lados têm a origem do referencial em px
 * (`origemPx`) e a escala (`pxPorMm`); a caixa do modelo sai da extensão dele e a do desenho é `caixaMm`, `[hMin, vMin, hMax, vMax]`
 * com h para a direita e v para cima na imagem; `prancharDesenhadas` a dá pelo que a folha desenha (`caixaDoDesenhoSvg`: o contorno, as
 * rodas, os painéis e o resto que a rasterização mantém), e não só pelo contorno. O modelo precisa caber na caixa do desenho (com 5% de
 * folga): fora dela a origem do desenho não é a do modelo, e a função recusa com o motivo, e quem chama cai no alinhamento pelo centro.
 * Devolve `{ ok: true, regiao: [x0, y0, x1, y1] (px do desenho), caixaMm }` ou `{ ok: false, motivo }`.
 */
export function alinharPelasCoordenadas({ modelo, desenho, margem = MARGEM_DO_RECORTE }) {
  const [ox, oy] = modelo.origemPx ?? [];
  if (!Number.isFinite(ox) || !Number.isFinite(oy) || !modelo.extensao) return { ok: false, motivo: 'a bancada não deu a origem do modelo nesta vista' };
  const k = modelo.pxPorMm;
  const h0 = (modelo.extensao[0] - ox) / k;
  const h1 = (modelo.extensao[2] - ox) / k;
  const vAlto = (oy - modelo.extensao[1]) / k;
  const vBaixo = (oy - modelo.extensao[3]) / k;
  const [dh0, dv0, dh1, dv1] = desenho.caixaMm;
  const folga = TOLERANCIA_DA_CAIXA * Math.max(dh1 - dh0, dv1 - dv0);
  if (h0 < dh0 - folga || h1 > dh1 + folga || vBaixo < dv0 - folga || vAlto > dv1 + folga) {
    const mm = (n) => Math.round(n);
    const excessos = [['à esquerda', dh0 - h0], ['à direita', h1 - dh1], ['embaixo', dv0 - vBaixo], ['em cima', vAlto - dv1]].filter(([, e]) => e > 0);
    return { ok: false, motivo: `o modelo passa da caixa do desenho (h ${mm(dh0)} a ${mm(dh1)} e v ${mm(dv0)} a ${mm(dv1)} mm): ${excessos.map(([lado, e]) => `${mm(e)} mm ${lado}`).join(', ')}; o giro e o lado declarados podem estar errados, ou a origem do desenho não é a do modelo` };
  }
  const m = margem * Math.max(h1 - h0, vAlto - vBaixo);
  const kd = desenho.pxPorMm;
  const [odx, ody] = desenho.origemPx;
  const caixa = [odx + (h0 - m) * kd, ody - (vAlto + m) * kd, odx + (h1 + m) * kd, ody - (vBaixo - m) * kd];
  const regiao = [Math.max(0, Math.round(caixa[0])), Math.max(0, Math.round(caixa[1])), Math.min(desenho.largura, Math.round(caixa[2])), Math.min(desenho.altura, Math.round(caixa[3]))];
  if (regiao[2] - regiao[0] < 2 || regiao[3] - regiao[1] < 2) return { ok: false, motivo: 'o recorte do desenho pela caixa do modelo sai com menos de 2 px' };
  return { ok: true, regiao, caixaMm: [h0 - m, vBaixo - m, h1 + m, vAlto + m].map((v) => Math.round(v * 10) / 10) };
}

/* ---------- O serviço ---------- */

const TIPOS = { '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const dataUrl = (bytes, tipo) => `data:${tipo};base64,${Buffer.from(bytes).toString('base64')}`;

/** Lê e confere o pedido antes de abrir bancada e navegador: um erro de escrita não custa uma captura. */
export function lerPedido({ peca, foto, regua, regiao, vistas, parte, copia, disposicao, espelhar, saida, ancoras = [] }) {
  if (!peca) recusar('falta a peça: node tools/modelar/prancha-de-referencia.mjs <peça> --foto=<arquivo> --regua=<medida>.');
  const listaDeVistas = lerVistas(vistas);
  if (!foto) recusar('falta --foto=<arquivo> (jpg, png ou webp; fora do repositório, se for de terceiro).');
  if (!regua) recusar('falta --regua: uma medida conhecida da foto, <px>=<mm> ou x0,y0,x1,y1=<mm>; sem ela a foto não tem escala.');
  const fotos = porVista(foto, listaDeVistas, 'foto').map((f) => {
    const abs = resolve(f);
    if (!existsSync(abs)) recusar(`--foto: '${f}' não existe.`);
    const tipo = TIPOS[extname(abs).toLowerCase()];
    if (!tipo) recusar(`--foto: '${f}' não é jpg, png, webp nem svg.`);
    return { abs, nome: basename(abs), tipo };
  });
  const reguas = porVista(regua, listaDeVistas, 'regua').map(lerRegua);
  const regioes = porVista(regiao, listaDeVistas, 'regiao').map((r) => lerRegiao(r ?? 'auto'));
  const espelhadas = espelhar ? String(espelhar).split(',').map((s) => s.trim()).filter(Boolean) : [];
  for (const v of espelhadas) if (!listaDeVistas.includes(v)) recusar(`--espelhar: '${v}' não está em --vistas (${listaDeVistas.join(', ')}).`);
  const partes = parte ? String(parte).split(',').map((s) => s.trim()).filter(Boolean) : [];
  /* a cópia de uma parte repetida (`--copia`, da bancada): um lado por eixo do centro da parte isolada; a bancada confere a escrita */
  const ladosDaCopia = copia ? String(copia).split(',').map((s) => s.trim()).filter(Boolean) : [];
  if (ladosDaCopia.length && !partes.length) recusar(`--copia=${copia} separa uma cópia da parte isolada; diga a parte com --parte (ex.: --parte=pedais --copia=x-).`);
  for (const l of ladosDaCopia) if (!/^[xyz][+-]$/.test(l)) recusar(`--copia: '${l}' não se lê; cada item é um eixo e um sinal, x+, x-, y+, y-, z+ ou z-, separados por vírgula (ex.: --copia=x-).`);
  const disp = disposicao ?? 'lado';
  if (!DISPOSICOES.includes(disp)) recusar(`--disposicao '${disp}' não existe; use ${DISPOSICOES.join(' ou ')}.`);
  const sufixoDaCopia = ladosDaCopia.length ? `-copia-${ladosDaCopia.map((l) => `${l[0]}${l[1] === '+' ? 'mais' : 'menos'}`).join('-')}` : '';
  const nomePadrao = `prancha-${peca}${partes.length ? `-${partes.join('-')}` : ''}${sufixoDaCopia}-${listaDeVistas.join('-')}.png`;
  const arquivo = resolve(REPO, saida ?? join(relative(REPO, OUT), nomePadrao));
  if (relative(REPO, arquivo).startsWith('..')) recusar(`--saida '${saida}' fica fora do repositório; a prancha é gravada dentro dele (padrão tools/bancadas/out/).`);
  if (extname(arquivo).toLowerCase() !== '.png') recusar(`--saida '${saida}' precisa terminar em .png.`);
  return { peca, vistas: listaDeVistas, fotos, reguas, regioes, espelhadas, partes, copia: ladosDaCopia.length ? ladosDaCopia.join(',') : null, disposicao: disp, arquivo, ancoras: listaDeVistas.map((_, i) => ancoras[i] ?? null) };
}

/**
 * Monta a prancha e grava o PNG e, ao lado, o JSON das medidas. `olhar` é o `olharBancada` (injetável no teste) e `chromium` o do
 * Playwright. Devolve `{ arquivo, json, medidas }`.
 */
export async function prancharReferencia(opcoes, { rotulo = 'foto', prazoDeCargaMs = null, olhar = null, chromium = null, lancar = null, logger = () => {} } = {}) {
  const pedido = lerPedido(opcoes);
  const olharBancada = olhar ?? (await import('./olhar-bancada.mjs')).olharBancada;
  const isolar = pedido.partes.length > 0;
  const nomeDoIsolado = `${pedido.partes.join(', ')}${pedido.copia ? `, cópia ${pedido.copia}` : ''}`;
  logger(`prancha: capturando ${pedido.peca}${isolar ? ` (${nomeDoIsolado} isolada)` : ''} nas vistas ${pedido.vistas.join(', ')}, em projeção ortográfica`);
  const r = await olharBancada({
    peca: pedido.peca, vistas: pedido.vistas, res: RESOLUCAO_DA_CAPTURA, projecao: 'ortografica', auditoria: true, capturarEmMemoria: true, medirContatos: false,
    projetar: PONTOS_DA_ESCALA,
    ...(isolar ? { selecionadas: pedido.partes, modo: 'isolar', focar: true, ...(pedido.copia ? { copia: pedido.copia } : {}) } : { enquadrar: true }),
    aoProgredir: logger,
    ...(prazoDeCargaMs ? { prazoDeCargaMs } : {}),
  });
  if (!r.ok) recusar(`a bancada recusou a captura: ${r.erro?.mensagem ?? ''}\n${r.stderr ?? ''}`.trim());
  const capturas = r.resultado.capturas;
  const escalas = r.resultado.vistas.map((v, i) => escalaDaVista(v.projecaoMm, capturas[i].largura));
  const eixos = r.resultado.vistas.map((v, i) => eixosDaVista(pedido.vistas[i], v.projecaoMm));

  const navegador = chromium ?? (await import('playwright')).chromium;
  const lancarChromium = lancar ?? (await import('./navegador.mjs')).lancarChromium;
  const browser = await lancarChromium(navegador, { webgl: false });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: `window.fundoDaCaixa = ${fundoDaCaixa.toString()};\nwindow.extensaoNaImagem = ${extensaoNaImagem.toString()};` });
    const medirTudo = () => page.evaluate(carregarEMedirNaPagina, {
      modelos: capturas.map((c) => dataUrl(c.dados, 'image/png')),
      fotos: pedido.fotos.map((f, i) => ({ url: dataUrl(readFileSync(f.abs), f.tipo), regiao: pedido.regioes[i] })),
      limiar: LIMIAR_DO_FUNDO,
    });
    let medidas = await medirTudo();
    /* a origem do modelo em px da imagem gravada: a projeção do ponto (0, 0, 0) da escala, que a bancada mede */
    const origensDoModelo = r.resultado.vistas.map((v, i) => {
      const fator = capturas[i].largura / v.projecaoMm.quadro[0];
      return [v.projecaoMm.pixels[0][0] * fator, v.projecaoMm.pixels[0][1] * fator];
    });
    /* o desenho que declara a origem em mm é recortado pela caixa do modelo e sobreposto pelas coordenadas; o que não pode vai pelo centro, dizendo por quê */
    const alinhamentos = pedido.vistas.map(() => ({ tipo: 'centro' }));
    let recortou = false;
    for (const [i, ancora] of pedido.ancoras.entries()) {
      if (!ancora) continue;
      if (ancora.motivo) { alinhamentos[i] = { tipo: 'centro', motivo: ancora.motivo }; continue; }
      const a = alinharPelasCoordenadas({
        modelo: { origemPx: origensDoModelo[i], extensao: medidas.modelos[i].extensao, pxPorMm: escalas[i] },
        desenho: { ...ancora, pxPorMm: pedido.reguas[i].pxPorMm, largura: medidas.fotos[i].largura, altura: medidas.fotos[i].altura },
      });
      if (a.ok) { pedido.regioes[i] = a.regiao; alinhamentos[i] = { tipo: 'coordenadas', caixaMm: a.caixaMm }; recortou = true; } else alinhamentos[i] = { tipo: 'centro', motivo: a.motivo };
    }
    if (recortou) medidas = await medirTudo();
    /* a conferência de que o lado e o giro estão certos: a silhueta do modelo precisa cair dentro do contorno do desenho */
    const aMedir = alinhamentos.map((a, i) => (a.tipo === 'coordenadas' ? i : -1)).filter((i) => i >= 0);
    if (aMedir.length) {
      const cob = await page.evaluate(medirCoberturaNaPagina, {
        limiar: LIMIAR_DO_FUNDO,
        linhas: aMedir.map((i) => ({
          indice: i, fundoDesenho: medidas.fotos[i].fundo, fundoModelo: medidas.modelos[i].fundo, origemModelo: origensDoModelo[i], kModelo: escalas[i],
          origemDesenho: pedido.ancoras[i].origemPx, kDesenho: pedido.reguas[i].pxPorMm,
        })),
      });
      for (const [j, i] of aMedir.entries()) {
        alinhamentos[i].cobertura = cob[j].total ? Math.round((cob[j].dentro / cob[j].total) * 1000) / 1000 : null;
        /* o desenho cujo interior é quase nulo tem o contorno aberto: a água entra pela fresta e a cobertura não mede lado nem giro */
        if (cob[j].interior < LIMITE_DO_INTERIOR) alinhamentos[i].contornoAberto = true;
      }
    }
    for (const [i, m] of medidas.fotos.entries()) {
      if (m.fora) recusar(`--regiao ${pedido.regioes[i].join(',')} cai fora da foto ${pedido.fotos[i].nome}, que tem ${m.largura} por ${m.altura} px.`);
    }
    const titulo = `${pedido.peca}${isolar ? `, ${pedido.partes.join(' e ')}${pedido.copia ? ` (só a cópia ${pedido.copia})` : ''} isolada` : ''}: modelo e ${rotulo === 'foto' ? 'foto de referência' : rotulo}`;
    const linhasDoPlano = pedido.vistas.map((vista, i) => ({
      vista,
      alinhamento: alinhamentos[i],
      modelo: { largura: medidas.modelos[i].largura, altura: medidas.modelos[i].altura, extensao: medidas.modelos[i].extensao, pxPorMm: escalas[i], eixos: eixos[i], origemPx: origensDoModelo[i] },
      foto: {
        origemPx: pedido.ancoras[i]?.origemPx ?? null,
        nome: pedido.fotos[i].nome, largura: medidas.fotos[i].largura, altura: medidas.fotos[i].altura, regiao: pedido.regioes[i],
        extensao: medidas.fotos[i].extensao, pxPorMm: pedido.reguas[i].pxPorMm, espelhar: pedido.espelhadas.includes(vista), regua: pedido.reguas[i],
      },
    }));
    /* uma captura da bancada serve a todas as disposições pedidas (`opcoes.tambem`: `{ disposicao, saida }`) */
    const gravar = async (disposicao, arquivo) => {
      const plano = disporPrancha({ titulo, rotulo, disposicao, linhas: linhasDoPlano });
      const png = await page.evaluate(desenharNaPagina, { largura: plano.largura, altura: plano.altura, fundo: plano.fundo, operacoes: plano.operacoes });
      mkdirSync(dirname(arquivo), { recursive: true });
      verificarCaminhoConfinado(arquivo, { raiz: REPO });
      writeFileSync(arquivo, Buffer.from(png, 'base64'));
      const json = arquivo.replace(/\.png$/i, '.json');
      const relato = {
        peca: pedido.peca, partes: pedido.partes, ...(pedido.copia ? { copia: pedido.copia, caixaDaCopiaMm: r.resultado.vistas[0]?.copia?.caixaMm ?? null } : {}), disposicao, escalaDaPrancha: plano.escala,
        largura: plano.largura, altura: plano.altura,
        linhas: plano.linhas.map((l, i) => ({ ...l, foto: { ...l.foto, regua: pedido.reguas[i] } })),
      };
      writeFileSync(json, `${JSON.stringify(relato, null, 2)}\n`);
      return { arquivo, json, medidas: relato };
    };
    const principal = await gravar(pedido.disposicao, pedido.arquivo);
    const tambem = opcoes.tambem ? { disposicao: opcoes.tambem.disposicao, ...(await gravar(opcoes.tambem.disposicao, resolve(REPO, opcoes.tambem.saida))) } : null;
    return { ...principal, ...(tambem ? { tambem } : {}) };
  } finally {
    await browser.close().catch(() => {});
  }
}

/* ---------- A prancha desenhada em mm (SVG) ---------- */

/* A vista que o nome da prancha sugere quando ninguém a declara; `vistas:critica` escolhe pela convenção das referências (o lateral sem orientação olha de -x) ou pelo que a receita declara em CRITICA.referencias. */
export const VISTA_DA_PRANCHA_DESENHADA = Object.freeze({ lateral: 'esquerda', frontal: 'frontal', traseira: 'traseira', superior: 'superior', inferior: 'inferior' });
const AMPLIACAO_DO_SVG = 3;
/* o que sai da imagem rasterizada: as cotas, os textos, e as linhas de eixo, de curva de caráter, de corte e as marcas, que são anotação e não forma */
export const COTAS_ESCONDIDAS = 'text, .cota, .ext, .cotat, .tit, .sub, .rot, .lmt, .cortet, .eixo, .carater, .corte, .lm';
export const CONCORDANCIA_DAS_ESCALAS = 0.005;

/** A caixa em px do que o desenho traça com a classe `contorno` (os pontos dos comandos M e L; outro comando é recusado). */
export function caixaDoContornoSvg(texto, nome = 'a prancha') {
  const xs = [];
  const ys = [];
  for (const m of texto.matchAll(/<path\b[^>]*\bclass="contorno"[^>]*\bd="([^"]*)"/g)) {
    if (/[^MLZ0-9eE.,\s+-]/.test(m[1])) recusar(`${nome}: o contorno usa um comando de caminho além de M, L e Z, que a leitura da caixa não cobre; desenhe o contorno em segmentos (a ferramenta de prancha já o faz).`);
    const n = m[1].match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) ?? [];
    for (let i = 0; i + 1 < n.length; i += 2) { xs.push(Number(n[i])); ys.push(Number(n[i + 1])); }
  }
  if (!xs.length) recusar(`${nome} não traça nenhum <path class="contorno">; sem ele a escala em mm não se mede.`);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/* os elementos de desenho que a caixa do que a folha desenha lê: o caminho só de M, L e Z, o polígono, a polilinha, a linha, o
   retângulo, o círculo e a elipse */
const NUMEROS = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi;
const atributo = (atributos, nome) => new RegExp(`\\s${nome}="([^"]*)"`).exec(` ${atributos}`)?.[1];
const pontosDoElemento = (tag, atributos) => {
  const n = (nome) => Number(atributo(atributos, nome) ?? 0);
  const pares = (texto) => { const v = (texto.match(NUMEROS) ?? []).map(Number); const r = []; for (let i = 0; i + 1 < v.length; i += 2) r.push([v[i], v[i + 1]]); return r; };
  switch (tag) {
    case 'path': { const d = atributo(atributos, 'd') ?? ''; return /[^MLZ0-9eE.,\s+-]/.test(d) ? null : pares(d); }
    case 'polygon': case 'polyline': return pares(atributo(atributos, 'points') ?? '');
    case 'line': return [[n('x1'), n('y1')], [n('x2'), n('y2')]];
    case 'rect': return [[n('x'), n('y')], [n('x') + n('width'), n('y') + n('height')]];
    case 'circle': return [[n('cx') - n('r'), n('cy') - n('r')], [n('cx') + n('r'), n('cy') + n('r')]];
    case 'ellipse': return [[n('cx') - n('rx'), n('cy') - n('ry')], [n('cx') + n('rx'), n('cy') + n('ry')]];
    default: return [];
  }
};

/**
 * A caixa em px do que a folha DESENHA: o contorno e todo elemento com classe que a rasterização mantém (as rodas, os painéis, os
 * vidros), sem as classes de `COTAS_ESCONDIDAS` e sem o que não tem classe (o fundo). O contorno da carroceria deixa de fora o que
 * fica abaixo dele, como as rodas até o chão, e o modelo da bancada as tem: a caixa que só o contorno dá recusava o alinhamento pelas
 * coordenadas (rodada 2 do carro de base, 2026-12-19). Devolve `{ caixa: [x0, y0, x1, y1], semLeitura }`, com `semLeitura` os
 * elementos de desenho que ela não lê (o caminho com curva), que ficam fora da caixa.
 */
export function caixaDoDesenhoSvg(texto, nome = 'a prancha') {
  const caixa = [...caixaDoContornoSvg(texto, nome)];
  const escondidas = new Set(COTAS_ESCONDIDAS.split(',').map((c) => c.trim()).filter((c) => c.startsWith('.')).map((c) => c.slice(1)));
  const semLeitura = [];
  for (const [, tag, atributos] of texto.matchAll(/<(path|polygon|polyline|line|rect|circle|ellipse)\b([^>]*)>/g)) {
    const classes = (atributo(atributos, 'class') ?? '').split(/\s+/).filter(Boolean);
    if (!classes.length || classes.some((c) => escondidas.has(c))) continue;
    const pontos = pontosDoElemento(tag, atributos);
    if (!pontos) { semLeitura.push(`${tag}.${classes.join('.')}`); continue; }
    for (const [x, y] of pontos) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      caixa[0] = Math.min(caixa[0], x); caixa[1] = Math.min(caixa[1], y); caixa[2] = Math.max(caixa[2], x); caixa[3] = Math.max(caixa[3], y);
    }
  }
  return { caixa, semLeitura };
}

/* a caixa [x0, y0, x1, y1] em px do desenho de W por H, na imagem girada `girar` graus no sentido horário */
function girarCaixa([x0, y0, x1, y1], girar, W, H) {
  if (girar === 90) return [H - y1, x0, H - y0, x1];
  if (girar === 180) return [W - x1, H - y1, W - x0, H - y0];
  if (girar === 270) return [y0, W - x1, y1, W - x0];
  return [x0, y0, x1, y1];
}

/**
 * Lê uma prancha `<lado>.prancha.svg` com o `<lado>.prancha.relatorio.json` ao lado e a deixa pronta para a prancha modelo e desenho: o
 * SVG ampliado e sem as cotas e os textos (`svg`), a régua e a região em px do raster, e a escala. A escala não é declarada no
 * desenho: vem da caixa do contorno em px e da caixa em mm que o relatório da prancha grava, e as duas direções precisam concordar em 0,5%.
 * Devolve `{ svg, vista, regua, regiao, pxPorMm, caixaMm, caixaImagemMm, caixaDesenhadaMm, semLeitura, origemPx, larguraMm, alturaMm }`, com
 * `caixaImagemMm` a caixa do contorno e `caixaDesenhadaMm` a do que a folha desenha (`caixaDoDesenhoSvg`), em mm na imagem girada.
 */
export function lerPranchaDesenhada(caminhoSvg, { ler = (c) => readFileSync(c, 'utf8'), existe = existsSync, girar = 0, vista: vistaDeclarada = null } = {}) {
  if (![0, 90, 180, 270].includes(girar)) recusar(`girar ${girar}: a prancha desenhada gira em múltiplos de 90 graus, no sentido horário (0, 90, 180 ou 270).`);
  const nome = basename(caminhoSvg);
  const lado = /^(.*)\.prancha\.svg$/.exec(nome)?.[1] ?? '';
  /* a vista declarada por quem chama (a de `vistaDaPranchaDesenhada`) vale; sem ela, o último pedaço do nome */
  const vista = vistaDeclarada ?? VISTA_DA_PRANCHA_DESENHADA[lado.split(/[^a-z]+/i).pop()?.toLowerCase()] ?? null;
  if (!vista) recusar(`${nome}: o nome da prancha desenhada é <lado>.prancha.svg, com o lado em ${Object.keys(VISTA_DA_PRANCHA_DESENHADA).join(', ')}.`);
  const relatorio = caminhoSvg.replace(/\.svg$/i, '.relatorio.json');
  if (!existe(relatorio)) recusar(`${nome}: falta ${basename(relatorio)} ao lado, que dá a caixa do desenho em mm (o relatório que o script da prancha grava).`);
  let porVistaDoRelatorio;
  try { porVistaDoRelatorio = JSON.parse(ler(relatorio))?.relatorio?.porVista ?? {}; } catch (erro) { recusar(`${basename(relatorio)} não se lê como JSON (${erro.message}); gere o relatório de novo com o script da prancha.`); }
  const caixa = Object.values(porVistaDoRelatorio)[0]?.caixa;
  if (!caixa || ![caixa.xMin, caixa.xMax, caixa.yMin, caixa.yMax].every(Number.isFinite)) recusar(`${basename(relatorio)} não traz relatorio.porVista.<vista>.caixa com xMin, xMax, yMin e yMax em mm.`);
  let texto;
  try { texto = ler(caminhoSvg); } catch (erro) { recusar(`${nome} não se lê (${erro.message}).`); }
  let [x0, y0, x1, y1] = caixaDoContornoSvg(texto, nome);
  const trocam = girar === 90 || girar === 270;
  /* o relatório dá a caixa do desenho como foi traçado; a imagem girada troca a largura e a altura em mm junto com as de px */
  const larguraMm = trocam ? caixa.yMax - caixa.yMin : caixa.xMax - caixa.xMin;
  const alturaMm = trocam ? caixa.xMax - caixa.xMin : caixa.yMax - caixa.yMin;
  /* o desenho precisa ter a origem do viewBox em 0 0, o tamanho em px igual ao do viewBox e o contorno fora de grupo com transformação: do contrário a caixa lida em px não é a que a imagem mostra */
  const abertura0 = /<svg\b[^>]*>/.exec(texto)?.[0] ?? '';
  const medidaDoDesenho = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(abertura0);
  if (!medidaDoDesenho || Number(medidaDoDesenho[1]) !== 0 || Number(medidaDoDesenho[2]) !== 0) recusar(`${nome}: a prancha desenhada abre com <svg viewBox="0 0 <largura> <altura>">, e este abre com ${medidaDoDesenho ? `origem ${medidaDoDesenho[1]} ${medidaDoDesenho[2]}` : 'outro formato'}; a escala em mm se mede nessa origem.`);
  const [W, H] = [Number(medidaDoDesenho[3]), Number(medidaDoDesenho[4])];
  for (const [atributo, esperado] of [['width', W], ['height', H]]) {
    const dado = new RegExp(`\\s${atributo}="([^"]*)"`).exec(abertura0)?.[1];
    if (dado !== undefined && !/^\d+(\.\d+)?$/.test(dado.trim())) recusar(`${nome}: ${atributo}="${dado}" não é só um número em px (unidade como px, mm ou %, não vale); a escala em mm se mede com o tamanho em px igual ao do viewBox.`);
    if (dado !== undefined && Number(dado) !== esperado) recusar(`${nome}: ${atributo}="${dado}" difere do viewBox (${esperado}); a escala em mm se mede com o tamanho em px igual ao do viewBox.`);
  }
  /* `transform` recusa onde a caixa do contorno em px deixaria de valer: no traço, nos elementos que a rasterização mantém e nos grupos que os contêm. Os que a rasterização tira antes (texto e as classes de COTAS_ESCONDIDAS, como o rótulo de cota girado) não contam. */
  const escondidas = new Set(COTAS_ESCONDIDAS.split(',').map((c) => c.trim()).filter((c) => c.startsWith('.')).map((c) => c.slice(1)));
  for (const [tag, nomeDaTag, atributos] of texto.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)>/g)) {
    if (/^(text|tspan|style|title|desc)$/i.test(nomeDaTag)) continue;
    const classes = (/\bclass="([^"]*)"/.exec(atributos)?.[1] ?? '').split(/\s+/);
    if (classes.some((c) => escondidas.has(c))) continue;
    if (/\btransform\s*[=:]/i.test(atributos)) recusar(`${nome}: há 'transform' em ${tag.slice(0, 60)}… (atributo ou style), que a rasterização mantém, e a caixa do contorno lida em px não vale com ele; desenhe sem transformação.`);
  }
  [x0, y0, x1, y1] = girarCaixa([x0, y0, x1, y1], girar, W, H);
  const k = (x1 - x0) / larguraMm;
  const kAltura = (y1 - y0) / alturaMm;
  if (!(k > 0) || Math.abs(kAltura - k) > k * CONCORDANCIA_DAS_ESCALAS) {
    recusar(`${nome}: o contorno mede ${(x1 - x0).toFixed(1)} x ${(y1 - y0).toFixed(1)} px e o relatório diz ${larguraMm.toFixed(1)} x ${alturaMm.toFixed(1)} mm, ${k.toFixed(4)} e ${kAltura.toFixed(4)} px/mm, que passam de 0,5% de diferença; o desenho e o relatório não são da mesma rodada.`);
  }
  const folga = Math.max(8, 0.04 * Math.max(x1 - x0, y1 - y0));
  const f = AMPLIACAO_DO_SVG;
  const abertura = /<svg\b[^>]*>/.exec(texto);
  if (!abertura || !/\bviewBox=/.test(abertura[0])) recusar(`${nome} não abre com <svg viewBox=...>.`);
  let ampliada = abertura[0].replace(/\s(width|height)="([\d.]+)"/g, (_, atributo, valor) => ` ${atributo}="${Number(valor) * f}"`);
  let miolo = texto.slice(abertura.index + abertura[0].length).replace(/<\/svg>\s*$/, '');
  if (girar) {
    const matriz = { 90: `0 1 -1 0 ${H} 0`, 180: `-1 0 0 -1 ${W} ${H}`, 270: `0 -1 1 0 0 ${W}` }[girar];
    ampliada = ampliada.replace(/viewBox="[^"]*"/, `viewBox="0 0 ${trocam ? H : W} ${trocam ? W : H}"`).replace(/\swidth="([\d.]+)"/, () => ` width="${(trocam ? H : W) * f}"`).replace(/\sheight="([\d.]+)"/, () => ` height="${(trocam ? W : H) * f}"`);
    miolo = `<g transform="matrix(${matriz})">${miolo}</g>`;
  }
  const svg = `${texto.slice(0, abertura.index)}${ampliada}<style>${COTAS_ESCONDIDAS} { display: none }</style>${miolo}</svg>\n`;
  const regiao = [x0 - folga, y0 - folga, x1 + folga, y1 + folga].map((v) => Math.max(0, Math.round(v * f)));
  /* a caixa em mm do relatório, na imagem já girada: h para a direita e v para cima (girar 90: h = y e v = -x; 180: h = -x e v = -y; 270: h = -y e v = x) */
  const paraImagem = { 0: (x, y) => [x, y], 90: (x, y) => [y, -x], 180: (x, y) => [-x, -y], 270: (x, y) => [-y, x] }[girar];
  const cantos = [[caixa.xMin, caixa.yMin], [caixa.xMax, caixa.yMax]].map(([x, y]) => paraImagem(x, y));
  const caixaImagemMm = [Math.min(cantos[0][0], cantos[1][0]), Math.min(cantos[0][1], cantos[1][1]), Math.max(cantos[0][0], cantos[1][0]), Math.max(cantos[0][1], cantos[1][1])];
  /* o canto de cima à esquerda do contorno é (hMin, vMax); a origem em mm cai a `h * k` px dele */
  const origemPx = [x0 * f - caixaImagemMm[0] * k * f, y0 * f + caixaImagemMm[3] * k * f];
  /* a caixa em mm do que a folha desenha (o contorno e o resto que a rasterização mantém, como as rodas), pela mesma escala e origem */
  const desenhado = caixaDoDesenhoSvg(texto, nome);
  const [d0, d1, d2, d3] = girarCaixa(desenhado.caixa, girar, W, H);
  const r1 = (v) => Math.round(v * 10) / 10;
  const caixaDesenhadaMm = [r1((d0 * f - origemPx[0]) / (k * f)), r1((origemPx[1] - d3 * f) / (k * f)), r1((d2 * f - origemPx[0]) / (k * f)), r1((origemPx[1] - d1 * f) / (k * f))];
  return {
    svg, vista, regua: `${Math.round((x1 - x0) * f * 100) / 100}=${Math.round(larguraMm * 100) / 100}`, regiao: regiao.join(','), pxPorMm: k * f, caixaMm: caixa, caixaImagemMm,
    caixaDesenhadaMm, semLeitura: desenhado.semLeitura, origemPx, larguraMm, alturaMm,
  };
}

/**
 * A prancha modelo e desenho: o modelo na vista da bancada que cada prancha desenhada mostra, ao lado do desenho ou sobreposto a ele,
 * na mesma escala em mm. `pranchas` é `[{ caminho, vista? }]` (a `vista` declarada vale no lugar da do nome); grava `<saida>` e, ao lado,
 * o SVG ampliado de cada uma. Devolve `{ arquivo, json, medidas, vistas }`.
 */
export async function prancharDesenhadas({ peca, pranchas, saida, disposicao = 'lado', sobreposta = null, espelhar = [], prazoDeCargaMs = null }, dependencias = {}) {
  if (!pranchas?.length) recusar('prancharDesenhadas pede ao menos uma prancha.');
  /* cada prancha é lida e recusada por si: uma ruim não derruba as outras */
  const recusadas = [];
  const lidas = [];
  for (const p of pranchas) {
    try { lidas.push({ ...lerPranchaDesenhada(p.caminho, { ...(dependencias.leitura ?? {}), girar: p.girar ?? 0, vista: p.vista ?? null }), caminho: p.caminho, girar: p.girar ?? 0, referencial: p.referencial }); } catch (erro) {
      recusadas.push(erro.message.startsWith(basename(p.caminho)) ? erro.message : `${basename(p.caminho)}: ${erro.message}`);
    }
  }
  if (!lidas.length) recusar(`nenhuma prancha desenhada se leu: ${recusadas.join(' | ')}`);
  const vistas = lidas.map((l) => l.vista);
  const arquivos = lidas.map((l, i) => {
    const arquivo = saida.replace(/\.png$/i, `-${vistas[i]}.svg`);
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, l.svg);
    return arquivo;
  });
  const resultado = await prancharReferencia({
    peca, vistas: vistas.join(','), foto: arquivos.join(';'), regua: lidas.map((l) => l.regua).join(';'), regiao: lidas.map((l) => l.regiao).join(';'),
    disposicao, espelhar: espelhar.join(','), saida,
    /* a origem em mm só vale com a peça no referencial do desenho, o que a receita declara em CRITICA.pranchas (referencial: true); fora disso, o centro, dizendo por quê */
    ancoras: lidas.map((l) => (l.referencial === true
      ? { origemPx: l.origemPx, caixaMm: l.caixaDesenhadaMm }
      : { motivo: l.referencial === false ? 'a receita declara referencial: false em CRITICA.pranchas: a peça não está no referencial do desenho, e o alinhamento é pelo centro de propósito' : 'a receita não declara em CRITICA.pranchas que a peça está no referencial do desenho (referencial: true), e a peça de referencial próprio ou em pose de montagem cairia fora do lugar' })),
    ...(sobreposta ? { tambem: { disposicao: 'sobreposto', saida: sobreposta } } : {}),
  }, { ...dependencias, rotulo: 'prancha desenhada', ...(prazoDeCargaMs ? { prazoDeCargaMs } : {}) });
  return { ...resultado, vistas, recusadas, lidas: lidas.map(({ caminho, larguraMm, alturaMm, pxPorMm, girar }, i) => ({ caminho, vista: vistas[i], larguraMm, alturaMm, pxPorMm, girar, alinhamento: resultado.medidas.linhas[i]?.alinhamento ?? null })) };
}

/* ---------- A CLI ---------- */

export const OPCOES_DA_CLI = ['peca', 'foto', 'regua', 'regiao', 'vistas', 'parte', 'copia', 'disposicao', 'espelhar', 'saida'];

export const AJUDA = `node tools/modelar/prancha-de-referencia.mjs <peça> --foto=<arquivo> --regua=<medida> [opções]
Monta a prancha modelo e foto: a vista ortográfica da peça (ou da parte isolada) ao lado da foto de referência, na mesma escala em mm.
A escala do modelo vem da câmera da bancada; a da foto, da régua. Grava o PNG e, ao lado, um JSON com as escalas e as extensões em mm.
Cada linha diz, na prancha e no JSON (modelo.eixos), para onde os eixos do modelo caem na imagem da vista, pela frase de lado conferida
com a câmera (na direita, +z fica à esquerda): se a foto mostra a frente do outro lado, use --espelhar.

  --foto=<arquivo>       a foto de referência, jpg, png ou webp (a de terceiro fica fora do repositório, em tmp/)
  --regua=<px>=<mm>      uma medida conhecida da foto: o comprimento em px e o mesmo em mm (ex.: 649=670, o pneu de 670 mm)
  --regua=x0,y0,x1,y1=<mm>  a mesma medida pelos dois pontos dela na foto, em px (ex.: 1162,738,1811,738=670)
  --regiao=<x0,y0,x1,y1|auto>  a caixa da foto a mostrar, em px (dois cantos opostos); auto (padrão) é a extensão do que não é fundo
  --vistas=<a,b>         as vistas ortográficas de eixo, uma linha da prancha por vista: ${VISTAS_DA_PRANCHA.join(', ')} (padrão direita)
  --parte=<a,b>          isola e enquadra estas partes, como --selecionadas=<a,b> --modo=isolar --focar da bancada; sem ela, a peça inteira
  --copia=<eixo><+|->[,...]  com --parte: só a cópia da parte repetida do lado pedido do centro dela, em cada eixo (ex.: --parte=pedais --copia=x-, o pedal de x negativo), isolada e enquadrada sozinha, como --copia da bancada
  --espelhar=<a,b>       espelha a foto nestas vistas, quando ela olha a peça do lado oposto ao da vista (ex.: a frente à direita na foto e à esquerda na vista)
  --disposicao=<lado|sobreposto>  lado (padrão): modelo à esquerda e foto à direita; sobreposto: o modelo translúcido sobre a foto, pelo centro das extensões
  --saida=<arquivo.png>  dentro do repositório (padrão tools/bancadas/out/prancha-<peça>[-<partes>][-copia-<lados>]-<vistas>.png); sobrescreve a prancha anterior

Com mais de uma vista, --foto, --regua e --regiao levam um valor por vista separado por ';' (entre aspas no shell), ou um só, que vale para todas:
  node tools/modelar/prancha-de-referencia.mjs bicicleta-urbana --parte=selim --vistas=direita,frontal --espelhar=direita \\
    --foto='tmp/bicicleta/lateral.jpg;tmp/bicicleta/frontal.webp' --regua='1162,738,1811,738=670;654,80,1345,80=680' \\
    --regiao='560,110,870,240;880,150,1100,260'

A medição livre na foto (máscara por cor, varredura por linha ou coluna) continua por script; a régua e a região daqui servem a ele.
Plano: docs/modelar/planos/2026-11-16-comparar-com-a-referencia.md`;

export async function comoCLI(argv, { logger = (l) => process.stderr.write(`${l}\n`), ...injetar } = {}) {
  if (argv.includes('--ajuda') || argv.includes('--help') || argv.includes('-h')) return { codigo: 0, stdout: `${AJUDA}\n`, stderr: '' };
  try {
    const lido = lerArgumentos(argv, { opcoes: OPCOES_DA_CLI, bandeiras: [], posicional: { nome: 'a peça', obrigatorio: false } });
    const r = await prancharReferencia({
      peca: lido.opcao('peca') ?? lido.posicional, foto: lido.opcao('foto'), regua: lido.opcao('regua'), regiao: lido.opcao('regiao'),
      vistas: lido.opcao('vistas'), parte: lido.opcao('parte'), copia: lido.opcao('copia'), disposicao: lido.opcao('disposicao'), espelhar: lido.opcao('espelhar'),
      saida: lido.opcao('saida'),
    }, { logger, ...injetar });
    const linhas = r.medidas.linhas.map((l) => `  ${l.vista}: modelo ${l.modelo.extensaoMm.join(' x ')} mm (${casa(l.modelo.pxPorMm)} px/mm); foto ${l.foto.extensaoMm.join(' x ')} mm (${casa(l.foto.pxPorMm)} px/mm)${l.foto.espelhada ? ', espelhada' : ''}${l.modelo.eixos ? `\n    eixos do modelo: ${l.modelo.eixos.frase}` : ''}`);
    return { codigo: 0, stdout: `prancha: ${r.arquivo}\nmedidas: ${r.json}\nescala da prancha: ${casa(r.medidas.escalaDaPrancha)} px/mm\n${linhas.join('\n')}\n`, stderr: '' };
  } catch (erro) {
    return { codigo: erro instanceof ErroDePrancha || /argumento|opção|bandeira/i.test(erro.message) ? 2 : 1, stdout: '', stderr: `prancha-de-referencia: ${erro.message}\n` };
  }
}

const executadoComoCLI = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (executadoComoCLI) {
  const argv = process.argv.slice(2);
  const fechar = iniciarRegistro('prancha-de-referencia', argv.find((a) => a.startsWith('--peca='))?.slice(7) ?? argv.find((a) => !a.startsWith('-')));
  const r = await comoCLI(argv);
  process.stdout.write(r.stdout);
  process.stderr.write(r.stderr);
  fechar({ codigo: r.codigo, prometeu: [], medidas: null, erro: r.codigo ? r.stderr.trim() : null });
  process.exit(r.codigo);
}
