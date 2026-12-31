/* conferencia-dos-para-choques.js — os dois para-choques do carro realista em peças, medidos nos corpos fechados de `carroRealistaDe`:

   - peça: cada um é uma malha fechada de um pedaço só, sem furo que a vare;
   - divisa: a largura da fresta em toda a volta, da peça à carroceria, inclusive em cima do ombro do arco e na borda dele;
   - degrau e quebra: dos dois lados da fresta a chapa fica no lugar e com a direção que o campo do carro dá, e um lado não difere do outro; no ombro o limite é menor;
   - dentro da fresta: o raio que entra nela, de frente e inclinado, bate em superfície escura, e nenhum passa nem dá na cor da lataria;
   - chapa e fundo: com a peça no lugar o raio que vem de fora encontra a chapa onde o campo a põe, e sem ela encontra as partes escuras do fundo;
   - saída: a peça, com o que está montado nela, vai para fora do carro sem atravessar nada.

   Medidas em mm e graus. */
import { LIMITES } from './conferencia-do-realista.js';
import { noCaminho, normal } from './realista-campo.js';
import { ateOTriangulo } from './realista-enxugar.js';
import { LARGURA_DA_FRESTA } from './realista-portas.js';
import { naOficina, solido, unir } from './realista-solidos.js';

/* cada lado da divisa pode ficar 1,5 mm fora do campo, e o degrau é a diferença entre os dois: o carro de antes de a peça se separar já dava 1,70 mm numa variação do sedã alto, longe do
   ombro, e 0,37 nele. A malha da picape também dava 10,6 graus no meio da frente */
/* o raio que mede a chapa chega de fora pela normal do campo e lê até um terço a mais que a distância dela, limitada em 1,5; um furo da peça lê 10 mm ou mais */
/** O quanto a fresta pode variar; o degrau e a quebra da chapa de um lado ao outro, na divisa e no ombro do arco; o quanto a cor da lataria desce na boca da fresta. */
export const LIMITES_DO_PARA_CHOQUE = Object.freeze({ fresta: LIMITES.fresta, degrau: 2, degrauNoOmbro: 1, quebra: 13, quebraNoOmbro: 8, boca: 3.2, chapa: 2, fundo: 12 });
/* de onde a peça é medida ao sair, em mm */
const NA_SAIDA = Object.freeze([1, 3, 8, 20, 45, 90, 160, 260, 400]);
/* a largura do ombro ao lado do arco, e o passo das medidas ao longo da divisa, fora dele e nele */
const [DO_OMBRO, PASSO, PASSO_NO_OMBRO] = [75, 30, 8];
/* a que distância da divisa a chapa é medida, de cada lado */
const AOS_LADOS = Object.freeze([4, 9]);
/* a inclinação dos raios que entram na fresta, em graus: de través e ao longo dela */
const INCLINADOS = Object.freeze([[0, 0], [25, 0], [-25, 0], [50, 0], [-50, 0], [0, 40], [0, -40], [35, 35], [-35, -35]]);

const escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vezes = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const um = (a) => { const L = Math.hypot(...a) || 1; return a.map((v) => v / L); };
const mais = (p, d, n) => p.map((v, k) => v + d * n[k]);
const graus = (a, b) => (Math.acos(Math.min(1, Math.max(-1, escalar(a, b)))) * 180) / Math.PI;
const lugar = (p) => `(${p.map(Math.round).join(', ')})`;

