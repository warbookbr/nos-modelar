/* carro.mjs — o sedã de base em três níveis de detalhe, como ensaio de desenho (plano 2026-12-27-niveis-de-detalhe-do-carro, fatia 1).

   `carroNoNivel(1 | 2 | 3)` devolve { esqueleto, corpos: [{ nome, grupo, material, m, apoios }] }, em mm. O nível 1 é o carro da família
   sem mudança. Os outros partem das mesmas vistas da família e tiram ou somam peças; cada peça nova sai de uma linha do esqueleto, e
   `apoios` diz em que corpo ela encosta e para que lado, para `medir.mjs` conferir. Nada daqui entra na família. */
import { TABELA } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { parametrosDoCarro } from '../../../../procedural/familias/carro-lowpoly/index.js';
import { carroceriaDasVistas, solidoDoCarro } from '../../../../procedural/familias/carro-lowpoly/solido.js';
import { deslocar, vistasDosVidros } from '../../../../procedural/familias/carro-lowpoly/vidros.js';
import { interiorDaCabine } from '../../../../procedural/familias/carro-lowpoly/interior.js';
import { PERFIL_DA_RODA, poligonoDaRoda } from '../../../../procedural/familias/carro-lowpoly/roda.js';
import { solidoPelasVistas } from '../../../../procedural/nucleo/lacos-pelas-vistas.js';
import { caixa, corpo, espelhar, loft, naPlanta, noLado, unir } from './solidos.mjs';

/* a largura e o fundo do sulco das portas, e quanto um corte passa da lataria */
const SULCO = 8;
const FUNDO = 10;
const FORA = 30;
/* a moldura das janelas, que é também a distância das linhas novas às bordas e entre as peças da frente */
const MARGEM = 40;
const LADOS_DA_RODA = 16;
const INTERNAS = ['corpoDeBaixo.caixaDianteira', 'corpoDeBaixo.caixaTraseira'];
const LADOS = [['Esq', (m) => m], ['Dir', espelhar]];
const entre = ([a, b], [c, d], t) => a + ((b - a) * (t - c)) / (d - c);
const daLataria = (nomes) => (nomes.some((n) => /[aA]rco|Caixa/.test(n)) ? 'bolsao' : 'lataria');

