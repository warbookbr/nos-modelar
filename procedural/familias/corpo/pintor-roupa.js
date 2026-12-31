/* pintor-roupa.js — o que se pinta na roupa e por cima de tudo: barra, gola, costura, dobras em lugares fixos, sujeira e sangue. As dobras são traços largos
   ancorados nos pivôs do esqueleto, vistos de frente ou de costas, para caberem no corpo largo e no estreito. O sangue sai das feridas da própria malha e escorre para
   baixo no corpo parado. */
import { cobertura, corDeHex, manchaEm, misturarCor, multiplicarCor, ruido3, sorteado } from '../../../modulos/textura/src/pintura.js';
import { DE_PELE } from './pintor-pele.js';
import { aLinha, beiras, campoDeSegmentos, cruz, escalar, menos, soma, tamanho, unitario, vezes } from './pintor-lugares.js';

export const DE_PANO = ['camisa', 'calca', 'sapato'];
const TERRA = [86, 66, 44], SANGUE = [116, 28, 22], SANGUE_SECO = [72, 18, 16];

/* ---- as dobras: cada uma é [vista, pontos [x, y], meia largura]; x é para o lado do traço, e os dois lados do corpo têm alturas diferentes ---- */
function dobrasDe({ pivo }) {
  const l = [];
  const traco = (vista, pontos, r = 6) => l.push({ vista, linha: pontos.map(([x, y]) => [x, y, 0]), r });
  for (const [s, k] of [['E', 1], ['D', -1]]) {
    const ombro = pivo(`braco.${s}`), cotovelo = pivo(`antebraco.${s}`), joelho = pivo(`canela.${s}`), pe = pivo(`pe.${s}`), cintura = pivo('lombar')[1], quadril = pivo(`coxa.${s}`)[1];
    const x = (v) => k * v;
    const ax = Math.abs(ombro[0]) * 0.74, ay = ombro[1] - 112, jx = Math.abs(joelho[0]), jy = joelho[1], tx = Math.abs(pe[0]), ty = pe[1];
    /* o cotovelo: a prega atravessa o braço */
    const eixo = unitario(menos(cotovelo, ombro)), atravessa = unitario([-eixo[1], eixo[0], 0]);
    const em = (quanto, ao) => [cotovelo[0] + eixo[0] * ao + atravessa[0] * quanto, cotovelo[1] + eixo[1] * ao + atravessa[1] * quanto];
    /* cada lugar (axila, cintura, virilha, joelho, barra da perna, cotovelo) tem um traço por lado, de desenho diferente num e no outro */
    if (s === 'E') {
      traco('frente', [[x(ax + 6), ay + 34], [x(ax - 38), ay], [x(ax - 80), ay - 44]], 7.5);
      traco('frente', [[x(40), cintura + 36], [x(126), cintura + 60]], 6.5);
      traco('costas', [[x(18), cintura + 62], [x(84), cintura + 44]], 5.5);
      traco('frente', [[x(12), quadril - 68], [x(56), quadril - 42], [x(108), quadril - 2]], 7);
      traco('costas', [[x(16), quadril - 76], [x(70), quadril - 92]], 6);
      traco('costas', [[x(jx - 42), jy + 8], [x(jx + 34), jy + 24]], 6);
      traco('costas', [[x(tx - 36), ty + 72], [x(tx + 30), ty + 94]], 5.5);
      traco('frente', [em(-19, -5), em(19, 4)], 3.5);
    } else {
      traco('costas', [[x(ax + 8), ay + 26], [x(ax - 26), ay - 30], [x(ax - 40), ay - 78]], 7);
      traco('frente', [[x(ax + 4), ay + 6], [x(ax - 40), ay + 16]], 5.5);
      traco('costas', [[x(52), cintura + 30], [x(130), cintura + 48]], 6.5);
      traco('frente', [[x(22), quadril - 104], [x(92), quadril - 66]], 6);
      traco('costas', [[x(jx - 30), jy - 14], [x(jx + 40), jy - 34]], 5.5);
      traco('frente', [[x(jx - 34), jy - 48], [x(jx + 28), jy - 28]], 5);
      traco('frente', [[x(tx - 40), ty + 102], [x(tx + 34), ty + 76]], 6);
      traco('costas', [em(-17, 4), em(15, 14)], 3.5);
    }
  }
  return l;
}

