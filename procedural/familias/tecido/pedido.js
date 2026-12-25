/* pedido.js — dos parâmetros da família (`familia.json`) ao pedido do `vestir`, em milímetro. O móvel fica com o fundo em z = 0 e a frente em
   +z; o encosto erguido gira em torno do fim dele, onde uma curva de 130 mm para cada lado o liga à parte plana. */
import { dobrar, enrolar, pender } from './formas.js';
import { vestir } from './vestir.js';

export const CURVA_DO_ENCOSTO = 130;
const centesimo = (v) => Math.round(v * 100) / 100;

/** A linha do alto do móvel, [z, y] de trás para a frente. */
export function perfilDoMovel({ comprimento, altura, comprimentoDoEncosto: e, anguloDoEncosto }) {
  if (!e || !anguloDoEncosto) return [[0, altura], [comprimento, altura]];
  const a = anguloDoEncosto * Math.PI / 180; const no = (s) => [centesimo(e - s * Math.cos(a)), centesimo(altura + s * Math.sin(a))];
  const inicio = no(CURVA_DO_ENCOSTO); const curva = [0.25, 0.5, 0.75].map((t) => [0, 1].map((k) => centesimo((1 - t) ** 2 * inicio[k] + 2 * (1 - t) * t * [e, altura][k] + t * t * [e + CURVA_DO_ENCOSTO, altura][k])));
  return [no(e), inicio, ...curva, [e + CURVA_DO_ENCOSTO, altura], [comprimento, altura]];
}

export function pedidoDoTecido(p) {
  return {
    movel: { largura: p.largura, altura: p.altura, grosso: p.grosso, perfil: perfilDoMovel(p), parede: p.vaoLateral ? p.largura / 2 + p.vaoLateral : null, fundo: p.vaoNaFrente ? p.comprimento + p.vaoNaFrente : null, chao: p.chao },
    pano: { lados: p.lados, tras: p.tras, frente: p.frente, espessura: p.espessura, sobra: p.sobra, dobras: p.dobras },
    nivel: p.triangulos <= 300 ? 'simples' : p.triangulos <= 800 ? 'medio' : 'detalhado', triangulos: p.triangulos,
  };
}

const MODOS = {
  cair: { faz: (p) => vestir(pedidoDoTecido(p)), usa: ['largura', 'comprimento', 'altura', 'grosso', 'comprimentoDoEncosto', 'anguloDoEncosto', 'lados', 'tras', 'frente', 'espessura', 'sobra', 'dobras', 'triangulos', 'vaoLateral', 'vaoNaFrente', 'chao'] },
  pender: { faz: pender, usa: ['larguraEmCima', 'larguraEmbaixo', 'alturaDaCortina', 'argolas', 'franzido', 'caimento', 'alturaDaFaixa', 'espessura', 'triangulos'] },
  dobrar: { faz: dobrar, usa: ['larguraDobrada', 'profundidadeDobrada', 'alturaDobrada', 'vezesAoMeio', 'triangulos'] },
  enrolar: { faz: enrolar, usa: ['comprimentoDoRolo', 'diametroDoRolo', 'voltas', 'triangulos'] },
};

/** O pano do `modo`, pelos parâmetros que o modo usa. A mesma chamada aparece várias vezes no mesmo processo (a peça, as medidas, a
    exportação) e a queda é a parte cara, por isso o último feito fica guardado, só pelos parâmetros do modo. */
const guardados = new Map();
export function tecido(p) {
  const { faz, usa } = MODOS[p.modo]; const pedido = Object.fromEntries(usa.map((n) => [n, p[n]])); const chave = JSON.stringify([p.modo, pedido]);
  if (!guardados.has(chave)) { if (guardados.size >= 16) guardados.delete(guardados.keys().next().value); guardados.set(chave, faz(pedido)); }
  return guardados.get(chave);
}