export function carroNoNivel(nivel) {
  const parametros = parametrosDoCarro(nivel === 1 ? TABELA : { ...TABELA, ladosDoArco: LADOS_DA_RODA });
  const s = solidoDoCarro(parametros);
  const E = s.esqueleto;
  const { A } = E;
  const corpos = [];
  const por = (nome, grupo, material, m, apoios = []) => corpos.push({ nome, grupo, material, m, apoios });
  const nosDois = (nome, grupo, material, m, apoios) => { for (const [lado, f] of LADOS) por(`${nome}${lado}`, grupo, material, f(m), apoios?.map((a) => ({ ...a, em: a.em.replace('*', lado), para: lado === 'Dir' ? [-a.para[0], a.para[1], a.para[2]] : a.para }))); };

  if (nivel === 1) {
    por('carroceria', 'lataria', 'lataria', corpo(s.carroceria, daLataria));
    const aro = (nomes) => (nomes.some((n) => /bordaDoAro|calota|Miolo/.test(n)) ? 'aro' : 'pneu');
    for (const [nome, r] of Object.entries(s.rodas)) por(`roda ${nome}`, 'rodas', 'pneu', corpo(r, aro));
    for (const [grupo, material] of [['vidros', 'vidro'], ['paraChoques', 'paraChoque'], ['farois', 'farol'], ['grade', 'grade'], ['lanternas', 'lanterna']]) {
      for (const [nome, c] of Object.entries(s[grupo])) por(nome, { farois: 'faróis e grade', grade: 'faróis e grade', paraChoques: 'para-choques' }[grupo] ?? grupo, material, corpo(c, material));
    }
    return { esqueleto: E, corpos };
  }

  const detalhado = nivel === 3;
  /* ------------------------------------------------ a lataria, com as quinas do nível 3 */
  const vistas = { ...s.vistas };
  /* a cabine arredondada começa no pé dela, e não por dentro do corpo: ali a planta a apara e a faixa das colunas acabava em ponta */
  if (detalhado) vistas.estufa = { ...vistas.estufa, lado: { trechos: { ...vistas.estufa.lado.trechos, fundo: [E.baseTampa, [E.basePB[0], E.estufa[0][1]], E.basePB] } }, quinas: QUINAS_DA_CABINE };
  const doVidro = vistasDosVidros(E);
  const recortes = { ...(detalhado ? vistasDosVidros(E, 'rebaixado', { recuo: 60 }).recortes : doVidro.recortes), ...s.vistasDosDetalhes.recortes };
  for (const nome of Object.keys(s.vistasDosDetalhes.recortesDasLuzes)) delete recortes[nome];
  let lataria = corpo(carroceriaDasVistas(vistas, INTERNAS, recortes), daLataria);
  const tirar = (...cortes) => { lataria = lataria.subtract(unir(cortes)); };
  const tirarDosDois = (...cortes) => tirar(...cortes, ...cortes.map(espelhar));
  let paraChoques = Object.fromEntries(Object.entries(s.paraChoques).map(([nome, c]) => [nome, corpo(c, 'paraChoque')]));

  /* ------------------------------------------------ vidros */
  for (const [nome, v] of Object.entries(doVidro.vidros)) por(nome, 'vidros', detalhado ? 'vidroTransparente' : 'vidro', corpo(solidoPelasVistas(v), detalhado ? 'vidroTransparente' : 'vidro'));

  /* ------------------------------------------------ faróis, grade e lanternas: a moldura rente e a lente recuada, no lugar da chapa */
  const X = A.meiaLargura;
  /* a camada de uma luz entre duas profundidades, dobrando o canto: de `x0` na face até `z1` na lateral */
  const camada = ({ zFace, sentido: q }, x0, z1, ys, d0, d1, material) => naPlanta([[x0, zFace - q * d0], [X - d0, zFace - q * d0], [X - d0, z1], [X - d1, z1], [X - d1, zFace - q * d1], [x0, zFace - q * d1]], ys, material);
  const BORDA = 12;
  const RECUO = 10;
  const fundoDaLuz = detalhado ? 40 : 24;
  for (const [ponta, luz] of Object.entries(E.luzes)) {
    const q = luz.sentido;
    const peca = luz.pecas.find((p) => !p.centro);
    const [grupo, nome, cor] = ponta === 'frente' ? ['faróis e grade', 'farol', 'farol'] : ['lanternas', 'lanterna', 'lanterna'];
    const x0 = peca.x[0];
    const z1 = peca.dobra.z;
    const [y0, y1] = peca.y;
    const dentro = [x0 + BORDA, z1 + q * BORDA, [y0 + BORDA, y1 - BORDA]];
    tirarDosDois(camada(luz, x0, z1, [y0, y1], -FORA, fundoDaLuz, 'lataria'));
    let moldura = camada(luz, x0, z1, [y0, y1], 0, fundoDaLuz, 'grade');
    const deFrente = [0, 0, -q];
    const naLataria = [{ em: 'carroceria', para: deFrente }];
    if (!detalhado) {
      moldura = moldura.subtract(camada(luz, ...dentro, -FORA, fundoDaLuz + 1, 'grade'));
      nosDois(`moldura do ${nome}`, grupo, 'grade', moldura, naLataria);
      nosDois(nome, grupo, cor, camada(luz, ...dentro, RECUO, fundoDaLuz, cor), naLataria);
      continue;
    }
    /* o nível 3: a caixa com fundo, as peças de luz de pé no fundo dela e a tampa transparente recuada 4 mm */
    const noFundo = fundoDaLuz - 6;
    moldura = moldura.subtract(camada(luz, ...dentro, -FORA, noFundo, 'grade'));
    nosDois(`moldura do ${nome}`, grupo, 'grade', moldura, naLataria);
    const naCaixa = [{ em: `moldura do ${nome}*`, para: deFrente }];
    const [ya, yb] = dentro[2];
    if (ponta === 'frente') {
      const r = (yb - ya) / 2 - 8;
      for (const [k, x] of [x0 + BORDA + 8 + r, x0 + BORDA + 24 + 3 * r].entries()) {
        const anel = (z, raio) => Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (i + 0.5)) / 4; return [x + (raio * Math.cos(a)) / Math.cos(Math.PI / 8), (ya + yb) / 2 + (raio * Math.sin(a)) / Math.cos(Math.PI / 8), z]; });
        nosDois(`farol ${k + 1}`, grupo, 'farol', loft([anel(luz.zFace - noFundo, r), anel(luz.zFace - 14, r - 10)], 'farol'), naCaixa);
      }
      nosDois('seta', grupo, 'seta', camada(luz, X - 90, dentro[1], dentro[2], 14, noFundo, 'seta'), naCaixa);
    } else {
      const meio = x0 + BORDA + 80;
      nosDois('luz de ré', grupo, 'mostrador', caixa([x0 + BORDA, meio - 4], dentro[2], [luz.zFace + 14, luz.zFace + noFundo], 'mostrador'), naCaixa);
      nosDois('lanterna', grupo, 'lanterna', camada(luz, meio + 4, dentro[1], [ya, yb - 40], 14, noFundo, 'lanterna'), naCaixa);
      nosDois('seta de trás', grupo, 'seta', camada(luz, meio + 4, dentro[1], [yb - 32, yb], 14, noFundo, 'seta'), naCaixa);
    }
    nosDois(`tampa do ${nome}`, grupo, 'tampaDaLuz', camada(luz, ...dentro, 4, 8, 'tampaDaLuz'), [{ em: `moldura do ${nome}*`, para: [-1, 0, 0] }]);
  }
  {
    const { x: [x0, x1], y: [y0, y1] } = E.luzes.frente.pecas.find((p) => p.centro);
    const z = E.luzes.frente.zFace;
    const cx = [x0 + BORDA, x1 - BORDA];
    const cy = [y0 + BORDA, y1 - BORDA];
    tirar(caixa([x0, x1], [y0, y1], [z - 30, z + FORA], 'lataria'));
    const caixaDaGrade = caixa([x0, x1], [y0, y1], [z - 30, z], 'grade').subtract(caixa(cx, cy, [z - 24, z + FORA], (nomes) => (nomes[0].endsWith('lado0x0') ? 'bolsao' : 'grade')));
    por('moldura da grade', 'faróis e grade', 'grade', caixaDaGrade, [{ em: 'carroceria', para: [0, 0, -1] }]);
    const barra = 13;
    const vao = (cy[1] - cy[0] - 3 * barra) / 4;
    for (let k = 0; k < 3; k += 1) { const y = cy[0] + vao + k * (barra + vao); por(`barra ${k + 1} da grade`, 'faróis e grade', 'aro', caixa(cx, [y, y + barra], [z - 24, z - 5], 'aro'), [{ em: 'moldura da grade', para: [0, 0, -1] }]); }

    /* a entrada de ar, da largura da grade, na chapa inclinada debaixo do para-choque */
    const [pe, alto] = [E.linhaFrente[0], E.linhaFrente[1]];
    const naChapa = (y) => entre([pe[0], alto[0]], [pe[1], alto[1]], y);
    const ys = [pe[1] + 26, alto[1] - 26];
    const zf = naChapa(ys[0]) - 34;
    tirar(caixa([x0, x1], ys, [zf, alto[0] + FORA], 'lataria'));
    por('fundo da entrada de ar', 'entrada de ar', 'bolsao', caixa([x0, x1], ys, [zf, zf + 6], 'bolsao'), [{ em: 'carroceria', para: [0, 0, -1] }]);
    const h = 12;
    const vaoDoAr = (ys[1] - ys[0] - 2 * h) / 3;
    for (let k = 0; k < 2; k += 1) { const y = ys[0] + vaoDoAr + k * (h + vaoDoAr); por(`barra ${k + 1} da entrada de ar`, 'entrada de ar', 'grade', noLado([[zf + 6, y], [naChapa(y) - 6, y], [naChapa(y + h) - 6, y + h], [zf + 6, y + h]], [x0, x1], 'grade'), [{ em: 'fundo da entrada de ar', para: [0, 0, -1] }]); }
  }

  /* ------------------------------------------------ linhas do capô e do porta-malas, no sulco das portas */
  /* o sulco ao longo de um caminho [z, y] do lado, com o x de cada ponto: `corre` diz se o caminho sobe a face pela esquerda */
  const sulcoNoLado = (pontos) => {
    const lado = pontos.map(([, z, y]) => [z, y]);
    const [fora, dentro] = [deslocar(lado, -FORA), deslocar(lado, FUNDO)];
    return loft(pontos.map(([x], k) => [[x - SULCO / 2, dentro[k][1], dentro[k][0]], [x + SULCO / 2, dentro[k][1], dentro[k][0]], [x + SULCO / 2, fora[k][1], fora[k][0]], [x - SULCO / 2, fora[k][1], fora[k][0]]]), 'lataria');
  };
  /* a borda do alto da lataria em cada altura, com a margem das janelas para dentro */
  const [[xOmbro, yOmbro], [xPe, yPe]] = E.corpo.slice(-2);
  const naBorda = (y) => (y > yPe ? entre([E.estufa[0][0], E.estufa[1][0]], [E.estufa[0][1], E.estufa[1][1]], y) : entre([xOmbro, xPe], [yOmbro, yPe], y)) - MARGEM - 5;
  {
    const [quebra, nariz] = [E.linhaFrente.at(-1), E.linhaFrente.at(-2)];
    const comeco = E.basePB;
    const luz = E.luzes.frente.pecas[0].y[1];
    /* a volta do capô desce a face da frente até o meio da tira entre as luzes e a borda dele */
    const yVolta = (luz + nariz[1]) / 2;
    const xVolta = naBorda(nariz[1]);
    const noPe = [entre([comeco[0], quebra[0]], [comeco[1], quebra[1]], yPe), yPe];
    /* de trás para a frente, a direita do caminho é para dentro */
    tirarDosDois(sulcoNoLado([comeco, noPe, quebra, nariz, [nariz[0], yVolta - 5]].map(([z, y], k) => [k === 4 ? xVolta : naBorda(y), z, y])));
    /* de 10 mm, como a linha comprida da tampa do conversível, para o fundo dela não sair em face fina */
    tirar(caixa([-xVolta - SULCO / 2, xVolta + SULCO / 2], [yVolta - 5, yVolta + 5], [nariz[0] - FUNDO, nariz[0] + FORA], 'lataria'));
  }
  const xTampa = E.luzes.traseira.pecas[0].x[0] - MARGEM;
  {
    const [cauda, dobra, baixo] = E.linhaTraseira;
    const xBorda = naBorda(yPe);
    /* em x crescente a subida é da cauda para a frente, para a direita seguir para dentro */
    const caminho = [dobra, cauda, E.baseTampa].map(([z, y]) => [xBorda, z, y]);
    tirarDosDois(sulcoNoLado(caminho));
    /* o trecho de través, na dobra da face de trás, e o que desce por dentro da lanterna até o para-choque */
    const [t1, t2] = [[cauda, dobra], [dobra, baixo]].map(([p, r]) => { const L = Math.hypot(r[0] - p[0], r[1] - p[1]); return [(r[0] - p[0]) / L, (r[1] - p[1]) / L]; });
    const T = [t1[0] + t2[0], t1[1] + t2[1]].map((v, _, a) => v / Math.hypot(...a));
    const N = [T[1], -T[0]];
    const noQuadro = (s1, s2) => [dobra[0] + T[0] * s1 + N[0] * s2, dobra[1] + T[1] * s1 + N[1] * s2];
    const w = SULCO / 2;
    tirarDosDois(
      noLado([noQuadro(-w, -FUNDO), noQuadro(w, -FUNDO), noQuadro(w, FORA), noQuadro(-w, FORA)], [xTampa - w, xBorda + w], 'lataria'),
      caixa([xTampa - w, xTampa + w], [baixo[1], dobra[1]], [dobra[0] - FORA, dobra[0] + FUNDO], 'lataria'),
    );
  }

  /* ------------------------------------------------ maçanetas: a cava na porta e a barra rente à lataria */
  {
    const yAlto = E.luzes.traseira.pecas[0].y[1];
    const [alto, fundo] = [38, 16];
    for (const [nome, zFim] of [['dianteira', E.portas.dianteira.at(-1)[0]], ['traseira', E.portas.traseira[2][0]]]) {
      const zs = [zFim + MARGEM, zFim + MARGEM + 150];
      tirarDosDois(caixa([X - fundo, X + FORA], [yAlto - alto, yAlto], zs, 'lataria'));
      nosDois(`maçaneta ${nome} `, 'maçanetas', 'paraChoque', caixa([X - 9, X], [yAlto - alto + 9, yAlto - 9], zs, 'paraChoque'), [{ em: 'carroceria', para: [0, 0, 1] }, { em: 'carroceria', para: [0, 0, -1] }]);
    }
  }

  /* ------------------------------------------------ retrovisores: o pé no chanfro do ombro, sob o canto da frente da janela */
  {
    const zJanela = E.janelas.dianteira[1][0];
    const noOmbro = (y) => entre([xOmbro, xPe], [yOmbro, yPe], y);
    const [ya, yb] = [yOmbro + 45, yPe - 15];
    const [z0, z1] = [zJanela - 95, zJanela - 30];
    const chao = yPe + 20;
    const pe = loft([
      [[noOmbro(ya), ya, z0], [noOmbro(ya), ya, z1], [noOmbro(yb), yb, z1], [noOmbro(yb), yb, z0]],
      [[X + 50, chao, z0 + 5], [X + 50, chao, z1 - 5], [X + 8, chao, z1 - 5], [X + 8, chao, z0 + 5]],
    ], 'paraChoque');
    nosDois('pé do retrovisor', 'retrovisores', 'paraChoque', pe, [{ em: 'carroceria', para: [-(yPe - yOmbro), -(xOmbro - xPe), 0].map((v) => v / Math.hypot(yPe - yOmbro, xOmbro - xPe)) }]);
    const secao = (z, dx0, dx1, y0, y1, c) => [[dx0, y0], [dx1 - c, y0], [dx1, y0 + c], [dx1, y1 - c], [dx1 - c, y1], [dx0 + c, y1], [dx0, y1 - c]].map(([dx, y]) => [X + dx, y, z]);
    const [zA, zM, zF] = [zJanela - 110, zJanela - 60, zJanela - 10];
    const [ca, cb] = [chao, chao + 125];
    let casca = loft([secao(zA, -5, 175, ca, cb, 22), secao(zM, -5, 175, ca, cb, 22), secao(zF, 12, 135, ca, cb - 40, 16)], 'lataria');
    const espelho = [[10, ca + 14], [146, ca + 14], [160, ca + 28], [160, cb - 28], [146, cb - 14], [24, cb - 14], [10, cb - 28]].map(([dx, y]) => [X + dx, y]);
    const noZ = (z) => espelho.map(([x, y]) => [x, y, z]);
    casca = casca.subtract(loft([noZ(zA - 10), noZ(zA + 12)], 'grade'));
    nosDois('retrovisor', 'retrovisores', 'lataria', casca, [{ em: 'pé do retrovisor*', para: [0, -1, 0] }]);
    nosDois('espelho', 'retrovisores', 'espelho', loft([noZ(zA + 6), noZ(zA + 12)], 'espelho'), [{ em: 'retrovisor*', para: [0, 0, 1] }]);
  }

  /* ------------------------------------------------ limpadores: a palheta paralela ao pé do para-brisa, com o braço apoiado na moldura */
  {
    const [pe, alto] = [E.basePB, E.topoD];
    const L = Math.hypot(alto[0] - pe[0], alto[1] - pe[1]);
    const u = [(alto[0] - pe[0]) / L, (alto[1] - pe[1]) / L];
    const n = [u[1], -u[0]];
    const p3 = (x, sobe, sai) => [x, pe[1] + u[1] * sobe + n[1] * sai, pe[0] + u[0] * sobe + n[0] * sai];
    const bloco = ([xa, sa], [xb, sb], w, h0, h1) => loft([[xa, sa], [xb, sb]].map(([x, q]) => [p3(x, q - w, h0), p3(x, q + w, h0), p3(x, q + w, h1), p3(x, q - w, h1)]), 'grade');
    const noVidro = E.p.molduraDaJanela;
    const palheta = bloco([70, noVidro + 20], [630, noVidro + 20], 6, 0, 8);
    const braco = loft([[noVidro - 26, 14], [noVidro + 20, 6]].map(([q, w]) => [p3(350 - w, q, 0), p3(350 + w, q, 0), p3(350 + w, q, 10), p3(350 - w, q, 10)]), 'grade');
    const paraDentro = [0, -n[1], -n[0]];
    nosDois('limpador', 'limpadores', 'grade', palheta.add(braco), [{ em: 'paraBrisa', para: paraDentro }, { em: 'carroceria', para: paraDentro }]);
  }

  /* ------------------------------------------------ placas lisas, cada uma na cava dela */
  {
    const folga = 8;
    const pc = E.paraChoques.dianteiro;
    const yc = (pc.yDe + pc.yAte) / 2;
    const [mx, my] = [200, 50];
    const cava = (m, z0, z1, y, h) => m.subtract(caixa([-mx - folga, mx + folga], [y - h - folga, y + h + folga], [z0, z1], 'paraChoque'));
    paraChoques.paraChoqueDianteiro = cava(paraChoques.paraChoqueDianteiro, pc.zAte - 10, pc.zAte + FORA, yc, my - 4);
    por('placa da frente', 'placas', 'placa', caixa([-mx, mx], [yc - my + 4, yc + my - 4], [pc.zAte - 10, pc.zAte - 4], 'placa'), [{ em: 'paraChoqueDianteiro', para: [0, 0, -1] }]);
    const luz = E.luzes.traseira;
    const yt = (luz.pecas[0].y[0] + luz.pecas[0].y[1]) / 2;
    const ht = (luz.pecas[0].y[1] - luz.pecas[0].y[0]) / 2 - folga;
    tirar(caixa([-mx - folga, mx + folga], [yt - ht - folga, yt + ht + folga], [luz.zFace - FORA, luz.zFace + 12], 'lataria'));
    por('placa de trás', 'placas', 'placa', caixa([-mx, mx], [yt - ht, yt + ht], [luz.zFace + 6, luz.zFace + 12], 'placa'), [{ em: 'carroceria', para: [0, 0, 1] }]);
  }
  for (const [nome, m] of Object.entries(paraChoques)) por(nome, 'para-choques', 'paraChoque', m);

  /* ------------------------------------------------ escapamento: dois tubos encostados no fundo de trás, até a altura da soleira */
  {
    const yFundo = E.linhaTraseira.at(-1)[1];
    const r = (yFundo - A.ySoleira) / 2;
    const anel = (z, a) => Array.from({ length: 8 }, (_, i) => { const g = (Math.PI * (i + 0.5)) / 4; const R = a / Math.cos(Math.PI / 8); return [xTampa + R * Math.cos(g), yFundo - r + R * Math.sin(g), z]; });
    const [z0, z1] = [E.linhaTraseira.at(-1)[0] + 110, E.linhaTraseira.at(-1)[0] - 40];
    nosDois('escapamento', 'escapamento', 'aro', loft([anel(z0, r), anel(z1, r)], 'aro').subtract(loft([anel(z1 + 40, r - 7), anel(z1 - 10, r - 7)], 'bolsao')), [{ em: 'carroceria', para: [0, 1, 0] }]);
  }

  /* ------------------------------------------------ rodas com cinco raios */
  for (const [nome, { centro }] of Object.entries(s.rodas)) por(`roda ${nome}`, 'rodas', 'pneu', rodaComRaios(centro, A.R, A.meiaLargura - E.p.recuoDaRoda - Math.abs(centro[0]), LADOS_DA_RODA));

  if (detalhado) interior({ E, por, tirar });
  corpos.unshift({ nome: 'carroceria', grupo: 'lataria', material: 'lataria', m: lataria, apoios: [] });
  return { esqueleto: E, corpos };
}