/* as feridas da malha: as faces de dentro, juntadas pelos vértices que dividem */
function feridasDe({ vertices, faces, zonas, ilhas }) {
  const dentro = faces.map((_, i) => ilhas[i].startsWith('osso-da-ferida') || (ilhas[i].startsWith('ferida-') && ['ferida', 'boca', 'osso', 'orelha'].includes(zonas[i])));
  const pai = vertices.map((_, v) => v); const raiz = (v) => { while (pai[v] !== v) { pai[v] = pai[pai[v]]; v = pai[v]; } return v; };
  faces.forEach((f, i) => { if (dentro[i]) for (const v of f) pai[raiz(v)] = raiz(f[0]); });
  const grupos = new Map(); faces.forEach((f, i) => { if (!dentro[i]) return; const g = raiz(f[0]); if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(i); });
  return { dentro, grupos: [...grupos.values()] };
}

/** Prepara a roupa e o que vai por cima: `{ pano, ferida, osso, sujar, sangrar }`. */
export function pintorDaRoupa({ malha, lugares, cores, morte, detalhes, semente, mao: naMao }) {
  const { pivo, ponto, anel } = lugares;
  const { vertices, faces, zonas } = malha;
  /* a barra e a gola: a distância à beira entre a zona da amostra e outra */
  const porZona = Object.fromEntries(DE_PANO.map((z) => [z, []]));
  const todas = beiras(malha, (i) => (DE_PANO.includes(zonas[i]) ? zonas[i] : DE_PELE.includes(zonas[i]) ? 'pele' : 'outra'));
  for (const [par, segs] of Object.entries(todas)) for (const z of par.split('|')) if (porZona[z] && !par.includes('outra')) porZona[z].push(...segs);
  const beira = Object.fromEntries(DE_PANO.map((z) => [z, campoDeSegmentos(porZona[z], 24)]));
  const gola = campoDeSegmentos((todas['camisa|pele'] ?? []).filter(([a, b]) => a[1] > pivo('torax')[1] + 60 && b[1] > pivo('torax')[1] + 60 && Math.abs(a[0]) < 140), 28);
  /* as costuras: os lados do tronco e os dois de cada perna */
  const costuraDe = (tubo, k) => { const l = anel(tubo, k).map((a) => a.p); return l.slice(1).map((p, i) => [l[i], p]); };
  const costuras = campoDeSegmentos([...costuraDe('tronco', 4), ...costuraDe('tronco', 12), ...costuraDe('perna', 3), ...costuraDe('perna', 9), ...costuraDe('perna*', 3), ...costuraDe('perna*', 9)], 8);
  const dobras = dobrasDe(lugares);

  const tons = Object.fromEntries(DE_PANO.map((z) => { const base = corDeHex(cores[z]); return [z, { base, luz: multiplicarCor(base, [1.15, 1.14, 1.12]), sombra: multiplicarCor(base, [0.74, 0.73, 0.76]) }]; }));
  const sapatoBaixo = pivo('pe.E')[1] * 0.45;

  function pano(a) {
    const { p, n, w } = a; const t = tons[a.zona]; let cor = t.base; const pinta = (tom, q) => { if (q > 0) cor = misturarCor(cor, tom, Math.min(1, q)); };
    /* luz no que olha para cima e sombra nos lados: nada de mancha solta no pano */
    pinta(t.luz, 0.5 * cobertura((0.3 - n[1]) * 140, w * 2)); pinta(t.sombra, 0.5 * cobertura((0.84 - Math.abs(n[0])) * 140, w * 2));
    pinta(t.sombra, cobertura((n[1] + 0.55) * 30, w));
    if (a.zona === 'sapato') {
      pinta(t.sombra, cobertura(p[1] - sapatoBaixo, w));
      pinta(t.sombra, cobertura(beira.sapato(p) - 9, w));
      return cor;
    }
    if (Math.abs(n[2]) > 0.3) {
      const vista = n[2] > 0 ? 'frente' : 'costas', q = [p[0], p[1], 0];
      for (const d of dobras) {
        if (d.vista !== vista || Math.abs(q[1] - d.linha[0][1]) > 90 || Math.abs(q[0] - d.linha[0][0]) > 160) continue;
        const l = aLinha(q, d.linha), r = d.r * (1 - 0.75 * Math.abs(l.u - 0.5) * 2 * 0.8);
        if (l.d > r * 3.4) continue;
        pinta(t.luz, cobertura(aLinha([q[0], q[1] + r * 1.7, 0], d.linha).d - r * 0.8, w));
        pinta(t.sombra, 0.75 * cobertura(l.d - r, w));
      }
    }
    const fio = multiplicarCor(t.sombra, [0.93, 0.93, 0.93]);
    pinta(t.sombra, cobertura(costuras(p) - 2.6, w));
    const g = a.zona === 'camisa' ? gola(p) : Infinity;
    /* a gola é uma tira um tom abaixo; nas outras beiras, a barra */
    if (g < 26) pinta(t.sombra, 0.7 * cobertura(g - 13, w)); else { const d = beira[a.zona](p); pinta(t.sombra, cobertura(d - 10, w)); }
    return cor;
  }

  /* ---- as feridas e o sangue ---- */
  const { dentro, grupos } = feridasDe(malha);
  const bordas = beiras(malha, (i) => (dentro[i] ? 'a' : 'b'))['a|b'] ?? [];
  const forca = detalhes.sangue;
  const alcanceDoHalo = (8 + 26) * (0.4 + forca);
  const halo = campoDeSegmentos(bordas, forca > 0 ? alcanceDoHalo : 8);
  const corDaFerida = corDeHex(cores.ferida ?? '#8E3A32'), corDoOsso = corDeHex(cores.osso ?? '#CFC6A2');

  const escorridos = [], respingos = [];
  /* `inclina` é quanto o fio anda para o lado a cada milímetro que desce, `curva`, quanto essa direção muda até a ponta, e `gota`, se ele acaba numa */
  const escorre = (s, fora, comprimento, raio, k, inclina = 0, gota = true, curva = 0) => { const t = cruz([0, 1, 0], fora); if (tamanho(t) < 0.2) return; escorridos.push({ s, fora, t: unitario(t), comprimento, raio, k, inclina, gota, curva }); };
  /* o escorrido do rosto para antes da sobrancelha, para não descer na pálpebra e no olho */
  const sobreOOlho = ponto('o-c2.E')[1] + 14;
  if (forca > 0) {
    grupos.forEach((g, i) => {
      const vs = [...new Set(g.flatMap((f) => faces[f]))]; const meio = vezes(vs.map((v) => vertices[v]).reduce(soma), 1 / vs.length);
      const normal = unitario(g.map((f) => { const [a, b, c] = faces[f].map((v) => vertices[v]); return cruz(menos(b, a), menos(c, a)); }).reduce(soma));
      /* a normal do fundo pode apontar para qualquer lado: o que vale para o escorrido é o lado do corpo em que a ferida está */
      const fora = unitario([normal[0] + (meio[0] > 40 ? 0.4 : meio[0] < -40 ? -0.4 : 0), 0, normal[2]]);
      const baixo = vs.map((v) => vertices[v]).sort((a, b) => a[1] - b[1]);
      /* no rosto o escorrido é curto e um só, para não passar por cima do olho e da boca */
      const noRosto = meio[1] > ponto('m-queixo')[1];
      const t = cruz([0, 1, 0], fora); if (tamanho(t) < 0.2) return; const lado = unitario(t);
      const escolhidos = [baixo[0]];
      for (const p of baixo) { if (escolhidos.length >= 3) break; if (p[1] < meio[1] && escolhidos.every((q) => Math.abs(escalar(menos(p, q), lado)) > 16)) escolhidos.push(p); }
      escolhidos.slice(0, noRosto ? 1 : 3).forEach((s, j) => {
        const comprimento = noRosto ? Math.min(14 + 18 * forca, s[1] > sobreOOlho ? s[1] - sobreOOlho : 30) : (55 + 130 * sorteado(semente, i, j, 1)) * (0.45 + forca) * (j ? 0.65 : 1);
        escorre(s, fora, comprimento, (noRosto ? 3.4 : 4.5 + 2.5 * sorteado(semente, i, j, 2)) * (0.6 + 0.6 * forca), i * 8 + j, (sorteado(semente, i, j, 3) - 0.5) * 0.2, !noRosto && j !== 1);
      });
    });
    if (morte > 0.3 && grupos.length) {
      const boca = ponto('m-lb-b'), canto = ponto('la-canto.D'), queixo = ponto('m-queixo');
      /* do canto da boca, um fio curto que abre para fora; do lábio de baixo, uma mancha larga que afina */
      escorre([canto[0], canto[1] - 2, canto[2]], [0, 0, 1], 34 * (0.45 + forca), 5 * (0.6 + 0.6 * forca), 101, -0.6, false, 0.45);
      escorre([boca[0] + 10, boca[1] - 3, boca[2]], [0, 0, 1], 26 * (0.45 + forca), 9 * (0.6 + 0.6 * forca), 102, 0.16, false);
      respingos.push({ c: [queixo[0] - 6, queixo[1] + 14, queixo[2]], r: 17 * (0.35 + forca), fora: [0, 0, 1], a: boca });
    }
    /* a mancha do peito nasce na beira de cima da ferida do tronco, para não flutuar */
    const torax = pivo('torax')[1];
    const noPeito = grupos.map((g) => [...new Set(g.flatMap((f) => faces[f]))].map((v) => vertices[v])).find((l) => l[0][2] > 0 && l[0][1] > torax - 120 && l[0][1] < torax + 160);
    if (morte > 0.3 && noPeito) {
      const c = noPeito.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m));
      respingos.push({ c, r: 52 * (0.35 + forca), fora: [0, 0, 1] });
      escorre([c[0] - 8, c[1] - 12, c[2]], [0, 0, 1], 92 * (0.45 + forca), 6 * (0.6 + 0.6 * forca), 103, -0.12);
    }
    const mao = pivo('mao.D'), mao2 = pivo('mao.E'), joelho = pivo('canela.D');
    /* na mão de dedos a mancha fica no meio da palma, longe do vão entre eles; o sangue dos dedos é de `pintor-mao.js` */
    const naPalma = (s, a, d, f) => { const { punho, eixo, costas } = naMao.maos[s]; return [0, 1, 2].map((e) => punho[e] + a * eixo[e] + d * costas[e] + (e === 2 ? f : 0)); };
    if (naMao.temDedos) respingos.push({ c: naPalma('D', 44, -14, 6), r: 24 * (0.3 + forca) }, { c: naPalma('E', 50, -14, -8), r: 21 * (0.3 + forca) });
    else respingos.push({ c: [mao[0] - 30, mao[1] - 45, 20], r: 46 * (0.3 + forca) }, { c: [mao2[0] + 45, mao2[1] - 70, 0], r: 40 * (0.3 + forca) });
    respingos.push({ c: [joelho[0] - 20, joelho[1] + 70, 70], r: 34 * (0.3 + forca), fora: [0, 0, 1] });
    if (!grupos.length) respingos.length = Math.min(respingos.length, 2);
  }

  function sangue(a, cor) {
    if (!(forca > 0)) return cor; const { p, n, w } = a; let fresco = 0, seco = 0;
    const d = halo(p);
    if (d < alcanceDoHalo) {
      const larg = (5 + 30 * manchaEm(p, 26, semente + 21)) * (0.3 + forca) * (p[1] > ponto('m-queixo')[1] ? 0.4 : 1);
      fresco = Math.max(fresco, cobertura(d - larg, w)); seco = Math.max(seco, cobertura(d - larg * 0.4, w));
    }
    for (const e of escorridos) {
      const cai = e.s[1] - p[1]; if (cai < -e.raio * 2 || cai > e.comprimento + e.raio * 2 || Math.abs(p[0] - e.s[0]) > 90 || Math.abs(p[2] - e.s[2]) > 90) continue;
      const q = menos(p, e.s); if (Math.abs(escalar(q, e.fora)) > 62 || escalar(n, e.fora) < 0.12) continue;
      const u = escalar(q, e.t) - e.inclina * cai - e.curva * cai * cai / Math.max(1, e.comprimento) + (ruido3(cai / 26, e.k, 0.5, semente + 22) - 0.5) * 13;
      const t = Math.min(1, Math.max(0, cai / e.comprimento));
      /* a largura engrossa e afina no caminho */
      const grosso = e.raio * (1 - 0.6 * t) * (0.6 + 0.8 * ruido3(cai / 13, e.k, 2.5, semente + 24));
      const fio = cobertura(Math.abs(u) - grosso, w) * cobertura(cai - e.comprimento, w) * cobertura(-cai - e.raio, w);
      const gota = e.gota ? cobertura(Math.sqrt(u * u + (cai - e.comprimento) * (cai - e.comprimento)) - e.raio * 0.8, w) : 0;
      fresco = Math.max(fresco, fio, gota); seco = Math.max(seco, fio * (1 - t) * cobertura(Math.abs(u) - e.raio * 0.45, w));
    }
    for (const r of respingos) {
      const dist = tamanho(menos(p, r.c)); if (dist > r.r * 1.7 || (r.fora && escalar(n, r.fora) < 0.12)) continue;
      const raio = r.r * (0.35 + 1.25 * manchaEm(p, r.r * 0.6, semente + 23));
      fresco = Math.max(fresco, cobertura(dist - raio, w)); seco = Math.max(seco, cobertura(dist - raio * 0.55, w));
    }
    const dedo = grupos.length ? naMao.sangue(a, forca) : null; if (dedo) { fresco = Math.max(fresco, dedo.fresco); seco = Math.max(seco, dedo.seco); }
    if (fresco > 0) cor = misturarCor(cor, SANGUE, 0.9 * fresco);
    if (seco > 0) cor = misturarCor(cor, SANGUE_SECO, 0.85 * seco);
    return cor;
  }

  function sujar(a, cor) {
    const forte = detalhes.sujeira; if (!(forte > 0)) return cor; const { p, w, zona } = a;
    const pe = pivo('pe.E')[1], joelho = pivo('canela.E')[1];
    const baixo = Math.min(1, Math.max(0, (joelho + 160 - p[1]) / (joelho + 160 - pe)));
    const noJoelho = p[2] > 0 ? Math.max(0, 1 - Math.abs(p[1] - joelho) / 90) : 0;
    const m = manchaEm(p, 100, semente + 31) + 0.22 * baixo + 0.14 * noJoelho;
    const limiar = 0.98 - 0.36 * forte + (DE_PANO.includes(zona) ? 0 : 0.05);
    const terra = misturarCor(cor, TERRA, DE_PANO.includes(zona) ? 0.5 : 0.34);
    let r = misturarCor(cor, terra, cobertura((limiar - m) * 190, w * 1.5));
    const m2 = manchaEm(p, 44, semente + 32) + 0.16 * baixo;
    r = misturarCor(r, misturarCor(cor, TERRA, DE_PANO.includes(zona) ? 0.74 : 0.5), cobertura((limiar + 0.05 - m2) * 80, w * 1.5));
    return r;
  }

  /* por dentro da ferida: a carne em dois tons e o miolo escuro, e o osso com a ponta na sombra */
  function ferida(a) {
    const { p, w, zona } = a; const base = zona === 'boca' ? multiplicarCor(corDaFerida, [0.45, 0.34, 0.34]) : corDaFerida; let cor = base;
    cor = misturarCor(cor, multiplicarCor(base, [0.7, 0.6, 0.62]), cobertura((manchaEm(p, 16, semente + 41) - 0.44) * 60, w));
    cor = misturarCor(cor, multiplicarCor(base, [1.22, 1.1, 1.05]), cobertura((0.62 - manchaEm(p, 11, semente + 42)) * 45, w));
    return misturarCor(cor, SANGUE_SECO, cobertura(2.5 - halo(p), w) * (zona === 'ferida' ? 0 : 0.6));
  }
  function osso(a) {
    const { p, n, w } = a; let cor = corDoOsso;
    cor = misturarCor(cor, multiplicarCor(corDoOsso, [0.8, 0.74, 0.62]), cobertura((n[1] + 0.1) * 30, w));
    cor = misturarCor(cor, multiplicarCor(corDoOsso, [0.66, 0.5, 0.4]), cobertura(halo(p) - 5, w * 1.5));
    return misturarCor(cor, SANGUE, 0.7 * cobertura((manchaEm(p, 13, semente + 43) - 0.34) * 60, w));
  }
  return { pano, ferida, osso, sujar, sangue, dentro };
}
