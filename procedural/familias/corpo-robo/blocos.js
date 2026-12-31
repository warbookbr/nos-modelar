/* blocos.js — o robô em blocos, do tamanho da ficha: caixas e discos fechados, cada um preso a um osso do esqueleto de motores, em milímetro no repouso. O disco de cada motor fica no
   osso pai, deslocado ao longo do próprio eixo, e a junta do osso filho o abraça. Não é a carcaça: serve para ver proporção, junta e movimento. */
import { cruz, menos, unitario } from '../../../modulos/movimento/src/vetor.js';
import { posicoesDaFicha } from './esqueleto.js';

const CHAPA = 8;
const faceNormal = (V, f) => unitario(cruz(menos(V[f[1]], V[f[0]]), menos(V[f[2]], V[f[0]])));

/* caixa de dois cantos opostos, em qualquer ordem */
function caixa(a, b) {
  const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])], [z0, z1] = [Math.min(a[2], b[2]), Math.max(a[2], b[2])];
  const vertices = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const faces = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 6, 2], [3, 7, 6], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];
  return { vertices, faces, normais: faces.map((f) => { const n = faceNormal(vertices, f); return [n, n, n]; }) };
}

/* disco de `lados` faces em torno do eixo `e` (0, 1 ou 2), com o lado liso */
function disco(centro, e, diametro, espessura, lados) {
  const u = (e + 1) % 3, v = (e + 2) % 3, r = diametro / 2, vertices = [], radial = [];
  const ponto = (ao, a, b) => { const p = [...centro]; p[e] += ao; p[u] += a; p[v] += b; return p; };
  for (const ao of [-espessura / 2, espessura / 2]) for (let i = 0; i < lados; i += 1) {
    const t = (2 * Math.PI * (i + 0.5)) / lados, n = [0, 0, 0]; n[u] = Math.cos(t); n[v] = Math.sin(t);
    vertices.push(ponto(ao, r * Math.cos(t), r * Math.sin(t))); radial.push(n);
  }
  const faces = [], normais = [], eixo = (s) => { const n = [0, 0, 0]; n[e] = s; return n; };
  for (let i = 0; i < lados; i += 1) {
    const j = (i + 1) % lados;
    for (const f of [[i, j, lados + j], [i, lados + j, lados + i]]) { faces.push(f); normais.push(f.map((k) => radial[k])); }
  }
  for (let i = 1; i < lados - 1; i += 1) {
    faces.push([0, i + 1, i]); normais.push([eixo(-1), eixo(-1), eixo(-1)]);
    faces.push([lados, lados + i, lados + i + 1]); normais.push([eixo(1), eixo(1), eixo(1)]);
  }
  return { vertices, faces, normais };
}

