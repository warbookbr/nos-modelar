/* farois.mjs — três desenhos de farol e lanterna para a versão realista, pelas medidas do esqueleto (ensaio de desenho).

   O contorno se desenha em volta de um eixo em pé dentro da quina do carro: `u` é o giro em mm em torno dele e `y` a altura. Assim ele passa
   da frente para o para-lama sem se partir, e as paredes da caixa entram na direção do eixo. Cada conjunto é uma lente rente à chapa, uma
   fresta de largura constante em volta, uma caixa funda com uma máscara e a óptica dentro dela. Os módulos são sempre redondos ou de
   proporção fixa: o que muda com o carro é o tamanho, a distância entre eles e, na opção B, quantos cabem. Função pura e determinística. */
import { noCaminho, normal } from './campo.mjs';
import { arredondar, correr, porSecoes, prisma, repartir, solido, torno, unir, wasm } from './solidos.mjs';

export const OPCOES = [['A', 'A. Dois projetores'], ['B', 'B. Fino, com régua de luz'], ['C', 'C. Refletor clássico']];
/* a fresta em volta da lente e as profundidades, em mm: a lente, a máscara e o fundo da caixa */
export const FRESTA_DA_LENTE = 3.2;
const LENTE = 3;
const MASCARA = 34;
const FUNDO = 122;
const PAREDE = 6;
const m2 = (a, b, t) => a + (b - a) * t;
const cor = (material, liso = 40) => ({ material, liso });