/* a normal de cada canto das faces da lataria, a média pelo ângulo das faces vizinhas que não fazem quina, que é a que a tela mostra */
const SEM_QUINA = Math.cos(Math.PI / 6);
function normaisLisas({ vertices, triangulos, etiquetas }, serve) {
  const de = new Map();
  const daFace = triangulos.map((t, i) => {
    if (etiquetas[i].material !== 'lataria' || !t.some((v) => serve(vertices[v]))) return null;
    const [a, b, c] = t.map((v) => vertices[v]);
    t.forEach((v) => { if (de.has(v)) de.get(v).push(i); else de.set(v, [i]); });
    return um(vezes(b.map((v, k) => v - a[k]), c.map((v, k) => v - a[k])));
  });
  return triangulos.map((t, i) => daFace[i] && t.map((v) => {
    const soma = [0, 0, 0];
    for (const j of de.get(v)) {
      if (escalar(daFace[i], daFace[j]) < SEM_QUINA) continue;
      const u = triangulos[j]; const k = u.indexOf(v);
      const [e, g] = [1, 2].map((s) => um(vertices[u[(k + s) % 3]].map((x, m) => x - vertices[v][m])));
      const peso = Math.acos(Math.min(1, Math.max(-1, escalar(e, g))));
      daFace[j].forEach((x, m) => { soma[m] += x * peso; });
    }
    return um(soma);
  }));
}
/* as faces dos corpos, cada uma com os cantos, a cor, a peça dela e a caixa */
const facesDe = (corpos, serve = null) => corpos.flatMap((c) => { const lisas = serve && normaisLisas(c, serve); return c.triangulos.map((t, i) => {
  const cantos = t.map((v) => c.vertices[v]);
  return { cantos, material: c.etiquetas[i].material, corpo: c, lisas: lisas?.[i], de: [0, 1, 2].map((k) => Math.min(cantos[0][k], cantos[1][k], cantos[2][k])), ate: [0, 1, 2].map((k) => Math.max(cantos[0][k], cantos[1][k], cantos[2][k])) };
}); });
const pertoDe = (faces, p, r) => faces.filter(({ de, ate }) => de[0] < p[0] + r && ate[0] > p[0] - r && de[1] < p[1] + r && ate[1] > p[1] - r && de[2] < p[2] + r && ate[2] > p[2] - r);
/* o raio que cai bem na aresta de duas faces, como no meio do carro, vale para as duas: pela conta exata ele às vezes escapava entre elas */
const NA_ARESTA = 1e-7;
/* a primeira face que o raio encontra */
function noRaio(O, D, faces) {
  let achada = null;
  for (const face of faces) {
    const [a, b, c] = face.cantos;
    const [ux, uy, uz, vx, vy, vz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const [px, py, pz] = [D[1] * vz - D[2] * vy, D[2] * vx - D[0] * vz, D[0] * vy - D[1] * vx];
    const det = ux * px + uy * py + uz * pz;
    if (Math.abs(det) < 1e-9) continue;
    const [sx, sy, sz] = [O[0] - a[0], O[1] - a[1], O[2] - a[2]];
    const s = (sx * px + sy * py + sz * pz) / det;
    if (s < -NA_ARESTA || s > 1 + NA_ARESTA) continue;
    const [qx, qy, qz] = [sy * uz - sz * uy, sz * ux - sx * uz, sx * uy - sy * ux];
    const r = (D[0] * qx + D[1] * qy + D[2] * qz) / det;
    if (r < -NA_ARESTA || s + r > 1 + NA_ARESTA) continue;
    const t = (vx * qx + vy * qy + vz * qz) / det;
    if (t > 0 && (!achada || t < achada.t)) achada = { t, face, s, r };
  }
  if (!achada) return null;
  const { t, face: { lisas }, s, r } = achada;
  return { ...achada, em: mais(O, t, D), n: lisas ? um(lisas[0].map((v, k) => (1 - s - r) * v + s * lisas[1][k] + r * lisas[2][k])) : null };
}

/* os lugares medidos ao longo da divisa: o ponto na chapa, para fora `n`, de través `b`, para cima, e se é no ombro do arco */
function lugaresDa({ linha, direcoes, zc, y }, { A }) {
  const lista = [];
  let andou = Infinity;
  linha.forEach((p, i) => {
    if (i) andou += Math.hypot(...p.map((v, k) => v - linha[i - 1][k]));
    const doArco = Math.hypot(p[2] - zc, y - A.R) - A.raioDoArco;
    if (doArco < 4 || i === 0 || i === linha.length - 1) return;
    const noOmbro = doArco < DO_OMBRO;
    if (andou < (noOmbro ? PASSO_NO_OMBRO : PASSO)) return;
    andou = 0;
    const n = direcoes.get(p);
    const t = um(linha[i + 1].map((v, k) => v - linha[i - 1][k]));
    const b = um(vezes(t, n));
    lista.push({ p, n, t, b: b[1] < 0 ? b.map((v) => -v) : b, noOmbro });
  });
  return lista;
}

/** O degrau e a quebra da chapa de um lado ao outro da divisa `d`, medidos nas `faces`: a diferença entre os dois lados do quanto cada um foge do lugar e da direção que o campo `f` dá, e o
    lado que mais foge da direção. `falta` são os lugares em que não há chapa ao lado da fresta. Serve também a um carro de uma peça só, para comparar. */
export function chapaDosDoisLados(d, esqueleto, f, faces) {
  const { A } = esqueleto;
  const lados = { degrau: [], quebra: [], falta: [] };
  lugaresDa(d, esqueleto).forEach(({ p, n, b, noOmbro }, i) => {
    const ambas = pertoDe(faces, p, 45);
    for (const ao of AOS_LADOS) {
      const [deCima, deBaixo] = [1, -1].map((s) => {
        const la = mais(p, s * (LARGURA_DA_FRESTA / 2 + ao), b);
        const na = noCaminho(f, mais(la, 40, n), mais(la, -40, n));
        /* na borda virada do arco a chapa acaba */
        if (!na || Math.hypot(na[2] - d.zc, na[1] - A.R) < A.raioDoArco + 10) return null;
        const nf = normal(f, na, 1);
        const r = noRaio(mais(na, 20, nf), nf.map((v) => -v), ambas);
        return r?.n && Math.abs(r.t - 20) < 5 ? { alto: 20 - r.t, foge: r.n.map((v, k) => v - nf[k]), giro: graus(r.n, nf) } : { fora: true };
      });
      if (deCima?.fora || deBaixo?.fora) { lados.falta.push({ i, em: p }); continue; }
      if (!deCima || !deBaixo) continue;
      lados.degrau.push({ v: Math.abs(deCima.alto - deBaixo.alto), em: p, noOmbro });
      lados.quebra.push({ i, ao, v: Math.max(deCima.giro, deBaixo.giro, (Math.hypot(...deCima.foge.map((v, k) => v - deBaixo.foge[k])) * 180) / Math.PI), em: p, noOmbro });
    }
  });
  return lados;
}
/** As faces de um corpo na ponta `d` do carro, com a normal lisa de cada canto. */
export const facesDaPonta = (corpo, { q, zc }) => facesDe([corpo], (p) => q * p[2] > q * zc).filter(({ de, ate }) => (q > 0 ? ate[2] > zc : de[2] < zc));

/** Confere os dois para-choques e devolve `{ medidas, defeitos }`. */
export const conferirParaChoques = (carro) => naOficina(() => {
  if (!carro.divisas) return { medidas: {}, defeitos: [] };
  const [medidas, defeitos] = [{}, []];
  const corpos = carro.fechados ?? carro.corpos;
  const f = carro.campo.carro;
  const { A } = carro.esqueleto;
  const L = LIMITES_DO_PARA_CHOQUE;
  for (const [nome, d] of Object.entries(carro.divisas)) {
    const { q, zc, y, fundo } = d;
    const dela = (c) => c.paraChoque === nome;
    const pecas = corpos.filter((c) => c.parte === 'paraChoques' && dela(c));
    if (pecas.length !== 1) { defeitos.push(`para-choque: há ${pecas.length} peça(s) no ${nome}, e devia haver uma`); continue; }
    const [peca] = pecas;
    const carroceria = corpos.find((c) => c.nome === 'carroceria');
    const pedacos = solido(peca, { material: 'lataria' }).pedacos().filter((s) => Math.abs(s.volume()) > 0.001);
    const furos = pedacos.reduce((n, s) => n + s.m.genus(), 0);
    if (pedacos.length !== 1 || furos !== 0) defeitos.push(`para-choque: o ${nome} tem ${pedacos.length} pedaço(s) e ${furos} furo(s), e devia ser um pedaço sem furo`);
    const [daPeca, daCarroceria] = [peca, carroceria].map((c) => facesDaPonta(c, d));
    const montados = facesDe(corpos.filter((c) => dela(c) && c !== peca));
    const todas = [...daPeca, ...daCarroceria, ...montados];
    const larguras = [];
    const lados = chapaDosDoisLados(d, carro.esqueleto, f, [...daPeca, ...daCarroceria]);
    /* a linha da tampa e a do capô cruzam a divisa e deixam um lugar sem chapa; três seguidos são chapa que falta */
    const falta = lados.falta.find(({ i }) => [1, 2].every((k) => lados.falta.some((o) => o.i === i + k)));
    if (falta) defeitos.push(`divisa: falta chapa ao lado da fresta do para-choque ${nome} perto de ${lugar(falta.em)}`);
    const naFresta = [];
    for (const l of lugaresDa(d, carro.esqueleto)) {
      const { p, n, t, b, noOmbro } = l;
      const [aqui, aliCima] = [pertoDe(daPeca, p, 45), pertoDe(daCarroceria, p, 45)];
      const ambas = [...aqui, ...aliCima];
      /* a parede é reta de 4 mm da chapa até a aba; a gota no meio dela mede os dois lados */
      const gota = mais(p, -6, n);
      const ate = (lista) => Math.min(45, ...lista.map(({ cantos }) => ateOTriangulo(gota, ...cantos)[0]));
      /* onde a linha da tampa ou a do capô chega à divisa o largo é das duas frestas */
      const naOutraLinha = [-9, -6, -3, 0, 3, 6, 9].some((s) => { const r = noRaio(mais(mais(mais(p, LARGURA_DA_FRESTA / 2 + 5, b), s, t), 20, n), n.map((v) => -v), aliCima); return !r || r.t > 24; });
      if (!naOutraLinha || noOmbro) larguras.push({ largura: ate(aqui) + ate(aliCima), em: p, noOmbro });
      for (const [deTraves, aoLongo] of INCLINADOS) {
        const [x, z] = [deTraves, aoLongo].map((g) => Math.tan((g * Math.PI) / 180));
        const D = um(n.map((v, k) => -v + x * b[k] + z * t[k]));
        const alvo = mais(p, -0.5, n);
        const r = noRaio(mais(alvo, -40, D), D, ambas);
        /* o raio inclinado pode dar na quina da boca, que é da cor da lataria */
        /* perto do arco o raio pode sair para dentro do vão da roda, que é escuro */
        const dentro = mais(p, 30, D);
        const noVao = Math.hypot(dentro[2] - zc, dentro[1] - A.R) < A.raioDoArco + 4;
        if (!r || r.t > 40 + 60) { if (!noVao) naFresta.push({ mal: 'passa', em: p }); } else if (r.face.material === 'lataria' && -f(...r.em) > L.boca) naFresta.push({ mal: 'dá na cor da lataria', em: p, funda: -f(...r.em) });
      }
    }
    const [a, b] = [Math.min, Math.max].map((qual) => qual(...larguras.map((l) => l.largura)));
    const pior = larguras.reduce((m, l) => (Math.abs(l.largura - LARGURA_DA_FRESTA) > Math.abs(m.largura - LARGURA_DA_FRESTA) ? l : m));
    if (Math.abs(pior.largura - LARGURA_DA_FRESTA) > L.fresta) defeitos.push(`divisa: a fresta do para-choque ${nome} tem ${pior.largura.toFixed(2)} mm perto de ${lugar(pior.em)}${pior.noOmbro ? ', no ombro do arco' : ''}, e o pedido é ${LARGURA_DA_FRESTA}`);
    const daVolta = {};
    for (const qual of ['degrau', 'quebra']) for (const noOmbro of [false, true]) {
      /* no ombro os lugares ficam a 8 mm um do outro: a quebra que um só mostra é de uma face miúda, e vale a que o vizinho dele também tem */
      const quebraEm = (l) => Math.min(l.v, Math.max(0, ...lados.quebra.filter((o) => o.ao === l.ao && Math.abs(o.i - l.i) === 1).map((o) => o.v)));
      const m = lados[qual].filter((l) => l.noOmbro === noOmbro).map((l) => (qual === 'quebra' && noOmbro ? { ...l, v: quebraEm(l) } : l)).reduce((x, l) => (l.v > x.v ? l : x), { v: 0 });
      const limite = L[`${qual}${noOmbro ? 'NoOmbro' : ''}`];
      daVolta[`${qual}${noOmbro ? 'NoOmbro' : ''}`] = m.v;
      if (m.v > limite) defeitos.push(`divisa: a chapa dos dois lados da fresta do para-choque ${nome} difere ${m.v.toFixed(2)} ${qual === 'degrau' ? 'mm' : 'graus'} perto de ${lugar(m.em)}${noOmbro ? ', no ombro do arco' : ''}, e o limite é ${limite}`);
    }
    if (naFresta.length) defeitos.push(`divisa: pela fresta do para-choque ${nome}, ${naFresta.length} raio(s) erram, e um ${naFresta[0].mal} perto de ${lugar(naFresta[0].em)}`);

    /* a chapa com a peça no lugar, e o fundo sem ela */
    const aberturas = corpos.filter((c) => dela(c) && c !== peca).map((c) => [0, 1, 2].map((k) => c.vertices.reduce(([m, x], v) => [Math.min(m, v[k]), Math.max(x, v[k])], [Infinity, -Infinity])));
    const naAbertura = (p) => aberturas.some(([x, h]) => p[0] > x[0] - 6 && p[0] < x[1] + 6 && p[1] > h[0] - 6 && p[1] < h[1] + 6);
    const [foraDoLugar, semFundo] = [[], []];
    let raios = 0;
    for (let g = -86.8; g <= 87; g += 3) for (let h = fundo + 28; h < y - 8; h += 22) {
      const [s, c] = [Math.sin((g * Math.PI) / 180), Math.cos((g * Math.PI) / 180)];
      const p = noCaminho(f, [2600 * s, h, zc + q * 2600 * c], [0, h, zc], 0, 200);
      if (!p || Math.hypot(p[2] - zc, h - A.R) < A.raioDoArco + 8) continue;
      const n = normal(f, p, 1);
      raios += 1;
      if (!naAbertura(p)) { const r = noRaio(mais(p, 20, n), n.map((v) => -v), todas); if (!r || Math.abs(r.t - 20) > L.chapa || r.face.material !== 'lataria' || r.face.corpo !== peca) foraDoLugar.push(p); }
      const D = um([-s, 0, -q * c]);
      const r = noRaio(mais(p, -40, D), D, daCarroceria);
      if (!r || r.face.material === 'lataria' || -f(...r.em) < L.fundo) semFundo.push(p);
    }
    if (foraDoLugar.length) defeitos.push(`chapa: em ${foraDoLugar.length} de ${raios} lugares do para-choque ${nome} a chapa não está onde o carro inteiro a tem, como perto de ${lugar(foraDoLugar[0])}`);
    if (semFundo.length) defeitos.push(`fundo: sem o para-choque ${nome}, em ${semFundo.length} de ${raios} lugares não há parte escura atrás dele, como perto de ${lugar(semFundo[0])}`);

    /* a saída, com o que está montado na peça */
    const juntos = unir(corpos.filter(dela).map((c) => solido(c, { material: c.parte })));
    const resto = unir(corpos.filter((c) => !dela(c) && !c.porta).map((c) => solido(c, { material: c.parte })));
    for (const anda of NA_SAIDA) {
      const [mal] = juntos.andar([0, 0, q * anda]).comum(resto).pedacos().filter((s) => s.volume() > LIMITES.ruido && (2 * s.volume()) / s.m.surfaceArea() > LIMITES.cruzada);
      if (!mal) continue;
      const { min, max } = mal.caixa();
      defeitos.push(`saída: o para-choque ${nome}, a ${anda} mm do lugar, atravessa ${Math.round(mal.volume())} mm³ do carro perto de ${lugar(min.map((v, k) => (v + max[k]) / 2))}`);
      break;
    }
    medidas[nome] = { fresta: [a, b], noOmbro: larguras.filter((l) => l.noOmbro).length, lugares: larguras.length, ...daVolta, raios };
  }
  return { medidas: { paraChoques: medidas }, defeitos };
});