/* as quinas arredondadas do nível 3: as da cabine; as do corpo não couberam (`ensaiar-quinas.mjs` e `TENTATIVAS.md`) */
const QUINAS_DA_CABINE = [
  ...['teto', 'paraBrisa', 'vidroTraseiro'].flatMap((t) => ['Esq', 'Dir'].map((l) => [`lado.${t}`, `frente.vidroLateral${l}`])),
  ['lado.paraBrisa', 'lado.teto'], ['lado.teto', 'lado.vidroTraseiro'],
].map((par, k) => ({ nome: `q${k}`, entre: par, raio: 30, faces: 2 }));

/* a roda da família com o miolo aberto: o pneu e a borda do aro dela, a parede do aro até o fundo escuro, o cubo e cinco raios */
function rodaComRaios([xc, yc, zc], R, meia, n) {
  const sx = Math.sign(xc);
  const [dentro, quina, chanfro, flanco] = PERFIL_DA_RODA;
  const p = [[dentro.x, dentro.r, 'pneu'], [quina.x, quina.r, 'pneu'], [chanfro.x, chanfro.r, 'pneu'], [flanco.x, flanco.r, 'aro'], [0.84, 0.57, 'aro'], [0.25, 0.54, 'bolsao']];
  const ponto = ([z, y], x) => [xc + sx * x * meia, y, z];
  const secao = (x, r) => poligonoDaRoda([zc, yc], r * R, n).map((q) => ponto(q, x));
  /* do lado de dentro ao fundo do aro, um anel por par de seções, num sólido só */
  const secoes = p.map(([x, r]) => secao(x, r));
  const faces = [];
  const triangulos = [];
  const faceDoTriangulo = [];
  const face = (nome, tris) => { for (const [a, b, c] of tris) { triangulos.push(sx > 0 ? [a, b, c] : [a, c, b]); faceDoTriangulo.push(faces.length); } faces.push({ nomes: [nome] }); };
  const leque = (base) => Array.from({ length: n - 2 }, (_, i) => [base, base + i + 1, base + i + 2]);
  face('pneu', leque(0));
  for (let k = 0; k + 1 < p.length; k += 1) for (let i = 0; i < n; i += 1) { const [a, b, j] = [k * n, (k + 1) * n, (i + 1) % n]; face(k < 3 ? 'pneu' : k === 3 ? 'aro' : 'bolsao', [[a + i, b + i, b + j], [a + i, b + j, a + j]]); }
  face('bolsao', leque((p.length - 1) * n).map(([a, b, c]) => [a, c, b]));
  const roda = corpo({ vertices: secoes.flat(), triangulos, faceDoTriangulo, faces }, (nomes) => nomes[0]);
  const noGiro = (g, r, l, x) => { const [c, s] = [Math.cos(g), Math.sin(g)]; return ponto([zc + r * R * c - l * R * s, yc + r * R * s + l * R * c], x); };
  const raios = Array.from({ length: 5 }, (_, k) => {
    const g = Math.PI / 2 + (2 * Math.PI * k) / 5;
    const s = (r, w, x0, x1) => [noGiro(g, r, -w, x0), noGiro(g, r, w, x0), noGiro(g, r, w * 0.75, x1), noGiro(g, r, -w * 0.75, x1)];
    return loft([s(0.08, 0.085, 0.2, 0.78), s(0.56, 0.11, 0.2, 0.78)], 'aro');
  });
  const decagono = (r, x) => Array.from({ length: 10 }, (_, i) => noGiro(Math.PI / 2 + (Math.PI * (i + 0.5)) / 5, r, 0, x));
  return unir([roda, ...raios, loft([decagono(0.17, 0.2), decagono(0.15, 0.86)], 'aro')]);
}