/** `{ frente, traseira, yDaGrade, xDaGrade }`: o espaço das luzes entre as linhas do capô ou da tampa, do para-choque e da grade. */
export function luzesDaRealista(opcao, { E, C, yCapo, yParaChoque, yTampa, yDeTras }) {
  const { A } = E;
  const X = A.meiaLargura;
  const e = C.e;

  function conjunto(luz, yBaixo, yAlto) {
    const q = luz.sentido;
    const peca = luz.pecas.find((p) => !p.centro);
    const [xc, zc] = [X - 300 * e, luz.zFace - q * 400 * e];
    const Rref = 400 * e;
    const raio = (u, y, r) => [xc + r * Math.sin(u / Rref), y, zc + q * r * Math.cos(u / Rref)];
    const naChapa = (u, y) => noCaminho(C.corpo, raio(u, y, 1000 * e), raio(u, y, 60), 0, 200);
    const uDe = ([x, , z]) => Rref * Math.atan2(x - xc, q * (z - zc));
    const yM = (yBaixo + yAlto) / 2;
    const uX = (x, y = yM) => uDe(noCaminho(C.corpo, [x, y, q * 5000], [x, y, 0], 0, 600));
    const uZ = (z, y = yM) => uDe(noCaminho(C.corpo, [X + 80, y, z], [0, y, z]));
    /* o prisma em volta do eixo: o contorno em (u, y) puxado do eixo para fora */
    const longe = ([x, , z]) => Math.hypot(x - xc, z - zc);
    const gomo = (contorno, etiqueta, fundura = FUNDO) => {
      const { vertices, triangulos } = extrudar(repartir(contorno, 10, true));
      const pontos = vertices.map(([u, y, w]) => raio(u, y, w ? 1100 * e : longe(naChapa(u, yM)) - fundura));
      return solidoCerto(pontos, triangulos, etiqueta);
    };
    /* o miolo do carro até `d` mm da chapa, só no pedaço das luzes: uma grade de pontos descida pela normal */
    const grades = new Map();
    const casca = (d, material = 'mascara') => {
      if (!grades.has(d)) {
        const [u0, u1, y0, y1] = [uX(peca.x[0]) - 45, uZ(luz.zFace - q * 330 * e) + 30, yBaixo - 40, yAlto + 20];
        const [n, m] = [Math.ceil((u1 - u0) / 12), Math.ceil((y1 - y0) / 12)];
        const vertices = []; const triangulos = [];
        const k = (lado, i, j) => (lado * (n + 1) + i) * (m + 1) + j;
        for (const lado of [0, 1]) for (let i = 0; i <= n; i += 1) for (let j = 0; j <= m; j += 1) { const [u, y] = [m2(u0, u1, i / n), m2(y0, y1, j / m)]; if (lado) { vertices.push(raio(u, y, 40 * e)); continue; } const p = naChapa(u, y); const N = normal(C.corpo, p); vertices.push(p.map((v, c) => v - N[c] * d)); }
        const quadro = (a, b, c, f) => triangulos.push([a, b, c], [a, c, f]);
        for (let i = 0; i < n; i += 1) for (let j = 0; j < m; j += 1) { quadro(k(0, i, j), k(0, i + 1, j), k(0, i + 1, j + 1), k(0, i, j + 1)); quadro(k(1, i, j), k(1, i, j + 1), k(1, i + 1, j + 1), k(1, i + 1, j)); }
        for (let i = 0; i < n; i += 1) { quadro(k(0, i, 0), k(1, i, 0), k(1, i + 1, 0), k(0, i + 1, 0)); quadro(k(0, i, m), k(0, i + 1, m), k(1, i + 1, m), k(1, i, m)); }
        for (let j = 0; j < m; j += 1) { quadro(k(0, 0, j), k(0, 0, j + 1), k(1, 0, j + 1), k(1, 0, j)); quadro(k(0, n, j), k(1, n, j), k(1, n, j + 1), k(0, n, j + 1)); }
        grades.set(d, { vertices, triangulos });
      }
      const { vertices, triangulos } = grades.get(d);
      return solidoCerto(vertices, triangulos, { material, campo: C.corpo });
    };
    const caminhoNaChapa = (linha, passo = 7) => repartir(linha, passo).map(([u, y]) => naChapa(u, y));
    /* a altura do contorno num ponto dado, para o módulo caber nele */
    const alturas = (contorno, u) => { const ys = cortes(contorno, u); return [Math.min(...ys), Math.max(...ys)]; };
    return { q, peca, gomo, casca, naChapa, uX, uZ, caminhoNaChapa, alturas, h: yAlto - yBaixo, y: (t) => m2(yBaixo, yAlto, t), zLado: (d) => luz.zFace - q * d * e, xi: peca.x[0], X, e };
  }

  /* o que toda opção tem: a abertura, a caixa com a parede e a máscara, e as lentes por pedaço do contorno */
  function montar(S, contorno, { optica, bocas = [], lentes, fundoDaMascara = MASCARA, nome }) {
    const inteiro = S.gomo(contorno, cor('mascara', 30));
    const volta = repartir(contorno, 6, true).map(([u, y]) => S.naChapa(u, y));
    const w = FRESTA_DA_LENTE / 2;
    const sulco = correr(volta, C.corpo, [[-w, -8], [w, -8], [w, 10], [-w, 10]], cor('borracha', 30), true);
    const abertura = unir([inteiro, sulco]);
    const dentro = S.gomo(encolher(contorno, PAREDE), cor('mascara', 30));
    const oco = dentro.subtract(S.casca(fundoDaMascara));
    /* a óptica nunca chega à lente */
    const livre = dentro.intersect(S.casca(LENTE + 5));
    const pecas = unir(optica).intersect(livre).intersect(inteiro);
    const caixa = inteiro.intersect(S.casca(LENTE, 'mascara')).subtract(oco).subtract(sulco).subtract(unir([...bocas, pecas].filter(Boolean)));
    const vidros = lentes.map(([sufixo, material, pedaco]) => [`lente ${sufixo}do ${nome}`, S.gomo(pedaco ?? contorno, cor(material, 30)).intersect(S.casca(0, material)).subtract(S.casca(LENTE)).subtract(sulco)]);
    return { abertura, corpos: [[`caixa do ${nome}`, caixa], [`optica do ${nome}`, pecas], ...vidros].map(([n, m]) => [n, semLascas(m)]), volta };
  }

  /* ---------------------------------------------------------------- os módulos */
  /* o centro de um módulo redondo: recuado até o aro inteiro ficar atrás da lente */
  const centro = (S, x, y, r, recuo = 15) => { let z = Infinity; for (let i = 0; i < 16; i += 1) { const g = (i * Math.PI) / 8; const p = noCaminho(C.corpo, [x + r * Math.cos(g), y + r * Math.sin(g), S.q * 5000], [x + r * Math.cos(g), y + r * Math.sin(g), 0], 0, 600); z = Math.min(z, S.q * p[2]); } return [x, y, S.q * (z - recuo)]; };
  /* a volta em torno do eixo z do carro, com o perfil em [para fora, raio] */
  const volta = (S, [x, y, z], perfil, etiqueta, n = 48) => torno(perfil, [0, 0, 0], 1, n, etiqueta).rotate([0, S.q > 0 ? -90 : 90, 0]).translate([x, y, z]);
  const bola = (r, alto, base, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const g = (i / n) * (Math.PI / 2); return [base + alto * Math.sin(g), Math.max(0.3, r * Math.cos(g))]; });
  /* o furo da máscara acaba meio milímetro antes do fundo do tambor, e é nesse fundo que o módulo assenta */
  const boca = (S, c, r) => volta(S, c, [[-43.5, 0.3], [-43.5, r], [200, r], [200, 0.3]], cor('mascara', 30));
  /* o projetor: aro fino, funil em degraus, colar e a lente de vidro grosso no fundo dele */
  const projetor = (S, c, r) => [
    volta(S, c, [[-5, r - 4], [-5, r], [-1.5, r], [0, r - 1.2], [0, r - 3], [-3, r - 4]], cor('aro', 34), 64),
    volta(S, c, [[-44, r - 4], [-44, r - 1], [-5, r - 1], [-5, r - 4]], cor('mascara', 34), 64),
    volta(S, c, [[-44, 0.3], [-44, r - 3.9], [-4, r - 3.9], [-10, 0.86 * r], [-11, 0.82 * r], [-17, 0.79 * r], [-18, 0.75 * r], [-24, 0.72 * r], [-24, 0.3]], cor('mascara', 34), 64),
    volta(S, c, [[-30, 0.62 * r], [-30, 0.72 * r], [-20.5, 0.72 * r], [-19.5, 0.69 * r], [-20, 0.62 * r]], cor('aro', 34), 64),
    volta(S, c, [[-30, 0.3], [-30, 0.625 * r], ...bola(0.625 * r, 0.24 * r, -24)], cor('projetor', 60), 64),
  ];
  /* a tigela: um refletor de facetas em volta da lâmpada, com a tampa dela na frente */
  const tigela = (S, c, r, fundura, gomos, n = 4, material = 'refletor') => volta(S, c, [[-fundura - 4, 0.3], [-fundura - 4, r], [0, r], ...Array.from({ length: n + 1 }, (_, i) => { const t = 1 - i / (n + 0.6); return [-fundura * (1 - t * t), r * t * 0.985]; }), [-fundura, 0.3]], cor(material, 0), gomos);
  const lampada = (S, c, r, fundura) => [
    volta(S, c, [[-fundura - 2, 0.3], [-fundura - 2, r * 0.8], [-fundura * 0.42, r * 0.8], [-fundura * 0.42, 0.3]], cor('luzDia', 34), 28),
    volta(S, c, [[-fundura * 0.46, 0.3], [-fundura * 0.46, r], ...bola(r, r * 0.45, -fundura * 0.3, 5)], cor('aro', 45), 36),
  ];
  /* a régua: um guia de luz que corre atrás da lente, de través `larga` e entre duas profundidades */
  const regua = (S, linha, larga, [de, ate], material) => correr(S.caminhoNaChapa(linha), C.corpo, [[-larga / 2, -ate], [larga / 2, -ate], [larga / 2, -de - 2], [larga / 2 - 2, -de], [-larga / 2 + 2, -de], [-larga / 2, -de - 2]], cor(material, 40));
  /* o forro espelhado da câmara, da lente até o fundo dela, e as caneluras que o cobrem */
  const forro = (S, pedaco, ate = 0) => { const m = S.gomo(encolher(pedaco, PAREDE), cor('refletor', 30)).subtract(S.gomo(encolher(pedaco, PAREDE + 2), cor('refletor', 30))); return ate ? m.subtract(S.casca(ate)) : m; };
  const canelado = (S, pedaco, [de, ate], y0, y1) => {
    const us = encolher(pedaco, PAREDE).map((p) => p[0]); const [a, b] = [Math.min(...us), Math.max(...us)];
    const n = Math.max(3, Math.round((y1 - y0) / 15));
    const passo = (y1 - y0) / n;
    return Array.from({ length: n }, (_, i) => { const y = y0 + (i + 0.5) * passo; return correr(S.caminhoNaChapa([[a, y], [b, y]], 20), C.corpo, [[-passo / 2, -ate], [passo / 2, -ate], [passo / 2, -ate + 3], [passo / 4, -de - 2], [0, -de], [-passo / 4, -de - 2], [-passo / 2, -ate + 3]], cor('refletor', 50)); }).concat(S.casca(ate - 4, 'refletor').subtract(S.casca(ate + 2))).map((m) => m.intersect(S.gomo(encolher(pedaco, PAREDE), cor('refletor', 30))));
  };
  /* o trecho de um lado do contorno, à distância `d` dele: `lado` 1 é o de cima */
  const rente = (contorno, d, lado, [ua, ub], n = 24) => { const c = encolher(contorno, d); const us = c.map((p) => p[0]); const [a, b] = [Math.max(ua, Math.min(...us) + 3), Math.min(ub, Math.max(...us) - 3)]; return Array.from({ length: n + 1 }, (_, i) => { const u = m2(a, b, i / n); const ys = cortes(c, u); return [u, lado > 0 ? Math.max(...ys) : Math.min(...ys)]; }); };
  /* o bloco de canto redondo, de proporção fixa, com a borda e a lente */
  const bloco = (S, c, l, a) => {
    const ret = (d, material, [z0, z1]) => prisma('frente', arredondar([[c[0] - l / 2 + d, c[1] - a / 2 + d], [c[0] + l / 2 - d, c[1] - a / 2 + d], [c[0] + l / 2 - d, c[1] + a / 2 - d], [c[0] - l / 2 + d, c[1] + a / 2 - d]], Math.max(2, 9 - d), 6), [c[2] + S.q * z0, c[2] + S.q * z1].sort((s, t) => s - t), cor(material, 30));
    /* o funil de dentro, em rampa, e a lente funda dele */
    const anel = (d, z) => arredondar([[c[0] - l / 2 + d, c[1] - a / 2 + d], [c[0] + l / 2 - d, c[1] - a / 2 + d], [c[0] + l / 2 - d, c[1] + a / 2 - d], [c[0] - l / 2 + d, c[1] + a / 2 - d]], Math.max(2, 9 - d), 6).map(([x, y]) => [x, y, c[2] + S.q * z]);
    const funil = porSecoes([anel(2, 1), anel(2, 0), anel(8, -20)], cor('refletor', 30));
    const lente = porSecoes([anel(7.5, -26), anel(7.5, -15), anel(9, -12), anel(12.5, -10)], cor('projetor', 60));
    return { boca: ret(-0.01, 'mascara', [-35.5, 200]), pecas: [ret(0, 'aro', [-4, 0]).add(ret(0.8, 'mascara', [-36, -4])).subtract(funil).subtract(ret(7.6, 'refletor', [-25.9, 5])), lente] };
  };

  /* ================================================================ os contornos e as três opções */
  function daFrente(S) {
    const { h, y } = S;
    const nome = 'farol';
    if (opcao === 'A') {
      const [ui, uf] = [S.uX(S.xi), S.uZ(S.zLado(225))];
      const uQ = S.uX(X - 62 * e);
      const contorno = arredondar([[ui + 0.17 * h, y(0)], [m2(ui, uQ, 0.82), y(0.05)], [uf, y(0.56)], [uf + 6, y(0.9)], [uQ, y(1)], [ui, y(0.95)]], [20, 60, 14, 12, 90, 16], 8);
      const r = Math.min(0.335 * h, (X - 80 * e - S.xi) / 4.9);
      /* o de fora é o maior; o de dentro fica ao lado dele, e o resto do espaço é da tira de luz, que desce pelo canto */
      const [ra, xb] = [0.8 * r, X - 86 * e - r];
      const xa = Math.max(S.xi + 0.3 * h + ra, xb - 2.15 * r - ra);
      const cs = [centro(S, xa, y(0.43), ra), centro(S, xb, y(0.47), r)];
      const raios = [ra, r];
      /* a tira de luz do dia corre no alto e acaba em pisca no para-lama; atrás dos aros, a máscara tem lâminas deitadas */
      const uP = m2(uQ, uf, 0.3);
      const alto = rente(contorno, 14, 1, [ui + 40, uP]);
      const canto = [ui + 17, alto[0][1] - 1];
      const tira = regua(S, [...arredondar([[ui + 17 + 0.13 * h, y(0.2)], canto, alto[0]], [0, 16, 0], 6), ...alto.slice(1)], 8, [12, 38], 'luzDia');
      const pisca = regua(S, rente(contorno, 14, 1, [uP + 4, uf - 18], 12), 8, [12, 38], 'ambar');
      const tambores = unir(cs.map((c, i) => boca(S, c, raios[i] - 0.5)));
      const laminas = [0.12, 0.24, 0.36, 0.48, 0.6, 0.72].map((t) => regua(S, [[ui + 28 + 0.17 * h, y(t)], [uf, y(t + 0.05)]], 7, [26, 38], 'mascara').subtract(tambores));
      return montar(S, contorno, { nome, optica: [...cs.flatMap((c, i) => projetor(S, c, raios[i])), tira, pisca, ...laminas], bocas: cs.map((c, i) => boca(S, c, raios[i] + 2.5).intersect(S.gomo(contorno, cor('mascara'), FUNDO - 6))), lentes: [['', 'lenteClara']] });
    }
    if (opcao === 'B') {
      const [ui, uf] = [S.uX(S.xi - 4), S.uZ(S.zLado(300))];
      const uQ = S.uX(X - 62 * e);
      const [b, t] = [0.44, 1];
      const contorno = arredondar([[ui + 0.2 * h, y(b)], [m2(ui, uQ, 0.9), y(b + 0.05)], [uf, y(0.84)], [uf + 4, y(0.97)], [uQ, y(t)], [ui, y(0.93)]], [16, 80, 7, 7, 90, 9], 8);
      const alt = 0.27 * h; const larg = 1.18 * alt;
      const [xa, xb] = [S.xi + 0.2 * h + larg / 2, X - 74 * e - larg / 2];
      const n = Math.max(2, Math.floor((xb - xa) / (larg + 11)) + 1);
      const blocos = Array.from({ length: n }, (_, i) => bloco(S, centro(S, m2(xa, xb, i / (n - 1)), y(m2(0.735, 0.765, i / (n - 1))), larg / 2, 16), larg, alt));
      const guia = regua(S, rente(contorno, 11.5, -1, [ui + 0.2 * h + 14, uf - 30]), 8, [10, 34], 'luzDia');
      const pisca = regua(S, rente(contorno, 15, 1, [m2(uQ, uf, 0.2), uf - 40], 14), 7, [14, 34], 'ambar');
      return montar(S, contorno, { nome, optica: [...blocos.flatMap((o) => o.pecas), guia, pisca], bocas: blocos.map((o) => o.boca.intersect(S.gomo(contorno, cor('mascara'), FUNDO - 6))), lentes: [['', 'lenteClara']], fundoDaMascara: 30 });
    }
    const [ui, uf] = [S.uX(S.xi), S.uZ(S.zLado(175))];
    const uD = S.uX(X - 98 * e);
    const contorno = arredondar([[ui, y(0)], [uf, y(0.05)], [uf, y(0.97)], [ui, y(0.95)]], [20, 24, 20, 20], 8);
    const [claro, ambar] = repartirEm(contorno, uD, 1.4);
    const xD = X - 98 * e;
    const x = (S.xi + xD) / 2;
    const r = Math.hypot((xD - S.xi) / 2, 0.47 * h) + 2;
    const c = centro(S, x, y(0.49), 0.47 * h, 16);
    const camara = S.gomo(encolher(claro, PAREDE), cor('refletor', 30));
    const concha = tigela(S, c, r, 52, 36, 5).intersect(camara);
    const daSeta = S.gomo(encolher(ambar, PAREDE - 1), cor('refletor', 30));
    const bocas = [S.gomo(encolher(claro, PAREDE - 0.01), cor('mascara')).intersect(S.gomo(contorno, cor('mascara'), FUNDO - 6)), daSeta.subtract(S.casca(36))];
    return montar(S, contorno, { nome, optica: [concha, forro(S, claro), ...lampada(S, c, 0.115 * h, 52), forro(S, ambar, 36), ...canelado(S, ambar, [24, 38], y(-0.16), y(1.12))], bocas, lentes: [['', 'lenteClara', claro], ['da seta ', 'lenteAmbar', ambar]] });
  }

  function deTras(S) {
    const { h, y } = S;
    const nome = 'lanterna';
    const uQ = S.uX(X - 62 * e);
    if (opcao === 'A') {
      const [ui, uf] = [S.uX(S.xi), S.uZ(S.zLado(215))];
      const contorno = arredondar([[ui + 0.15 * h, y(0)], [m2(ui, uQ, 0.85), y(0.05)], [uf, y(0.5)], [uf + 6, y(0.9)], [uQ, y(1)], [ui, y(0.95)]], [20, 60, 14, 12, 90, 16], 8);
      const r = Math.min(0.31 * h, (X - 72 * e - S.xi) / 4.7);
      const [xa, xb] = [S.xi + 0.16 * h + r, X - 74 * e - r];
      const cs = [xa, xb].map((x, i) => centro(S, x, y(0.44 + 0.035 * i), r, 13));
      const anel = (c, dentro) => [
        volta(S, c, [[-14, 0.72 * r], [-14, r], [-2, r], [0, r - 2], [0, 0.74 * r], [-2, 0.72 * r]], cor('luzVermelha', 34), 64),
        volta(S, c, [[-44, 0.72 * r], [-44, r - 1], [-14, r - 1], [-14, 0.72 * r]], cor('mascara', 34), 64),
        tigela(S, [c[0], c[1], c[2] - S.q * 7], 0.725 * r, 20, 20, 3),
        volta(S, c, [[-32, 0.3], [-32, 0.3 * r], ...bola(0.3 * r, 0.14 * r, -14, 5)], cor(dentro, 50), 32),
      ];
      return montar(S, contorno, { nome, optica: [...anel(cs[0], 'luzDia'), ...anel(cs[1], 'ambar'), regua(S, rente(contorno, 13, 1, [ui + 18, uf - 24]), 8, [10, 38], 'luzVermelha')], bocas: cs.map((c) => boca(S, c, r + 2.5).intersect(S.gomo(contorno, cor('mascara'), FUNDO - 6))), lentes: [['', 'lenteFume']] });
    }
    if (opcao === 'B') {
      const [ui, uf] = [S.uX(S.xi - 8), S.uZ(S.zLado(270))];
      const contorno = arredondar([[ui + 0.16 * h, y(0.42)], [m2(ui, uQ, 0.9), y(0.47)], [uf, y(0.82)], [uf + 4, y(0.97)], [uQ, y(1)], [ui, y(0.95)]], [16, 80, 7, 7, 90, 9], 8);
      const alt = 0.2 * h; const larg = 1.25 * alt;
      const [xa, xb] = [S.xi + 0.2 * h + larg / 2, X - 66 * e - larg / 2];
      const n = Math.max(2, Math.floor((xb - xa) / (larg + 4)) + 1);
      const blocos = Array.from({ length: n }, (_, i) => bloco(S, centro(S, m2(xa, xb, i / (n - 1)), y(m2(0.655, 0.685, i / (n - 1))), larg / 2, 15), larg, alt));
      const guia = regua(S, rente(contorno, 14, 1, [ui + 16, uf - 30]), 10, [12, 34], 'luzVermelha');
      return montar(S, contorno, { nome, optica: [...blocos.flatMap((o) => o.pecas), guia], bocas: blocos.map((o) => o.boca.intersect(S.gomo(contorno, cor('mascara'), FUNDO - 6))), lentes: [['', 'lenteFume']], fundoDaMascara: 30 });
    }
    const [ui, uf] = [S.uX(S.xi), S.uZ(S.zLado(165))];
    const contorno = arredondar([[ui, y(0)], [uf, y(0.05)], [uf, y(0.97)], [ui, y(0.95)]], [20, 24, 20, 20], 8);
    const uD = S.uX(X - 84 * e);
    const uR = m2(ui, uD, 0.36);
    const [resto, ambar] = repartirEm(contorno, uD, 1.4);
    const [re, vermelho] = repartirEm(resto, uR, 1.4);
    const fatia = (pedaco) => S.gomo(encolher(pedaco, PAREDE - 1), cor('refletor', 30));
    /* cada câmara tem o fundo canelado de um refletor e a lâmpada no meio dela */
    const optica = []; const bocas = [];
    for (const [pedaco, luzDela] of [[re, 'luzDia'], [vermelho, 'luzVermelha'], [ambar, 'ambar']]) {
      const oco = fatia(pedaco).subtract(S.casca(42));
      bocas.push(oco);
      const [uA, uB] = [Math.min(...pedaco.map((p) => p[0])), Math.max(...pedaco.map((p) => p[0]))];
      optica.push(forro(S, pedaco, 42), ...canelado(S, pedaco, [30, 44], y(-0.16), y(1.12)));
      if (luzDela !== 'ambar') { const p = S.naChapa((uA + uB) / 2, y(0.49)); const R = 0.11 * h; optica.push(volta(S, [p[0], p[1], p[2] - S.q * 22], [[-44, 0.3], [-44, R], [-8, R], ...bola(R, 0.5 * R, -8, 5)], cor(luzDela, 45), 36)); }
    }
    return montar(S, contorno, { nome, optica, bocas, lentes: [['da ré ', 'lenteClara', re], ['', 'lenteVermelha', vermelho], ['da seta ', 'lenteAmbar', ambar]], fundoDaMascara: 30 });
  }
  const S = conjunto(E.luzes.frente, yParaChoque + 13, yCapo - 13);
  const T = conjunto(E.luzes.traseira, yDeTras + 13, yTampa - 13);
  return { frente: daFrente(S), traseira: deTras(T) };
}

