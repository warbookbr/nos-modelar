/* realista-lisa-pernas.js — o joelho, a canela e o pé da carcaça lisa. Por fora do joelho, a canela sobe numa face clara com a tampa rente; por dentro, o tambor fica à vista com a tampa escura. A canela
   é uma casca só: nasce na sela sob o motor do joelho, enche na barriga, afina e acaba em duas lâminas que abraçam o tornozelo. O pé tem o peito claro sobre a sola escura de beirada alta.
   Biela, cabo, caixa e parafuso ficam dentro. `canelasLisas(ficha, arranjo)` devolve peças `{ nome, osso, material, vertices, faces, normais }`, em mm no repouso, dos dois lados. */
import { solido } from './carcaca-solidos.js';
import { densas } from './realista-bracos-pele.js';
import { divisa, espalhados } from './realista-lisa-pele.js';
import { doisLados } from './realista-partes.js';
import { malha, oval, perfil } from './realista-pernas-loft.js';
import { naVolta } from './realista-pernas-pecas.js';
import { aro, chapa, concha, rente, revolucao } from './realista-solidos.js';

/** As peças do joelho, da canela e do pé de placas que estas trocam; o cubo do tornozelo, a gola, as orelhas e os pinos do pé continuam. */
export const SAEM_DAS_PERNAS = new Set(['apoio-do-joelho', 'colo-do-joelho', 'aros-do-joelho', 'conector-do-joelho', 'cabo-do-joelho', 'prensa-cabo-da-coxa', 'rebaixos-do-apoio-do-joelho', 'parafusos-do-apoio-do-joelho', 'bochechas-do-joelho', 'tampas-do-joelho',
  'rebaixos-da-tampa-do-joelho', 'parafusos-da-tampa-do-joelho', 'canela', 'junta-da-caixa-da-canela', 'caixa-da-canela', 'tampa-da-caixa-da-canela', 'parafusos-da-caixa-da-canela', 'prensa-cabos-da-canela', 'cabos-da-canela', 'cabos-de-cima-da-canela',
  'garfo-da-canela', 'alma-do-garfo', 'meia-cana-do-tornozelo', 'mancal-do-tornozelo', 'nervuras-do-garfo', 'pinos-do-tornozelo', 'parafusos-do-garfo', 'travessas-do-garfo', 'olhais-das-bielas', 'pinos-dos-olhais', 'bielas-da-canela', 'camisas-das-bielas', 'sola', 'sapato']);

const RAD = Math.PI / 180;
const mistura = (a, b, u) => a + (b - a) * u, suave = (u) => { const t = Math.max(0, Math.min(1, u)); return t * t * (3 - 2 * t); };
/* as lâminas do tornozelo: a grossura, o raio da ponta redonda e a altura, acima do eixo, em que o arco entre elas fecha */
const LAMINA = { grossa: 7.5, raio: 13, arco: 54 };