/* o vão da cabine e o interior do conversível, com o banco de trás mais baixo, para caber sob o vidro traseiro */
function interior({ E, por, tirar }) {
  const { A } = E;
  const zPB = A.zBasePB;
  const borda = E.corpo.at(-1)[1];
  const k = 0.25;
  const piso = A.ySoleira + 40;
  const x = E.corpo.at(-1)[0] - 60;
  const noEixo = zPB - A.zT - (A.raioDoArco + 35) * Math.hypot(1, k);
  const paredeDeTras = (y) => noEixo + k * (y - A.R);
  const prateleira = borda - 170;
  const M = { escala: 1, zPB, x, borda, piso, assento: piso + 260, k, ombros: 1010, cabeca: 1170, prateleira, paredeDeTras, zFrente: zPB - 105, zPorta: -1e4, atras: true, alto: A.altura };
  const PAREDE = MARGEM;
  const [pb0, pb1] = deslocar([E.basePB, E.topoD], -PAREDE);
  const [vt0, vt1] = deslocar([E.topoT, E.baseTampa], -PAREDE);
  const teto = A.altura - PAREDE;
  const naReta = ([a, b], y) => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y];
  const yFrente = pb0[1] + ((M.zFrente - pb0[0]) * (pb1[1] - pb0[1])) / (pb1[0] - pb0[0]);
  const lado = [[M.zFrente, piso], [M.zFrente, yFrente], naReta([pb0, pb1], teto), naReta([vt0, vt1], teto), naReta([vt0, vt1], borda + 5), [naReta([vt0, vt1], borda + 5)[0], prateleira], [zPB - paredeDeTras(prateleira), prateleira], [zPB - paredeDeTras(piso), piso]];
  const inclina = (E.estufa[1][0] - E.estufa[0][0]) / (E.estufa[1][1] - E.estufa[0][1]);
  const xNoTeto = x + inclina * (teto + 1 - borda);
  const frente = [[-x, piso - 1], [x, piso - 1], [x, borda], [xNoTeto, teto + 1], [-xNoTeto, teto + 1], [-x, borda]];
  const extremos = lado.map(([z]) => z);
  tirar(corpo(solidoPelasVistas({
    lado: { trechos: { vao: [...lado, lado[0]] } }, frente: { trechos: { vaoFrente: [...frente, frente[0]] } },
    planta: { trechos: { vaoPlanta: [[-x - 1, Math.min(...extremos) - 1], [x + 1, Math.min(...extremos) - 1], [x + 1, Math.max(...extremos) + 1], [-x - 1, Math.max(...extremos) + 1], [-x - 1, Math.min(...extremos) - 1]] } },
  }), 'forro'));
  const cor = { bancos: 'couro', painel: 'plastico', comandos: 'comando', mostradores: 'mostrador', forro: 'forro' };
  /* o banco e o console no piso, o forro na lateral; os comandos e os mostradores entram 8 mm no painel, como no conversível */
  const apoio = { bancos: () => ['carroceria', [0, -1, 0]], painel: () => ['carroceria', [0, -1, 0]], comandos: (nome) => ['painel', nome === 'marcha' || nome === 'freioDeMao' ? [0, -1, 0] : [0, 0, 1]], mostradores: () => ['painel', [0, 0, 1]], forro: (nome) => ['carroceria', [nome === 'forroEsq' ? 1 : -1, 0, 0]] };
  for (const [parte, corposDaParte] of Object.entries(interiorDaCabine(M))) for (const [nome, solidos] of Object.entries(corposDaParte)) por(nome, 'interior', cor[parte], unir(solidos.map((q) => corpo(q, cor[parte]))), [{ em: apoio[parte](nome)[0], para: apoio[parte](nome)[1] }]);
}
