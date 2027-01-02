/* realista-lisa-peito.js — o tronco da carcaça lisa: uma casca clara só na frente, larga e quase reta até embaixo, com a mudança de plano num arco raso; os flancos recolhidos, com as
   tomadas e as luzes de estado; e as costas numa casca só, com a bateria embutida e as saídas de ar.
   Devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, todas no osso do tronco. */
import { GOLA_ATRAS, gola } from './realista-lisa-cabeca.js';
import { loft, miolo, moldura } from './realista-tronco-casca.js';
import { LADOS, aro, juntar, placa, porAltura, retangulo, revolucao } from './realista-tronco-pecas.js';

/* as peças do peito, dos flancos e das costas de placas que esta troca; o pescoço e a cabeça continuam */
export const SAEM_DO_PEITO = new Set(['miolo-do-peito', 'peitoral', 'placa-das-claviculas', 'casca-das-costelas', 'ventre', 'ilharga', 'rebaixos-do-peito', 'parafusos-do-peito', 'flanco', 'tampa-de-servico', 'rebaixos-da-tampa', 'parafusos-da-tampa',
  'tomada-de-carga', 'tampa-da-tomada', 'respiro-do-flanco', 'colar-do-ombro', 'aro-do-ombro', 'omoplata', 'saida-de-ar', 'parafusos-da-omoplata', 'calha-das-costas', 'travessas-da-calha', 'aro-da-porta', 'porta-de-manutencao', 'dobradicas-da-porta', 'fecho-da-porta',
  'conector-das-costas', 'tampa-do-conector', 'parafusos-do-conector', 'caixa-lombar', 'batente-da-caixa', 'tampa-da-caixa', 'puxador-da-caixa', 'parafusos-da-caixa', 'travas-da-caixa', 'tomada-da-caixa', 'cabo-da-bateria', 'prensa-do-cabo']);

/** Quanto acima do ponto da cintura o tronco começa. */
export const PISO_DO_PEITO = 60;
/* a casca fica `FORA` mm acima da superfície do corpo */
const FORA = 6;

const corpo = (c, o) => loft([
  { h: c + PISO_DO_PEITO, a: 68, b: 52, r: 34, c: 0 }, { h: c + 84, a: 77, b: 61, r: 42, c: 1 }, { h: c + 130, a: 90, b: 72, r: 49, c: 3 }, { h: c + 185, a: 104, b: 81, r: 54, c: 4 },
  { h: o - 8, a: 114, b: 82, r: 56, c: 3 }, { h: o + 22, a: 108, b: 77, r: 54, c: 1 }, { h: o + 40, a: 90, b: 66, r: 46, c: -2 }, { h: o + 52, a: 62, b: 50, r: 36, c: -4 }]);