export function canelasLisas(f, a) {
  const { p, folga: g, motores } = a, x = p.ladoDoQuadril, J = p.joelho, T = p.tornozelo, esquerdo = [];
  const joelho = motores['canela.E'], tornozelo = motores['tornozelo.E'];
  const um = (nome, osso, material, q) => esquerdo.push({ nome, osso: `${osso}.E`, material, ...q });

  /* ---- o joelho: por dentro a tampa escura do motor, presa à coxa; por fora a face clara da canela, com a tampa rente ---- */
  um('tampa-do-joelho', 'coxa', 'borracha', revolucao([[38, -3], [38, 1.5], [36.8, 3.6], [34.4, 4.6], [27.6, 4.6], [27, 3.8], [25.6, 3.8], [25, 4.6]], { centro: [x - joelho.espessura / 2, J, 0], eixo: [-1, 0, 0], n: 28 }));
  const porFora = x + joelho.espessura / 2 + g;
  const capsula = [[-84, 5.2, 9], [-81, 5.6, 16], [-74, 6, 22.5], [-60, 6.4, 28.5], [-30, 7, 35], [0, 7, 37.5], [18, 7, 33.5], [30, 5.8, 24.5], [37, 3.4, 12]].map(([h, meio, largo]) => ({ h: J + h, a: meio, b: largo, r: meio * 0.9, ca: porFora + meio }));
  um('face-do-joelho', 'canela', 'prata', concha({ secoes: densas(capsula), borda: 2, lados: 20, passos: 1, vinco: 60 }));
  const daFace = { centro: [porFora + 13.8, J - 1, 0], eixo: [1, 0, 0], n: 32 };
  um('aro-da-tampa-do-joelho', 'canela', 'preto', aro({ ...daFace, raio: 23, dentro: 21.9, largura: 2, borda: 0.3 }));
  um('tampa-de-fora-do-joelho', 'canela', 'prata', rente({ ...daFace, raio: 21.9, altura: 0.9 }));

  /* ---- a canela ---- */
  /* a lâmina de fora passa por fora do motor de inclinar; a de dentro chega mais perto do eixo */
  const fora = tornozelo.centro[0] + tornozelo.espessura / 2 + 0.5 + LAMINA.grossa - x, dentro = 35;
  const linhas = perfil([
    /* altura, dentro, fora, trás, frente, canto */
    [T - 16, dentro, fora, 20, 19, 3.6], [T + 30, dentro, fora, 20.5, 19.5, 3.6], [T + 64, 34.4, fora - 1.4, 24, 21.5, 3.2], [T + 110, 32.4, 37, 33, 25.5, 2.6], [T + 160, 34, 36, 45, 31, 2.35], [T + 205, 34.6, 35, 50.5, 36, 2.3], [T + 245, 32.4, 33, 47.5, 40, 2.5], [J - 40, 29, 30.5, 41, 42, 2.8], [J - 20, 27, 29, 36, 42, 3],
  ]);
  const volta = (h, entra = 0) => { const [um_, ua, vm, va, e] = linhas(h); return { u: x, v: 0, um: um_ - entra, ua: ua - entra, vm: vm - entra, va: va - entra, e }; };
  /* a sela acompanha o motor do joelho; na frente ela para abaixo da coxa, e atrás desce para a perna dobrar */
  const rs = joelho.diametro / 2 + g + 0.5, sela = (z) => Math.min(J - Math.sqrt(Math.max(0, rs ** 2 - z ** 2)), J + (z > 0 ? -30 : -36));
  um('canela', 'canela', 'prata', casca({ x, T, volta, sela, dentro, fora, risco: T + 78 }));
  /* o miolo escuro entre as lâminas, com a meia-cana em volta do tornozelo */
  const arco = Array.from({ length: 9 }, (_, i) => { const t = (62 + 7 * i) * RAD; return [T + 33 * Math.sin(t), 33 * Math.cos(t)]; });
  um('miolo-do-tornozelo', 'canela', 'borracha', chapa([...arco, [T + 62, -14.5], [T + 62, 14.5]], { eixo: 0, de: x - dentro + LAMINA.grossa - 0.6, ate: x + fora - LAMINA.grossa + 0.6, borda: 1.5 }));
  um('mancal-do-tornozelo', 'canela', 'usinado', revolucao([[8, x - dentro + LAMINA.grossa - 1], [8, x - 20], [7, x - 19]], { centro: [0, T, 0], eixo: [1, 0, 0], n: 16 }));
  for (const [L, s, q] of [['fora', 1, fora], ['dentro', -1, dentro]]) {
    const em = { centro: [x + s * (q - 0.2), T, 0], eixo: [s, 0, 0], n: 24 };
    um(`aro-da-tampa-do-tornozelo-${L}`, 'canela', 'preto', aro({ ...em, raio: 8.8, dentro: 7.8, largura: 2, borda: 0.3 }));
    um(`tampa-do-tornozelo-${L}`, 'canela', 'prata', rente({ ...em, raio: 7.8, altura: 0.9 }));
  }

  /* ---- o pé: o peito claro, contínuo do calcanhar ao bico, sobre a sola escura, que sobe no bico e no calcanhar ---- */
  const planta = perfil([
    /* z, meia largura, altura do peito, altura da sola */
    [p.calcanhar, 15, 34, 21], [p.calcanhar + 3, 24, 37.5, 21], [p.calcanhar + 8, 30.5, 41, 20.5], [p.calcanhar + 16, 35.5, 44, 19.5], [-40, 38.5, 44.5, 17], [-18, 40, 39.8, 15], [8, 40.5, 37.8, 14], [36, 41.5, 40, 14], [62, 40.5, 35.5, 14.5], [88, 37, 28.5, 16], [104, 33, 25, 17], [116, 27, 22.6, 17.3], [p.ponta - 6, 20.5, 21, 17.5], [p.ponta, 11, 19.5, 17.5],
  ]);
  const doPe = (ini, fim, base, topo, sobra, { n, ev, ...opcoes }) => malha({ de: ini, ate: fim, eixo: 2, passo: 17, extras: [p.calcanhar + 5, p.calcanhar + 9, p.ponta - 19, p.ponta - 11, p.ponta - 5.5], ...opcoes, secao: (z, entra) => {
    const l = planta(z), t = topo(l), alto = (t - base) / 2, w = l[0] + sobra - entra;
    return oval({ u: x, v: base + alto, um: w, ua: w, vm: alto - entra * 0.35, va: alto - entra * (ev > 4 ? 0.35 : 1), e: 2.7, ev }, n);
  } });
  um('sola', 'pe', 'borracha', doPe(p.calcanhar - 1, p.ponta + 2, 0, (l) => l[2], 0.6, { n: 22, ev: 7, borda: 5, redondo: 3.5 }));
  um('peito-do-pe', 'pe', 'prata', doPe(p.calcanhar + 0.5, p.ponta - 1, 9, (l) => l[1], -0.8, { n: 22, ev: 2.5, borda: 6, redondo: 4, vinco: 80 }));
  return doisLados(esquerdo);
}

