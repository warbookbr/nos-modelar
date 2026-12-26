/* imagem-de-cor.js — as imagens de cor que um material cita por gerador: `imagem: { gerador: 'xadrez', lado: 512, quadrado: 32 }`. A imagem nunca vem de arquivo: sai
   daqui, em inteiro, igual em toda máquina. O lugar de cada face nela é a coordenada que a face traz (`face.uv`), com v para baixo. */
import { ErroDeTextura } from './erro.js';

const LADOS = Object.freeze([256, 512, 1024]);
/** Os geradores e os campos de cada um: os valores aceitos (`opcoes`, ou a conferência própria em `confere`) e o padrão. Quem pinta algo do domínio dele se apresenta por `registrarGerador`. */
export const GERADORES = {
  /* a prova do lugar: quadrados numerados da esquerda para a direita e de cima para baixo */
  xadrez: Object.freeze({ lado: { opcoes: LADOS, padrao: 512 }, quadrado: { opcoes: Object.freeze([16, 32, 64]), padrao: 32 } }),
};
/**
 * Põe um gerador na lista. `campos` segue o formato de `GERADORES`; `pintar(imagem)` devolve `{ largura, altura, rgba }` e é determinístico. O campo com `confere(valor)`
 * não tem padrão: é obrigatório, e o que a conferência devolve é o que fica na declaração. O nome já dado é recusado.
 */
export function registrarGerador(nome, campos, pintar) {
  if (Object.hasOwn(GERADORES, nome) || Object.hasOwn(PINTAR, nome)) throw new ErroDeTextura(`o gerador '${nome}' já existe.`);
  GERADORES[nome] = Object.freeze(campos); PINTAR[nome] = pintar;
}

/** A declaração conferida e completa. Campo ou valor que não serve é recusado com o nome dele. */
export function normalizarImagem(imagem) {
  if (!imagem || typeof imagem !== 'object' || Array.isArray(imagem)) throw new ErroDeTextura(`precisa ser objeto { gerador, ... } (recebido ${JSON.stringify(imagem)}); a imagem sai de um gerador, nunca de arquivo.`);
  const { gerador, ...resto } = imagem; if (typeof gerador !== 'string' || !Object.hasOwn(GERADORES, gerador)) throw new ErroDeTextura(`o gerador ${JSON.stringify(gerador)} não existe; existem: ${Object.keys(GERADORES).join(', ')}.`);
  const campos = GERADORES[gerador]; for (const k of Object.keys(resto)) if (!Object.hasOwn(campos, k)) throw new ErroDeTextura(`o gerador '${gerador}' não tem o campo '${k}'; tem: ${Object.keys(campos).join(', ')}.`);
  return Object.freeze({ gerador, ...Object.fromEntries(Object.entries(campos).map(([k, { opcoes, padrao, confere }]) => {
    const v = resto[k] ?? padrao; if (confere) { if (v === undefined) throw new ErroDeTextura(`o gerador '${gerador}' precisa do campo '${k}'.`); try { return [k, confere(v)]; } catch (e) { throw new ErroDeTextura(`'${k}': ${e.message}`); } }
    if (!opcoes.includes(v)) throw new ErroDeTextura(`'${k}' é um de ${opcoes.join(', ')} (recebido ${JSON.stringify(v)}).`); return [k, v];
  })) });
}

/* os algarismos em 3 por 5 pontos, uma linha por número */
const ALGARISMOS = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
/* a cor clara e a escura de cada faixa de duas linhas de quadrados */
const FAIXAS = [[[244, 200, 196], [150, 44, 40]], [[246, 222, 178], [150, 92, 16]], [[240, 240, 176], [112, 112, 20]], [[200, 236, 188], [44, 116, 44]], [[184, 236, 228], [20, 112, 108]], [[190, 214, 246], [36, 76, 156]], [[214, 200, 246], [88, 52, 156]], [[246, 200, 236], [148, 40, 120]]];
function xadrez({ lado, quadrado }) {
  const rgba = new Uint8ClampedArray(lado * lado * 4), colunas = lado / quadrado; const pintar = (x, y, cor) => { const i = 4 * (y * lado + x); rgba[i] = cor[0]; rgba[i + 1] = cor[1]; rgba[i + 2] = cor[2]; rgba[i + 3] = 255; };
  for (let b = 0; b < colunas; b += 1) for (let a = 0; a < colunas; a += 1) {
    const [clara, escura] = FAIXAS[(b >> 1) % FAIXAS.length], [fundo, tinta] = (a + b) % 2 ? [escura, clara] : [clara, escura]; for (let y = 0; y < quadrado; y += 1) for (let x = 0; x < quadrado; x += 1) pintar(a * quadrado + x, b * quadrado + y, fundo);
    const texto = String(b * colunas + a), k = Math.max(1, Math.floor((quadrado - 2) / 15)), k2 = texto.length * 4 * k - k <= quadrado - 2 ? k : 1, x0 = a * quadrado + ((quadrado - texto.length * 4 * k2 + k2) >> 1), y0 = b * quadrado + ((quadrado - 5 * k2) >> 1);
    [...texto].forEach((c, n) => ALGARISMOS[c].forEach((linha, y) => { for (let x = 0; x < 3; x += 1) if ((linha >> (2 - x)) & 1) for (let q = 0; q < k2 * k2; q += 1) pintar(x0 + (n * 4 + x) * k2 + (q % k2), y0 + y * k2 + Math.floor(q / k2), tinta); }));
  }
  return { largura: lado, altura: lado, rgba };
}
const PINTAR = { xadrez };
/** `{ largura, altura, rgba }` da imagem declarada, em sRGB, com a primeira linha em v = 0. */
export function gerarImagemDeCor(imagem) { const i = normalizarImagem(imagem); return PINTAR[i.gerador](i); }