export function peitoLiso(f, a) {
  const { p, motores } = a, c = p.cintura, o = p.ombro, L = corpo(c, o), meio = [];
  const um = (nome, material, q) => meio.push({ nome, osso: 'tronco', material, ...q });
  const base = c + PISO_DO_PEITO;
  um('miolo-do-peito', 'preto', miolo(L, { fora: -2.5, borda: 6, n: 24, m: 6 }));

  /* as beiradas de lado: contornam o ombro na frente e atrás e se encontram por cima dele */
  const beirada = porAltura([[base, 26], [c + 110, 24], [c + 165, 30], [o - 34, 44], [o - 8, 47], [o + 8, 43], [o + 20, 33], [o + 31, 18], [o + 39, 5], [o + 44, 1.2], [o + 52, 1.2]]);
  const naFrente = (h) => uDeZ(L, beirada(h), h), atras = (h) => uDeZ(L, -beirada(h), h);

  /* o peito: a metade de cima avança sobre a de baixo num degrau suave, em arco; o decote desce no meio e mostra a gola escura */
  const quebra = 0.5, arco = (k) => c + 160 + 24 * k * k, decote = (k) => o + 21 + 24 * Math.min(1, Math.abs(k) * 1.15) ** 1.8;
  const onde = (s, t) => {
    const k = 2 * s - 1, de = base + 5 * Math.abs(k) ** 3, h = t < quebra ? de + (arco(k) - de) * (t / quebra) : arco(k) + (decote(k) - arco(k)) * ((t - quebra) / (1 - quebra));
    return [k * naFrente(h), h];
  };
  const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  um('peito', 'prata', placa(L, { onde, fora: (s, t) => FORA + 2.6 * suave((t - quebra + 0.012) / 0.03) * (1 - 0.8 * Math.abs(2 * s - 1) ** 6), te: [quebra - 0.012, quebra, quebra + 0.018], grossura: 9, borda: 4, n: 26, m: 15, diagonalCurta: true }));
  /* a gola escura dá a volta por dentro do decote e da borda das costas e sobe até o giro do pescoço */
  const daGola = (u) => { const x = Math.abs(L.ponto(u, o + 40)[0]) / 87, frente = u < 0.25 || u > 0.75; return (frente ? decote(0.82 * x) : o + 46 - 4 * x ** 4) - 7; };
  /* atrás ela vai mais fundo, no meio da casca, para não furar as costas onde elas viram para o lado; na frente fica rente ao decote, que é aberto */
  const recuo = (u) => 2.5 + 5.5 * Math.min(1, Math.max(0, (0.25 - Math.abs(u - 0.5)) / 0.08 + 0.5));
  um('gola', 'borracha', gola({ borda: (u, sobe) => L.afastado(u, Math.min(o + 51.5, daGola(u) + sobe), FORA - recuo(u)), raio: 44, topo: a.pescoco - a.folga, atras: GOLA_ATRAS }));
  /* o sensor do peito: uma janela deitada, estreita, logo abaixo da gola */
  const janela = (w, hh) => (s, t) => { const h = o - 6 + hh * (2 * t - 1); return [L.uDeX(w * (2 * s - 1), h), h]; };
  um('moldura-do-sensor', 'preto', placa(L, { onde: janela(15, 4.6), fora: FORA + 3.3, grossura: 5, borda: 1.6, n: 6, m: 1 }));
  um('sensor-do-peito', 'vidro', placa(L, { onde: janela(12.6, 2.6), fora: FORA + 4, grossura: 4, borda: 1, n: 5, m: 1, degraus: 2 }));

  /* as costas: uma casca só, do mesmo desenho, com a borda de cima alta atrás da gola */
  const noDorso = (s, t) => { const k = 2 * s - 1, de = base + 5 * Math.abs(k) ** 3, h = de + (o + 46 - de) * t; return [0.5 + k * (0.5 - atras(h)), h]; };
  um('costas', 'prata', placa(L, { onde: noDorso, fora: FORA, grossura: 9, borda: 4, n: 24, m: 13, diagonalCurta: true }));
  bateria(um, L, c);
  for (const s of LADOS) um(`saida-de-ar.${s > 0 ? 'E' : 'D'}`, 'preto', juntar([0, 1, 2, 3].map((i) => placa(L, { onde: (x, t) => { const h = o - 32 + 13 * i + 4.6 * t; return [L.uDeX(s * (20 + 34 * x), h, true), h]; }, fora: FORA + 0.7, grossura: 4, borda: 1.6, n: 3, m: 1, degraus: 2 }))));

  for (const s of LADOS) flanco(um, L, { s, c, o, base, naFrente, atras, motor: motores['ombro-inclinar.E'] });
  return meio;
}