/* ================================================================ os contornos em (u, y) */
const area = (pts) => pts.reduce((t, [a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; return t + a * d - c * b; }, 0) / 2;
function maiorPedaco(secao) { const ps = secao.toPolygons(); if (!ps.length) throw new Error('o contorno da luz sumiu ao encolher'); return ps.map((p) => p.map(([a, b]) => [a, b])).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0]; }
const secaoDe = (pts) => new wasm.CrossSection([area(pts) > 0 ? pts : [...pts].reverse()], 'Positive');
export const encolher = (pts, d) => maiorPedaco(secaoDe(pts).offset(-d, 'Round', 2, 48));
/* o corte deixa lascas de menos de 100 mm³, sem parede que se veja: elas saem */
const semLascas = (m) => unir(m.decompose().filter((p) => p.volume() > 100));
/* o contorno em dois, de cada lado de um corte em pé com `folga` de cada lado */
function repartirEm(pts, u, folga) {
  const lado = (a, b) => maiorPedaco(secaoDe(pts).intersect(secaoDe([[a, -9000], [b, -9000], [b, 9000], [a, 9000]])));
  return [lado(-9000, u - folga), lado(u + folga, 9000)];
}
function cortes(pts, u) { const r = pts.flatMap((a, i) => { const b = pts[(i + 1) % pts.length]; return (a[0] <= u) !== (b[0] <= u) ? [a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])] : []; }); if (!r.length) throw new Error(`o contorno da luz não chega a ${u.toFixed(0)}`); return r; }
function extrudar(pts) {
  const g = secaoDe(pts).extrude(1).getMesh();
  return { vertices: Array.from({ length: g.vertProperties.length / g.numProp }, (_, k) => [0, 1, 2].map((c) => g.vertProperties[k * g.numProp + c])), triangulos: Array.from({ length: g.triVerts.length / 3 }, (_, t) => [0, 1, 2].map((k) => g.triVerts[3 * t + k])) };
}
/* o sólido, com as faces viradas se o carro as pôs do avesso */
function solidoCerto(vertices, triangulos, etiqueta) { try { return solido({ vertices, triangulos }, etiqueta); } catch { return solido({ vertices, triangulos: triangulos.map(([a, b, c]) => [a, c, b]) }, etiqueta); } }