/** As peças `{ nome, osso, cor, motor?, vertices, faces, normais }`; `motor` é o osso que o disco gira, com o eixo e o centro dele. */
export function blocosDaFicha(f, motores) {
  const p = posicoesDaFicha(f), G = f.motorGrande, M = f.motorMedio, P = f.motorPequeno, g = f.folgaDeGiro;
  const pecas = [];
  const por = (nome, osso, cor, solido, motor) => pecas.push({ nome, osso, cor, ...(motor ? { motor } : {}), ...solido });
  const paiDe = new Map(motores.ossos.map((o) => [o.nome, o.pai]));
  /* o disco do motor `gira`, no osso pai dele, centrado em `centro`, no eixo declarado do osso */
  const motor = (gira, centro, tam, lados) => {
    const eixo = Object.values(motores.ossos.find((o) => o.nome === gira).eixos)[0], e = eixo.findIndex((x) => Math.abs(x) > 0.5);
    por(`motor-${gira}`, paiDe.get(gira), 'motor', disco(centro, e, tam.diametro, tam.espessura, lados), { osso: gira, eixo: e, centro, diametro: tam.diametro, espessura: tam.espessura });
  };
  const meioBraco = f.larguraTotal / 2 - p.ladoDoOmbro, meioTronco = p.ladoDoOmbro - meioBraco - g, fundo = f.espessuraDoTronco / 2;
  const topoDoTronco = p.ombro + M.diametro / 2 + 10, meiaCabeca = meioTronco * 0.7, frenteDaCabeca = fundo * 0.75, pescoco = topoDoTronco + 60;

  /* bacia: a coluna entre os quadris, o motor da cintura em cima e os dois primeiros do quadril dos lados */
  por('bacia', 'bacia', 'carcaca', caixa([-(p.ladoDoQuadril - G.espessura / 2), p.quadril - G.diametro * 0.22, -fundo * 0.55], [p.ladoDoQuadril - G.espessura / 2, p.cintura - M.espessura, fundo * 0.55]));
  motor('tronco', [0, p.cintura - M.espessura / 2, 0], M, 16);

  por('tronco', 'tronco', 'carcaca', caixa([-meioTronco, p.cintura + g, -fundo], [meioTronco, topoDoTronco, fundo]));
  por('pescoco', 'tronco', 'motor', disco([0, topoDoTronco + 30, 0], 1, meiaCabeca * 0.8, 60, 16));
  por('cabeca', 'tronco', 'carcaca', caixa([-meiaCabeca, pescoco, -frenteDaCabeca], [meiaCabeca, f.altura, frenteDaCabeca]));
  por('visor', 'tronco', 'motor', caixa([-meiaCabeca * 0.85, pescoco + (f.altura - pescoco) * 0.45, frenteDaCabeca], [meiaCabeca * 0.85, pescoco + (f.altura - pescoco) * 0.72, frenteDaCabeca + 8]));

  for (const [L, s] of [['E', 1], ['D', -1]]) {
    const x = s * p.ladoDoQuadril, xo = s * p.ladoDoOmbro;
    const lados = (nome) => `${nome}.${L}`;
    /* caixa centrada em `cx` com meia largura `mx` */
    const c = (cx, mx, y0, y1, z0, z1) => caixa([cx - mx, y0, z0], [cx + mx, y1, z1]);
    /* as duas chapas que abraçam um disco de eixo X */
    const garfo = (nome, osso, cx, tam, y0, y1, meioZ) => { for (const d of [-1, 1]) por(`${nome}-${d < 0 ? 'a' : 'b'}.${L}`, osso, 'carcaca', c(cx + d * (tam.espessura / 2 + g + CHAPA / 2), CHAPA / 2, y0, y1, -meioZ, meioZ)); };

    /* quadril: inclinar (eixo X, por dentro), abrir (eixo Z, atrás) e girar (eixo Y, embaixo) */
    const zAbrir = -(G.diametro / 2 + g + G.espessura / 2), yGirar = p.quadril - G.diametro / 2 - g - G.espessura / 2;
    motor(lados('quadril-inclinar'), [s * (p.ladoDoQuadril - G.espessura / 2), p.quadril, 0], G, 24);
    motor(lados('quadril-abrir'), [x, p.quadril, zAbrir], G, 24);
    motor(lados('coxa'), [x, yGirar, 0], G, 24);
    por(lados('aba-do-quadril'), lados('quadril-inclinar'), 'carcaca', c(x + s * (g + CHAPA / 2), CHAPA / 2, p.quadril - 20, p.quadril + 20, zAbrir, 20));
    por(lados('aba-da-coxa'), lados('quadril-abrir'), 'carcaca', c(x, 20, yGirar, p.quadril, -G.diametro / 2 - CHAPA, -G.diametro / 2));

    por(lados('coxa'), lados('coxa'), 'carcaca', c(x, G.espessura / 2, p.joelho, yGirar - G.espessura / 2 - g, -G.diametro * 0.32, G.diametro * 0.32));
    motor(lados('canela'), [x, p.joelho, 0], G, 24);

    const abaixoDoJoelho = p.joelho - G.diametro / 2 - g;
    garfo('garfo-do-joelho', lados('canela'), x, G, abaixoDoJoelho - 30, p.joelho + 22, 24);
    por(lados('travessa-da-canela'), lados('canela'), 'carcaca', c(x, G.espessura / 2 + g + CHAPA, abaixoDoJoelho - 30, abaixoDoJoelho, -24, 24));
    por(lados('canela'), lados('canela'), 'carcaca', c(x, M.espessura / 2 + 4, p.tornozelo, abaixoDoJoelho - 30, -M.diametro * 0.35, M.diametro * 0.35));
    motor(lados('tornozelo'), [x, p.tornozelo, 0], M, 16);

    /* tornozelo: o disco de lado fica atrás, preso ao disco de inclinar pelas duas abas */
    const zLado = -(M.diametro / 2 + g + M.espessura / 2), sola = p.tornozelo - M.diametro / 2 - g;
    motor(lados('pe'), [x, p.tornozelo, zLado], M, 16);
    for (const d of [-1, 1]) por(lados(`aba-do-tornozelo-${d < 0 ? 'a' : 'b'}`), lados('tornozelo'), 'carcaca', c(x + d * (M.espessura / 2 + g + CHAPA / 2), CHAPA / 2, p.tornozelo - 14, p.tornozelo + 14, zLado, 12));

    por(lados('sola'), lados('pe'), 'sola', c(x, f.pe.largura / 2, 0, sola, p.calcanhar, p.ponta));
    por(lados('peito-do-pe'), lados('pe'), 'carcaca', c(x, f.pe.largura / 2 - 6, sola, sola + M.diametro * 0.3, M.diametro / 2 + g, p.ponta - 14));
    por(lados('apoio-do-pe'), lados('pe'), 'carcaca', c(x, 14, 0, p.tornozelo + 14, zLado - M.espessura / 2 - CHAPA, zLado - M.espessura / 2));

    /* ombro: inclinar (eixo X, no tronco), abrir (eixo Z, atrás) e girar (eixo Y, embaixo) */
    const zOmbro = -(M.diametro / 2 + g + M.espessura / 2), yBraco = p.ombro - M.diametro / 2 - g - M.espessura / 2;
    motor(lados('ombro-inclinar'), [s * (p.ladoDoOmbro - meioBraco - M.espessura / 2), p.ombro, 0], M, 16);
    motor(lados('ombro-abrir'), [xo, p.ombro, zOmbro], M, 16);
    motor(lados('braco'), [xo, yBraco, 0], M, 16);
    por(lados('aba-do-ombro'), lados('ombro-inclinar'), 'carcaca', c(xo - s * (meioBraco - 3), 3, p.ombro - 16, p.ombro + 16, zOmbro, 16));
    por(lados('aba-do-braco'), lados('ombro-abrir'), 'carcaca', c(xo, 16, yBraco, p.ombro, -M.diametro / 2 - CHAPA, -M.diametro / 2));

    const acimaDoCotovelo = p.cotovelo + M.diametro / 2 + g, abaixoDoCotovelo = p.cotovelo - M.diametro / 2 - g;
    por(lados('braco'), lados('braco'), 'carcaca', c(xo, meioBraco, acimaDoCotovelo, yBraco - M.espessura / 2 - g, -M.diametro * 0.36, M.diametro * 0.36));
    por(lados('pino-do-cotovelo'), lados('braco'), 'carcaca', c(xo, M.espessura / 2, p.cotovelo, acimaDoCotovelo, -14, 14));
    motor(lados('antebraco'), [xo, p.cotovelo, 0], M, 16);

    garfo('garfo-do-cotovelo', lados('antebraco'), xo, M, abaixoDoCotovelo - 20, p.cotovelo + 16, 18);
    por(lados('travessa-do-antebraco'), lados('antebraco'), 'carcaca', c(xo, M.espessura / 2 + g + CHAPA, abaixoDoCotovelo - 20, abaixoDoCotovelo, -18, 18));
    /* o antebraço não passa da face da palma, para a mão alcançar o que segura */
    por(lados('antebraco'), lados('antebraco'), 'carcaca', c(xo, Math.min(meioBraco * 0.75, f.palmaAoEixo - 4), p.punho + P.espessura, abaixoDoCotovelo - 20, -M.diametro * 0.32, M.diametro * 0.32));
    motor(lados('mao'), [xo, p.punho + P.espessura / 2, 0], P, 16);

    por(lados('mao'), lados('mao'), 'carcaca', caixa([xo - s * f.palmaAoEixo, p.punho - g - f.altura * 0.075, -P.diametro / 2], [xo + s * f.palmaAoEixo * 0.4, p.punho - g, P.diametro / 2]));
  }
  return pecas;
}