/* a bateria: a tampa de cantos redondos na parte baixa das costas, com o vão escuro em volta, o puxador rebaixado e a luz de carga */
function bateria(um, L, c) {
  const centro = c + 128, x = (w) => (h) => L.uDeX(w, h, true);
  const volta = (mais) => { const q = retangulo(0, centro, 47 + mais, 43 + mais, 13 + mais, 4, 4); return (k) => { const [px, h] = q[Math.round(k * q.length) % q.length]; return [L.uDeX(px, h, true), h]; }; };
  const n = retangulo(0, 0, 47, 43, 13, 4, 4).length;
  um('vao-da-bateria', 'preto', moldura(L, { de: volta(2.4), ate: volta(-3), n, corte: [[0, FORA - 3], [0.1, FORA + 0.5], [0.9, FORA + 0.5], [1, FORA - 3]] }));
  /* os lados da tampa entram em arco nas pontas, para os cantos ficarem redondos */
  const meia = (h) => { const d = Math.max(0, Math.abs(h - centro) - 30); return 34 + Math.sqrt(Math.max(0, 13 ** 2 - d ** 2)); };
  um('tampa-da-bateria', 'prata', placa(L, { onde: (s, t) => { const h = centro - 42.9 + 85.8 * t; return [x((2 * s - 1) * meia(h))(h), h]; }, fora: FORA + 2.4, grossura: 5, borda: 2, n: 12, m: 12 }));
  um('puxador-da-bateria', 'preto', placa(L, { onde: (s, t) => { const h = centro + 17 + 11 * t; return [x(24 * (2 * s - 1))(h), h]; }, fora: FORA + 3.2, grossura: 4, borda: 3, n: 6, m: 1 }));
  um('luz-da-bateria', 'luz', juntar([-1.5, -0.5, 0.5, 1.5].map((i) => { const u = L.uDeX(8 * i, centro - 26, true); return revolucao([[2, -1.5], [2, 0.5], [1.4, 1]], { centro: L.afastado(u, centro - 26, FORA + 2.4), eixo: L.normal(u, centro - 26), n: 10 }); })));
}

/* o flanco: o painel rebaixado entre as duas cascas, que sobe por trás do colar do ombro até em cima dele para não deixar buraco em volta, com duas tomadas tampadas e a fila de luzes entre elas, e o colar que leva o motor de ombro para fora */
function flanco(um, L, { s, c, o, base, naFrente, atras, motor }) {
  const lado = s > 0 ? 'E' : 'D';
  const onde = (a, t) => { const h = base + 5 + (o + 15 - base) * t, de = naFrente(h) - 0.012, ate = atras(h) + 0.012; return [s * (de + (ate - de) * a), h]; };
  um(`painel-do-flanco.${lado}`, 'prata', placa(L, { onde, fora: 3, grossura: 12, borda: 1.5, n: 6, m: 9, degraus: 2 }));
  const quadro = (h0, mz, mh) => (a, t) => { const h = h0 + mh * (2 * t - 1); return [s * uDeZ(L, mz * (1 - 2 * a), h), h]; };
  const tomadas = [c + 95, c + 157];
  um(`tomadas-do-flanco.${lado}`, 'preto', juntar(tomadas.map((h) => placa(L, { onde: quadro(h, 16, 17), fora: 4.2, grossura: 4, borda: 2, n: 3, m: 3, degraus: 2 }))));
  um(`tampas-das-tomadas.${lado}`, 'borracha', juntar(tomadas.map((h) => placa(L, { onde: quadro(h, 12, 13), fora: 5.6, grossura: 4, borda: 2, n: 3, m: 3, degraus: 2 }))));
  um(`luzes-do-flanco.${lado}`, 'luz', juntar([-1.5, -0.5, 0.5, 1.5].map((i) => { const h = c + 126, u = s * uDeZ(L, 7 * i, h); return revolucao([[1.9, -1.5], [1.9, 0.6], [1.3, 1.1]], { centro: L.afastado(u, h, 3), eixo: L.normal(u, h), n: 10 }); })));
  /* o colar claro do ombro cobre o motor de inclinar e para antes do giro da capa do braço */
  const [x, y, z] = motor.centro, r = motor.diametro / 2, borda = x + motor.espessura / 2;
  um(`colar-do-ombro.${lado}`, 'prata', revolucao([[r - 1, borda - 35], [r + 3.8, borda - 35], [r + 3.8, borda - 20], [r + 2.6, borda - 18.6], [r + 3.8, borda - 17.2], [r + 3.8, borda - 6], [r + 2.8, borda - 3.6], [r - 1, borda - 3.2]], { centro: [0, y, z], eixo: [s, 0, 0], n: 27, anel: true }));
}
/* a fração da volta, de 0 (frente) a 0,5 (costas), em que a superfície passa por `z` no lado +x */
export function uDeZ(L, z, h) { let lo = 0, hi = 0.5; for (let i = 0; i < 26; i += 1) { const m = (lo + hi) / 2; if (L.ponto(m, h)[2] > z) lo = m; else hi = m; } return lo; }