/**
 * A casca da canela numa malha só, por colunas. Cada coluna nasce num ponto da beirada de baixo, que dá a volta nas duas lâminas e no arco entre elas, na frente e atrás, e sobe até a sela. Por dentro, um vão raso
 * de teto reto, entre as lâminas. `risco` é a altura da linha de painel.
 */
function casca({ x, T, volta, sela, dentro, fora, risco }) {
  const QUARTO = 13, N = 4 * QUARTO, { grossa, raio, arco } = LAMINA, teto = T + arco + 8, cheio = risco - 6, r = raio;
  /* um quarto da beirada, do pé da lâmina ao meio do arco: `[t, h]`, com `t` o ângulo na volta */
  const quarto = (lado, frente) => {
    const angulo = (t) => (lado > 0 ? (frente ? t : -t) : frente ? 180 - t : 180 + t), em = (t, h) => naVolta(volta(h), angulo(t)), prof = (t, h) => Math.abs(em(t, h)[1]);
    const noLado = (z, h) => divisa(0, 90, (t) => prof(t, h) < z), largo = mistura(r, 14.5, 1), hb = T + 27, tb = noLado(largo, hb);
    const passo = (s) => {
      if (s < 0.3) { const q = (s / 0.3) * 90 * RAD, h = T - r * Math.cos(q); return [noLado(r * Math.sin(q), h), h]; }
      if (s < 0.5) { const u = (s - 0.3) / 0.2, h = mistura(T, hb, u); return [noLado(mistura(r, largo, suave(u)), h), h]; }
      const u = (s - 0.5) / 0.5, t = mistura(tb, 90, u); return [t, mistura(hb, T + arco, (1 - (1 - u) ** 2.2) ** (1 / 2.2))];
    };
    /* espalhados pela distância na superfície, com o ponto guardando o ângulo e a altura */
    const P = Array.from({ length: 161 }, (_, i) => { const [t, h] = passo(i / 160), [u, w] = em(t, h); return { t, h, c: [u, h, w] }; }), s = [0];
    for (let i = 1; i < P.length; i += 1) s.push(s[i - 1] + Math.hypot(...P[i].c.map((v, e) => v - P[i - 1].c[e])));
    return Array.from({ length: QUARTO + 1 }, (_, k) => { const alvo = (s.at(-1) * k) / QUARTO; let i = 1; while (i < 160 && s[i] < alvo) i += 1; const u = (alvo - s[i - 1]) / (s[i] - s[i - 1] || 1); return { t: angulo(mistura(P[i - 1].t, P[i].t, u)), h: mistura(P[i - 1].h, P[i].h, u) }; });
  };
  /* as colunas em volta: de fora para a frente, para dentro, para trás e de volta */
  const a = quarto(1, true), b = quarto(-1, true).reverse(), c = quarto(-1, false), d = quarto(1, false).reverse().map((q) => ({ ...q, t: q.t + 360 }));
  const beira = [...a.slice(0, -1), ...b.slice(0, -1), ...c.slice(0, -1), ...d.slice(0, -1)];
  const alvo = (i) => (360 * i) / N, V = [], F = [], linhas = [];
  const linha = (ponto) => linhas.push(beira.map((q, i) => V.push(ponto(q, i)) - 1));
  const naPele = (t, h, entra = 0) => { const [u, w] = naVolta(volta(h, entra), t); return [u, h, w]; };
  /* por dentro: o lado da lâmina recua no x e o arco recua no z */
  const porDentro = ({ t, h }) => {
    const [u, , w] = naPele(t, h), L = u > x ? fora : dentro, k = suave((Math.abs(w) - r) / 5);
    return [x + Math.sign(u - x) * Math.max(0, Math.min(Math.abs(u - x), L - grossa)), h, Math.sign(w) * (Math.abs(w) - 5 * k)];
  };
  linha((q) => { const v = porDentro(q); return [v[0], teto, v[2]]; });
  linha(porDentro);
  for (const k of [0, 0.03, 0.14, 0.32, 0.55, 0.8, 1]) linha((q, i) => { const h = mistura(q.h, cheio, k); return naPele(mistura(q.t, alvo(i), suave(k)), h, k === 0 ? 0.8 : 0); });
  for (const [h, entra] of [[risco - 1.2, 0], [risco - 0.7, 1.5], [risco + 0.7, 1.5], [risco + 1.2, 0]]) linha((_, i) => naPele(alvo(i), h, entra));
  /* dali para cima, até a sela; a beirada entra em curva e a sela fecha para o meio */
  const topo = (i) => { let h = sela(0); for (let n = 0; n < 12; n += 1) h = sela(naPele(alvo(i), h)[2]); return h; }, de = risco + 1.2;
  const H = beira.map((_, i) => topo(i));
  for (const k of [0.12, 0.26, 0.4, 0.54, 0.68, 0.81, 0.91]) linha((_, i) => naPele(alvo(i), mistura(de, H[i] - 2.5, k)));
  for (const [cai, entra] of [[2.5, 0], [0.8, 0.7], [0, 2.4]]) linha((_, i) => naPele(alvo(i), H[i] - cai, entra));
  for (const k of [0.66, 0.33]) linha((_, i) => { const [u, , w] = naPele(alvo(i), H[i], 2.4), z = w * k; return [x + (u - x) * k, sela(z), z]; });
  for (let k = 0; k + 1 < linhas.length; k += 1) for (let i = 0; i < N; i += 1) { const j = (i + 1) % N, [p, q] = [linhas[k], linhas[k + 1]]; F.push([p[i], q[j], p[j]], [p[i], q[i], q[j]]); }
  const baixo = V.push([x + (fora - dentro) / 2, teto, 0]) - 1, cima = V.push([x, sela(0), 0]) - 1, u = linhas.at(-1);
  for (let i = 0; i < N; i += 1) { const j = (i + 1) % N; F.push([baixo, linhas[0][i], linhas[0][j]], [cima, u[j], u[i]]); }
  return solido(V, F, 42);
}
