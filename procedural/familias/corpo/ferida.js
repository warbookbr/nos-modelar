/* ferida.js — a ferida aberta na pele, a mesma no rosto e no corpo: uma elipse irregular dentro de um lugar da malha, com a beira saltada, a parede e o fundo.
   O lugar é uma volta de pontos sem furo. A elipse não chega à volta, e por isso as faces vizinhas não mudam e a malha continua fechada. */
import { cruz, distancia, escalar, menos, soma, unitario, vezes } from '../../../modulos/movimento/src/vetor.js';

const RAD = Math.PI / 180;
/** As medidas de uma ferida, em milímetro e grau: `comprido` e `largo` são meias medidas, e `eixo` gira a ferida a partir da horizontal.
   `barras` é quantos ossos a atravessam na largura, como as costelas. */
export const FERIDA = Object.freeze({ comprido: 18, largo: 12, eixo: 0, irregular: 0.6, giro: 0, borda: 2.5, fundo: 6, talude: 4, beira: 'pele', parede: 'ferida', miolo: 'boca', barras: 0 });
const DENTADO = [1, 0.62, 1.12, 0.8, 1.2, 0.7, 0.95, 0.6, 1.1, 0.75];

/** As direções ao longo da ferida e na largura dela, no plano da pele; `fora` é a normal. */
export function eixosDaFerida(f, fora) {
  const cima = unitario(menos([0, 1, 0], vezes(fora, fora[1]))), lado = cruz(cima, fora), g = f.eixo * RAD;
  return { ao: soma(vezes(lado, Math.cos(g)), vezes(cima, Math.sin(g))), cruza: soma(vezes(cima, Math.cos(g)), vezes(lado, -Math.sin(g))) };
}

/**
 * Abre a ferida. `volta` são os vértices em volta do lugar, no sentido em que as faces dele correm; `centro`, o meio da pele ali; `ponto(p, k, u)` cria o vértice da
 * posição p, que fica na direção do ponto k da volta e a u do caminho entre o centro (0) e ele (1); `face(vs, zona)` cria a face. Devolve o centro e a normal.
 */
export function abrirFerida({ lugar, volta, centro: c, ponto, face }, medidas) {
  const f = { ...FERIDA, ...medidas }; const B = volta.map(lugar), k = volta.length;
  const n = unitario(B.map((p, i) => cruz(menos(p, c), menos(B[(i + 1) % k], c))).reduce(soma)); const { ao, cruza } = eixosDaFerida(f, n);
  const raios = B.map((p, i) => {
    const d = menos(p, c), u = escalar(d, ao), v = escalar(d, cruza), t = Math.hypot(u, v), x = u / t, y = v / t; const jeito = 1 + (DENTADO[(i + f.giro) % DENTADO.length] - 1) * f.irregular;
    return { x, y, t, h: escalar(d, n) / t, r: Math.min(t * 0.95, jeito / Math.hypot(x / f.comprido, y / f.largo)) };
  });
  const em = (q, r, z, i) => ponto(soma(soma(soma(c, vezes(ao, q.x * r)), vezes(cruza, q.y * r)), vezes(n, z)), i, r / q.t);
  const borda = raios.map((q, i) => em(q, q.r, q.h * q.r + f.borda, i)), dentro = raios.map((q, i) => em(q, Math.max(2, q.r - f.talude), q.h * q.r * 0.6 - f.fundo, i));
  const meio = ponto(soma(c, vezes(n, -f.fundo - 2)), 0, 0);
  for (let i = 0; i < k; i += 1) { const j = (i + 1) % k; for (const [a, b, z] of [[volta, borda, f.beira], [borda, dentro, f.parede]]) { face([a[i], a[j], b[j]], z); face([a[i], b[j], b[i]], z); } face([dentro[i], dentro[j], meio], f.miolo); }
  for (let i = 0; i < f.barras; i += 1) barra({ ponto, face }, (x, y, z) => soma(soma(soma(c, vezes(ao, x)), vezes(cruza, y)), vezes(n, z)), f, i, raios.map((q) => { const t = Math.max(2, q.r - f.talude); return [q.x * t, q.y * t]; }));
  return { c, n, f };
}
/* um osso de três quinas que atravessa a ferida na largura, sem encostar na parede; `chao` é a volta do fundo, no plano da ferida */
function barra({ ponto, face }, em, f, i, chao) {
  const passo = 2 * f.comprido / (f.barras + 1), x = (i + 1) * passo - f.comprido, meia = passo * 0.27;
  const alcance = (s) => Math.min(...[-1, -0.5, 0, 0.5, 1].map((q) => q * meia).flatMap((d) => chao.map(([x0, y0], k) => { const [x1, y1] = chao[(k + 1) % chao.length], u = (x + d - x0) / (x1 - x0); const y = s * (y0 + (y1 - y0) * u); return u >= 0 && u <= 1 && y > 0 ? y : Infinity; })));
  const [a, b] = [-1, 1].map((s) => { const y = alcance(s); return [[-meia, -f.fundo * 0.6], [meia, -f.fundo * 0.6], [0, -f.fundo * 0.1]].map(([dx, z]) => ponto(em(x + dx, s * Math.max(1, (Number.isFinite(y) ? y : 2) - 3), z), 0, 0)); });
  for (let k = 0; k < 3; k += 1) { const j = (k + 1) % 3; face([a[k], b[j], a[j]], 'osso'); face([a[k], b[k], b[j]], 'osso'); } face(a, 'osso'); face([b[0], b[2], b[1]], 'osso');
}
/** A ferida pintada, para a versão de longe: só o contorno na pele, sem relevo nem parede. */
export function pintarFerida({ lugar, volta, centro: c, ponto, face }, medidas) {
  const f = { ...FERIDA, ...medidas }; const B = volta.map(lugar), k = volta.length; const n = unitario(B.map((p, i) => cruz(menos(p, c), menos(B[(i + 1) % k], c))).reduce(soma)); const { ao, cruza } = eixosDaFerida(f, n);
  const anel = B.map((p, i) => { const d = menos(p, c), t = Math.hypot(escalar(d, ao), escalar(d, cruza)); const r = Math.min(0.9, 1 / Math.hypot(escalar(d, ao) / f.comprido, escalar(d, cruza) / f.largo)); return ponto(soma(c, vezes(d, r)), i, r + 0 * t); });
  const meio = ponto(c, 0, 0); for (let i = 0; i < k; i += 1) { const j = (i + 1) % k; face([volta[i], volta[j], anel[j]], f.beira); face([volta[i], anel[j], anel[i]], f.beira); face([anel[i], anel[j], meio], f.parede); }
  return { c, n, f, tamanho: distancia(c, B[0]) };
}
