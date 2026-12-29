/* carcaca.js — o robô em blocos desenhados: os mesmos ossos e os mesmos motores de `blocos.js`, com a casca que um conjunto de valores de `carcaca-desenhos.js` descreve.
   Cada peça é `{ nome, osso, cor, motor?, vertices, faces, normais }`, em milímetro no repouso. Constrói-se o lado esquerdo e o direito é o espelho. */
import { casca, circulo, contorno, disco, espelhar, faixa, prisma, secao } from './carcaca-solidos.js';
import { posicoesDaFicha } from './esqueleto.js';

const CHAPA = 8, CHANFRO = 3;
const lerp = (a, b, t) => a + (b - a) * t;
/* o valor das estações [t, a, b, c] em t */
function emT(estacoes, t) {
  let i = 0; while (i + 2 < estacoes.length && estacoes[i + 1][0] < t) i += 1;
  const [a, b] = [estacoes[i], estacoes[i + 1]], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
  return a.map((v, e) => lerp(v, b[e], k));
}

export function blocosDaCarcaca(f, motores, d) {
  const p = posicoesDaFicha(f), G = f.motorGrande, M = f.motorMedio, P = f.motorPequeno, g = f.folgaDeGiro, J = d.junta;
  const meio = [], lado = [];
  const por = (lista, nome, osso, cor, solidoDaPeca, motor) => lista.push({ nome, osso, cor, ...(motor ? { motor } : {}), ...solidoDaPeca });
  const centro = (nome, osso, solidoDaPeca, cor = 'carcaca') => por(meio, nome, osso, cor, solidoDaPeca);
  const um = (nome, osso, solidoDaPeca, cor = 'carcaca') => por(lado, nome, osso, cor, solidoDaPeca);
  const paiDe = new Map(motores.ossos.map((o) => [o.nome, o.pai]));
  const eixoDe = (gira) => Object.values(motores.ossos.find((o) => o.nome === gira).eixos)[0].findIndex((x) => Math.abs(x) > 0.5);

  /* o disco do motor `gira`, no osso pai dele, e a capa sobre o aro quando o desenho a pede; `fora` é o lado da borda chanfrada */
  const motor = (lista, gira, c, tam, lados, fora, comCapa) => {
    const e = eixoDe(gira), osso = paiDe.get(gira);
    por(lista, `motor-${gira}`, osso, 'motor', disco(c, e, tam.diametro, tam.espessura, lados, fora && !(J.capa && comCapa) ? CHANFRO : 0, fora || 1), { osso: gira, eixo: e, centro: c, diametro: tam.diametro, espessura: tam.espessura });
    const K = J.capa; if (!K || !comCapa) return;
    const R = tam.diametro / 2 + K.raio, largura = tam.espessura * K.largura;
    /* o polígono no plano do disco, em (e+1, e+2); `alto` é o eixo y, ou z no disco deitado */
    const alto = e === 1 ? 2 : 1, u = (e + 1) % 3, cheia = K.ate - K.de >= 360;
    const pts = Array.from({ length: cheia ? K.lados : K.lados / 2 + 1 }, (_, i) => {
      const a = ((K.de + ((K.ate - K.de) * i) / (cheia ? K.lados : K.lados / 2)) * Math.PI) / 180, cima = R * Math.cos(a), traves = R * Math.sin(a);
      const q = u === alto ? [cima, traves] : [traves, cima];
      return [c[u] + q[0], c[(e + 2) % 3] + q[1]];
    });
    por(lista, `capa-${gira}`, osso, 'carcaca', prisma(e, pts, c[e] - largura / 2, c[e] + largura / 2, d.vinco > 30 ? 50 : 20));
  };

  const x = p.ladoDoQuadril, xo = p.ladoDoOmbro;
  const meioBraco = f.larguraTotal / 2 - xo, meioTronco = xo - meioBraco - g, fundo = f.espessuraDoTronco / 2;
  const topoDoTronco = p.ombro + M.diametro / 2 + 10 + d.tronco.sobe, baixoDoTronco = p.cintura + g;
  const rG = G.diametro / 2, rM = M.diametro / 2, rP = P.diametro / 2;

  /* ---- bacia ---- */
  const B = d.bacia, raioDaBacia = rG + g - 1.5, meiaBacia = x * B.largura + 2;
  motor(meio, 'tronco', [0, p.cintura - M.espessura / 2, 0], M, 16, 1, false);
  /* o tambor da bacia fica dentro do raio em que passam os motores de abrir e de girar a perna */
  const R = raioDaBacia * B.raio;
  centro('bacia', 'bacia', prisma(0, contorno(circulo([p.quadril, 0], R, B.lados).map(([y, z]) => [Math.max(y, p.quadril - 0.78 * R), z])), -meiaBacia, meiaBacia, d.vinco));
  centro('coluna', 'bacia', prisma(1, [[-22, -30], [22, -30], [22, 30], [-22, 30]], p.quadril, p.cintura - M.espessura + 2), 'motor');

  /* ---- tronco ---- */
  const T = d.tronco, anelDoTronco = secao(...T.secao), altoDoTronco = topoDoTronco - baixoDoTronco;
  const noTronco = (t) => { const [, kx, zf, zb] = emT(T.estacoes, t); return { y: topoDoTronco - t * altoDoTronco, rx: meioTronco * kx, zf: fundo * zf, zb: fundo * zb }; };
  centro('tronco', 'tronco', casca([...T.estacoes].reverse().map(([t]) => { const s = noTronco(t); return anelDoTronco.map(([a, b]) => [s.rx * a, s.y, (b > 0 ? s.zf : s.zb) * b]); }), d.vinco));
  if (T.cunha) {
    const C = T.cunha, z = (t) => noTronco(t).zf - 6;
    const perfil = [[noTronco(C.alto).y, z(C.alto)], [noTronco(C.meio).y, noTronco(C.meio).zf + C.saliencia], [noTronco(C.baixo).y, z(C.baixo)], [noTronco(C.meio).y, z(C.meio) - 14]];
    centro('cunha', 'tronco', prisma(0, contorno(perfil), -meioTronco * C.largura, meioTronco * C.largura));
  }
  if (T.mochila) {
    const C = T.mochila, s = noTronco((C.alto + C.baixo) / 2), y0 = noTronco(C.baixo).y, y1 = noTronco(C.alto).y, mx = meioTronco * C.largura, z0 = -s.zb - C.vao - C.fundo, z1 = -s.zb - C.vao, c = 10;
    centro('bateria', 'tronco', prisma(1, [[z0 + c, -mx], [z0, -mx + c], [z0, mx - c], [z0 + c, mx], [z1, mx], [z1, -mx]], y0, y1));
    for (const [i, y] of [y0 + 24, y1 - 24].entries()) centro(`suporte-da-bateria-${i}`, 'tronco', prisma(1, [[z1 - 2, -mx * 0.7], [-s.zb + 2, -mx * 0.7], [-s.zb + 2, mx * 0.7], [z1 - 2, mx * 0.7]], y - 8, y + 8), 'motor');
  }
  const L = d.painel;
  for (const [i, [u0, t0, u1, t1]] of L.linhas.entries()) {
    const passos = T.estacoes.map(([t]) => t).filter((t) => t > t0 + 1e-6 && t < t1 - 1e-6), ts = [t0, ...passos, t1];
    const anelDaLinha = (t) => { const s = noTronco(t), cx = s.rx * lerp(u0, u1, (t - t0) / (t1 - t0)), w = L.largura / 2; return [[cx - w, s.y, s.zf - 4], [cx + w, s.y, s.zf - 4], [cx + w, s.y, s.zf + 1.2], [cx - w, s.y, s.zf + 1.2]]; };
    centro(`linha-${i}`, 'tronco', casca(ts.map(anelDaLinha), 20), 'motor');
  }
  for (const [i, [u, t]] of L.tampas.entries()) { const s = noTronco(t); centro(`tampa-${i}`, 'tronco', disco([s.rx * u, s.y, s.zf + 1], 2, L.raio * 2, 4, 6, 0, 1, 0), 'motor'); }

  /* ---- pescoço, cabeça e visor ---- */
  const H = d.cabeca, baseDaCabeca = topoDoTronco + H.pescoco, meiaCabeca = meioTronco * 0.7 * H.largura, fundoDaCabeca = fundo * 0.72, anelDaCabeca = secao(...H.secao);
  const altoDaCabeca = f.altura - baseDaCabeca;
  /* as estações da cabeça vão de baixo (t = 0) para o alto */
  const cabecaEm = (h) => { const [, kx, zf, zb] = emT(H.estacoes, h); return { y: baseDaCabeca + h * altoDaCabeca, rx: meiaCabeca * kx, zf: fundoDaCabeca * zf, zb: fundoDaCabeca * zb }; };
  centro('pescoco', 'tronco', disco([0, (topoDoTronco + baseDaCabeca) / 2, -4], 1, meiaCabeca * 0.66, baseDaCabeca - topoDoTronco + 16, 10), 'motor');
  centro('cabeca', 'tronco', casca(H.estacoes.map(([h]) => { const s = cabecaEm(h); return anelDaCabeca.map(([a, b]) => [s.rx * a, s.y, (b > 0 ? s.zf : s.zb) * b]); }), d.vinco));
  const V = d.visor;
  if (V.moldura) {
    const s = cabecaEm((V.de + V.ate) / 2), y0 = cabecaEm(V.de).y, y1 = cabecaEm(V.ate).y, mx = s.rx * 0.8, z = s.zf, w = 9;
    const barra = (nome, ax, bx, ay, by) => centro(nome, 'tronco', prisma(2, [[ax, ay], [bx, ay], [bx, by], [ax, by]], z - 6, z + V.moldura));
    centro('visor', 'tronco', prisma(2, [[-mx, y0], [mx, y0], [mx, y1], [-mx, y1]], z - 4, z + V.saliencia), 'motor');
    barra('moldura-baixo', -mx - w, mx + w, y0 - w, y0); barra('moldura-alto', -mx - w, mx + w, y1, y1 + w);
    barra('moldura-e', mx, mx + w, y0, y1); barra('moldura-d', -mx - w, -mx, y0, y1);
  } else {
    /* a faixa acompanha as arestas da cabeça cujo meio cai dentro do arco, medido a partir da frente */
    const n = anelDaCabeca.length, dentro = (i) => { const a = anelDaCabeca[i], b = anelDaCabeca[(i + 1) % n]; return Math.abs((Math.atan2(a[0] + b[0], a[1] + b[1]) * 180) / Math.PI) <= V.arco / 2; };
    let ini = 0; while (ini < n && !(dentro(ini) && !dentro((ini + n - 1) % n))) ini += 1;
    const ids = [ini % n]; for (let k = 0; k < n && dentro((ini + k) % n); k += 1) ids.push((ini + k + 1) % n);
    const borda = (h, sai) => { const s = cabecaEm(h); return ids.map((i) => { const [a, b] = anelDaCabeca[i], q = [s.rx * a, (b > 0 ? s.zf : s.zb) * b], r = Math.hypot(...q) || 1; return [q[0] * (1 + sai / r), s.y, q[1] * (1 + sai / r)]; }); };
    const alturas = [V.de, ...H.estacoes.map(([h]) => h).filter((h) => h > V.de + 1e-6 && h < V.ate - 1e-6), V.ate];
    const frente = alturas.map((h) => borda(h, V.saliencia + V.inclina * (1 - (h - V.de) / (V.ate - V.de)))), tras = alturas.map((h) => borda(h, -4));
    centro('visor', 'tronco', faixa(frente, tras, d.vinco), 'motor');
  }

  /* ---- os membros ---- */
  const anel = secao(...d.membro.secao);
  /* a casca de um membro, de `yAlto` a `yBaixo`, centrada em `cx`, com meia largura `bx` e meio fundo `bz` de base */
  const membro = (nome, osso, cx, bx, bz, yAlto, yBaixo, estacoes) => um(nome, osso, casca([...estacoes].reverse().map(([t, kx, kz, dz]) => anel.map(([a, b]) => [cx + a * bx * kx, lerp(yAlto, yBaixo, t), dz * bz + b * bz * kz])), d.vinco));
  /* a chapa curta à frente da viga */
  const chapa = (nome, osso, cx, bx, bz, yAlto, yBaixo, estacoes) => {
    const C = d.membro.chapa; if (!C) return;
    const borda = (t) => { const [, kx, kz, dz] = emT(estacoes, t), y = lerp(yAlto, yBaixo, t), w = bx * kx * C.largura, z = dz * bz + bz * kz + 3; return [[cx - w, y, z - 4], [cx + w, y, z - 4], [cx + w * 0.82, y, z + C.espessura], [cx - w * 0.82, y, z + C.espessura]]; };
    um(nome, osso, casca([borda(C.ate), borda(C.de)], 20));
  };
  /* bochecha: o contorno (z, y) entre dois discos, extrudado em x */
  const chapaX = (nome, osso, cx, a, b, espessura = CHAPA, lados = J.lados) => um(nome, osso, prisma(0, contorno([...circulo([a[1], a[0]], a[2], lados), ...circulo([b[1], b[0]], b[2], lados)]), cx - espessura / 2, cx + espessura / 2));
  const tampa = (nome, osso, cx, y, r) => { if (J.tampa) um(nome, osso, disco([cx, y, 0], 0, 2 * J.tampa * r, 5, 8, 0, 1, 0), 'motor'); };

  /* quadril */
  const zAbrir = -(rG + g + G.espessura / 2), yGirar = p.quadril - rG - g - G.espessura / 2;
  motor(lado, 'quadril-inclinar.E', [x - G.espessura / 2, p.quadril, 0], G, 24, 0, false);
  motor(lado, 'quadril-abrir.E', [x, p.quadril, zAbrir], G, 24, -1, true);
  motor(lado, 'coxa.E', [x, yGirar, 0], G, 24, -1, false);
  chapaX('aba-do-quadril', 'quadril-inclinar.E', x + g + CHAPA / 2, [0, p.quadril, J.aba * rG], [zAbrir, p.quadril, J.aba * rG], CHAPA, 6);
  um('aba-da-coxa', 'quadril-abrir.E', prisma(2, [[x - 20, yGirar], [x + 2, yGirar], [x + 2, p.quadril - J.aba * rG - 8], [x - 20, p.quadril - J.aba * rG - 8]], zAbrir + G.espessura / 2, -rG - 1), 'motor');

  /* coxa e joelho */
  const topoDaCoxa = yGirar - G.espessura / 2 - g;
  membro('coxa', 'coxa.E', x, G.espessura / 2, rG * 0.82, topoDaCoxa, p.joelho + 2, d.coxa);
  chapa('chapa-da-coxa', 'coxa.E', x, G.espessura / 2, rG * 0.82, topoDaCoxa, p.joelho + rG, d.coxa);
  motor(lado, 'canela.E', [x, p.joelho, 0], G, 24, 1, true);

  const baixoDoJoelho = p.joelho - rG - g, garfoX = G.espessura / 2 + g + CHAPA / 2, peDoGarfo = baixoDoJoelho - 22;
  for (const [s, nome] of [[-1, 'a'], [1, 'b']]) chapaX(`garfo-do-joelho-${nome}`, 'canela.E', x + s * garfoX, [0, p.joelho, J.bochecha * rG], [0, peDoGarfo, rG * 0.3]);
  tampa('tampa-do-joelho', 'canela.E', x + garfoX + CHAPA / 2 + 1.5, p.joelho, rG);
  um('travessa-da-canela', 'canela.E', prisma(0, [[baixoDoJoelho - 26, -20], [baixoDoJoelho, -24], [baixoDoJoelho, 24], [baixoDoJoelho - 26, 20]], x - garfoX, x + garfoX), 'motor');
  membro('canela', 'canela.E', x, M.espessura / 2 + 2, rM, baixoDoJoelho - 4, p.tornozelo + 8, d.canela);
  chapa('chapa-da-canela', 'canela.E', x, M.espessura / 2 + 2, rM, baixoDoJoelho, p.tornozelo + rM, d.canela);

  /* tornozelo e pé */
  motor(lado, 'tornozelo.E', [x, p.tornozelo, 0], M, 16, 1, false);
  const zLado = -(rM + g + M.espessura / 2), sola = p.tornozelo - rM - g, traseira = zLado - M.espessura / 2, abaX = M.espessura / 2 + g + CHAPA / 2;
  motor(lado, 'pe.E', [x, p.tornozelo, zLado], M, 16, -1, true);
  for (const [s, nome] of [[-1, 'a'], [1, 'b']]) chapaX(`aba-do-tornozelo-${nome}`, 'tornozelo.E', x + s * abaX, [0, p.tornozelo, Math.max(J.aba, J.bochecha * 0.6) * rM], [zLado, p.tornozelo, J.aba * rM], CHAPA, 6);
  tampa('tampa-do-tornozelo', 'tornozelo.E', x + abaX + CHAPA / 2 + 1.5, p.tornozelo, rM * 0.8);

  const F = d.pe, mx = f.pe.largura / 2, planta = secao(10, F.bico, 0.5);
  /* a sola em planta: o mesmo contorno, mais estreito no calcanhar */
  const contornoDaSola = (folga, atras = p.calcanhar) => planta.map(([a, b]) => [(atras + p.ponta) / 2 + b * ((p.ponta - atras) / 2 - folga), x + a * (mx - folga) * (b < 0 ? 0.86 : 1)]);
  um('sola', 'pe.E', casca([contornoDaSola(0).map(([z, cx]) => [cx, 0, z]), contornoDaSola(0, traseira - 7).map(([z, cx]) => [cx, sola * 0.75, z]), contornoDaSola(3, traseira - 7).map(([z, cx]) => [cx, sola, z])], 40), 'sola');
  um('peito-do-pe', 'pe.E', prisma(0, contorno([[sola - 2, rM * 0.62], [sola - 2, p.ponta - 6], [sola + F.peito * 0.42, p.ponta - 12], [sola + F.peito, rM + 36], [sola + F.peito, rM + g + 4], [sola + 2, rM * 0.62]]), x - mx + 5, x + mx - 5, 25));
  um('apoio-do-pe', 'pe.E', prisma(2, contorno([...circulo([x, p.tornozelo], J.aba * rM + 3, 6), [x - mx * F.calco, sola - 2], [x + mx * F.calco, sola - 2]]), traseira - 9, traseira), 'carcaca');

  /* ombro */
  const zOmbro = -(rM + g + M.espessura / 2), yBraco = p.ombro - rM - g - M.espessura / 2;
  motor(lado, 'ombro-inclinar.E', [xo - meioBraco - M.espessura / 2, p.ombro, 0], M, 16, 0, false);
  motor(lado, 'ombro-abrir.E', [xo, p.ombro, zOmbro], M, 16, -1, true);
  motor(lado, 'braco.E', [xo, yBraco, 0], M, 16, -1, true);
  chapaX('aba-do-ombro', 'ombro-inclinar.E', xo - meioBraco + 3, [0, p.ombro, J.ombro * rM], [zOmbro, p.ombro, J.ombro * rM], 6);
  um('aba-do-braco', 'ombro-abrir.E', prisma(2, [[xo - J.ombro * rM, yBraco], [xo + J.ombro * rM, yBraco], [xo + J.ombro * rM, p.ombro - 6], [xo - J.ombro * rM, p.ombro - 6]], zOmbro + M.espessura / 2, -rM + 6), 'motor');

  /* braço, cotovelo, antebraço */
  const topoDoBraco = yBraco - M.espessura / 2 - g;
  /* o braço estreita até caber entre as bochechas do cotovelo, e o antebraço não passa do motor de girar a perna */
  const bxB = Math.min(meioBraco, (M.espessura / 2 + g * 0.75) / 0.66);
  membro('braco', 'braco.E', xo, bxB, rM * 0.8, topoDoBraco, p.cotovelo + 4, d.braco);
  chapa('chapa-do-braco', 'braco.E', xo, bxB, rM * 0.8, topoDoBraco, p.cotovelo + rM, d.braco);
  motor(lado, 'antebraco.E', [xo, p.cotovelo, 0], M, 16, 1, true);

  const baixoDoCotovelo = p.cotovelo - rM - g, cotoveloX = M.espessura / 2 + g + CHAPA / 2;
  for (const [s, nome] of [[-1, 'a'], [1, 'b']]) chapaX(`garfo-do-cotovelo-${nome}`, 'antebraco.E', xo + s * cotoveloX, [0, p.cotovelo, J.bochecha * rM], [0, baixoDoCotovelo - 12, rM * 0.32]);
  tampa('tampa-do-cotovelo', 'antebraco.E', xo + cotoveloX + CHAPA / 2 + 1.5, p.cotovelo, rM);
  um('travessa-do-antebraco', 'antebraco.E', prisma(0, [[baixoDoCotovelo - 18, -15], [baixoDoCotovelo, -18], [baixoDoCotovelo, 18], [baixoDoCotovelo - 18, 15]], xo - cotoveloX, xo + cotoveloX), 'motor');
  const A = d.antebraco, altoDoPunho = p.punho + P.espessura - 8, bxA = Math.min(meioBraco * 0.92, (xo - x - rG) / Math.max(...A.estacoes.map(([, k]) => k))), bzA = rM * 0.72;
  if (A.vao) {
    const meiaBarra = (bxA * (1 - A.vao)) / 2, cx = bxA - meiaBarra;
    for (const [s, nome] of [[-1, 'a'], [1, 'b']]) membro(`antebraco-${nome}`, 'antebraco.E', xo + s * cx, meiaBarra, bzA, baixoDoCotovelo - 10, altoDoPunho, A.estacoes);
  } else membro('antebraco', 'antebraco.E', xo, bxA, bzA, baixoDoCotovelo - 10, altoDoPunho, A.estacoes);
  motor(lado, 'mao.E', [xo, p.punho + P.espessura / 2, 0], P, 16, -1, false);

  /* mão: a palma fica plana a `palmaAoEixo` do eixo, para dentro */
  const dentro = xo - f.palmaAoEixo, topo = p.punho - g, comprimento = f.altura * 0.075, meioDaPalma = topo - comprimento * 0.55, fecho = d.mao.fecho;
  um('mao', 'mao.E', prisma(2, [[dentro, meioDaPalma], [xo + 6, meioDaPalma], [xo + f.palmaAoEixo * 0.45, topo - 14], [xo + f.palmaAoEixo * 0.3, topo], [dentro, topo]], -rP * 0.9, rP * 0.9));
  um('dedos', 'mao.E', prisma(2, [[dentro, topo - comprimento], [dentro + 14, topo - comprimento - 2], [dentro + 14 + 20 * (1 - fecho), meioDaPalma], [dentro, meioDaPalma]], -rP * 0.82, rP * 0.82));
  um('polegar', 'mao.E', prisma(0, [[topo - 8, rP * 0.8], [topo - 26, rP * 0.8], [topo - comprimento * 0.7, rP + 6], [topo - comprimento * 0.62, rP + 17], [topo - 16, rP + 14]].map(([y, z]) => [y, z]), dentro + 2, dentro + 18));

  const direito = lado.map((q) => ({
    ...q, ...espelhar(q), nome: q.nome.replace(/\.E\b/, '.D'), osso: q.osso.replace(/\.E$/, '.D'),
    ...(q.motor ? { motor: { ...q.motor, osso: q.motor.osso.replace(/\.E$/, '.D'), centro: [-q.motor.centro[0], q.motor.centro[1], q.motor.centro[2]] } } : {}),
  }));
  const lados = (lista, L) => lista.map((q) => ({ ...q, nome: q.motor || q.nome.startsWith('capa-') ? q.nome : `${q.nome}.${L}` }));
  return [...meio, ...lados(lado, 'E'), ...lados(direito, 'D')];
}

/** Triângulos e vértices do exportador: um vértice por par distinto de ponto e normal em cada peça. */
export function contar(pecas) {
  let triangulos = 0, vertices = 0;
  for (const q of pecas) {
    triangulos += q.faces.length;
    vertices += new Set(q.faces.flatMap((face, i) => face.map((v, c) => `${v}:${q.normais[i][c].map((n) => Math.round(n * 1000)).join(',')}`))).size;
  }
  return { triangulos, vertices };
}
