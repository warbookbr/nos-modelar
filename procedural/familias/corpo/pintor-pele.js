/* pintor-pele.js — o que se pinta na pele, no rosto, no cabelo, nos olhos, na boca e nos dentes. Cada material tem três ou quatro tons em massas grandes, e o traço
   (sobrancelha, linha da pálpebra, veia) é poucos e largos. As funções recebem a amostra `{ p, n, zona, ilha, w }`: o ponto no corpo parado, a normal, a zona, a ilha
   da imagem e a largura da beira macia, em milímetro. A cor sai do ponto, nunca do lugar na imagem: por isso a massa atravessa a emenda sem corte. */
import { cobertura, corDeHex, degrauSuave, manchaEm, misturarCor, multiplicarCor, ruido3 } from '../../../modulos/textura/src/pintura.js';
import { aLinha, menos, soma, tamanho } from './pintor-lugares.js';

/* os tons de uma cor de pele: luz, sombra, o corado do vivo e a mancha do morto */
function tonsDaPele(cor, morte) {
  const base = corDeHex(cor);
  return { base, luz: multiplicarCor(base, [1.1, 1.09, 1.06]), sombra: multiplicarCor(base, [0.82, 0.77, 0.8]), extra: multiplicarCor(base, misturarCor([1.06, 0.83, 0.81], [0.79, 0.85, 0.72], Math.min(1, morte * 1.3))) };
}
export const DE_PELE = ['pele', 'orbita', 'palpebra', 'orelha'];
const VOLTA_DA_BOCA = ['m-la-c', 'la-c1', 'la-c2', 'la-canto', 'la-b2', 'la-b1', 'm-la-b'];

/** Prepara a pintura da pele de um personagem: `{ pele, cabelo, olho, labio, boca, dente }`, cada uma da amostra à cor. */
export function pintorDaPele({ lugares, cores, morte, detalhes, semente, mao }) {
  const { ponto, linha, anel } = lugares;
  const tons = Object.fromEntries(DE_PELE.map((z) => [z, tonsDaPele(cores[z] ?? cores.pele, morte)]));
  const morto = morte > 0.3;
  const corDoCabelo = corDeHex(cores.cabelo), corDaMecha = corDeHex(cores.mecha ?? cores.cabelo);
  const sobrancelha = multiplicarCor(corDoCabelo, [0.9, 0.9, 0.9]);
  const lado = (s) => ({
    s,
    olheira: linha(`o-b1.${s}`, `o-b2.${s}`, `o-b3.${s}`).map((p) => soma(p, [0, -3, 0])),
    orbita: ['ci', 'c1', 'c2', 'c3', 'ce', 'b3', 'b2', 'b1', 'ci'].map((n) => ponto(`o-${n}.${s}`)),
    sobrancelha: [['s1', 'o-c1'], ['s2', 'o-c2'], ['s3', 'o-c3']].map(([a, b]) => { const [p, q] = linha(`${a}.${s}`, `${b}.${s}`); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; }),
    palpebra: ['ci', 'c1', 'c2', 'c3', 'ce'].map((n) => ponto(`l-${n}.${s}`)),
    sulco: linha(`asa.${s}`, `sulco1.${s}`, `sulco2.${s}`),
    boca: VOLTA_DA_BOCA.map((n) => ponto(n.startsWith('m-') ? n : `${n}.${s}`)),
    bochecha: ponto(`k2.${s}`), funda: linha(`r1.${s}`, `r2.${s}`),
    /* a íris: o meio e o raio, medidos nos cantos de dentro e de fora, que a pálpebra não corta */
    iris: (() => { const meio = ponto(`i-meio.${s}`), a = ponto(`i-ci.${s}`), b = ponto(`i-ce.${s}`); return { x: meio[0], y: (a[1] + b[1]) / 2, r: Math.abs(a[0] - b[0]) / 2 }; })(),
  });
  const lados = { E: lado('E'), D: lado('D') };
  const nariz = ponto('m-ponta'), queixo = ponto('m-queixo'), testa = ponto('m-testa');
  const meioDaBoca = (ponto('m-lb-c')[1] + ponto('m-lb-b')[1]) / 2, centroDoLabio = soma(ponto('m-la-b'), ponto('m-lb-b')).map((x) => x / 2);

  /* ---- as veias: caminhos fixos por pontos nomeados, assimétricos ---- */
  const doAnel = (tubo, k, osso) => anel(tubo, k).filter((a) => a.osso === osso).map((a) => a.p);
  const pescoco = (s, k) => [ponto(`g${k}.${s}`), ponto(`n${k}.${s}`)];
  const antebraco = (tubo, osso, ks) => ks.map((k, i) => doAnel(tubo, k, osso)[Math.min(i, doAnel(tubo, k, osso).length - 1)]).filter(Boolean);
  const veias = detalhes.veia > 0 ? [
    { l: linha('t3.E', 's3.E', 's2.E'), r: 1.7 },
    { l: linha('s3.E', 't2.E', 'h2.E'), r: 1.2 },
    { l: [...linha('k3.D', 'r2.D', 'j2.D', 'g3.D'), pescoco('D', 3)[1]], r: 2 },
    { l: linha('j2.D', 'r3.D', 'r4.D'), r: 1.2 },
    { l: [...linha('j2.E', 'g2.E'), ponto('n1.E')], r: 2 },
    { l: antebraco('braco', 'antebraco.E', [1, 0, 1, 2]), r: 4.2 },
    { l: antebraco('braco', 'braco.E', [0, 1, 0, 11]), r: 3.4 },
    { l: antebraco('braco*', 'mao.D', [0, 1, 0]), r: 3.2 },
    { l: antebraco('braco*', 'antebraco.D', [11, 0, 1, 0]), r: 3.6 },
  ].filter((v) => v.l.length > 1) : [];

  const distanciaAVeia = (p) => {
    const q = [p[0] + (ruido3(p[0] / 11, p[1] / 11, p[2] / 11, semente + 7) - 0.5) * 7, p[1] + (ruido3(p[0] / 11, p[1] / 11, p[2] / 11, semente + 8) - 0.5) * 7, p[2]];
    let d = Infinity; for (const v of veias) { if (tamanho(menos(p, v.l[0])) > 400) continue; const a = aLinha(q, v.l); d = Math.min(d, a.d - v.r * (1 - 0.55 * a.u)); } return d;
  };

  function pele(a) {
    const { p, n, w } = a; const t = tons[a.zona]; let cor = t.base;
    const pinta = (tom, quanto) => { if (quanto > 0) cor = misturarCor(cor, tom, Math.min(1, quanto)); };
    const naCabeca = p[1] > queixo[1] - 25;
    /* no corpo, as massas grandes de luz e sombra; no rosto, só as dos lugares dele, para não virar máscara. A parte de baixo fica na sombra */
    if (!naCabeca) { const massa = manchaEm(p, 150, semente + 1); pinta(t.luz, 0.7 * cobertura((0.66 - massa) * 260, w * 2)); pinta(t.sombra, 0.7 * cobertura((massa - 0.31) * 260, w * 2)); }
    const embaixo = cobertura((n[1] + 0.6) * 30, w); pinta(t.sombra, naCabeca ? embaixo : mao.sombra(a, embaixo));
    /* a pele morta: poucas manchas, de beira irregular, perto do tom da pele */
    if (morto) pinta(t.extra, (naCabeca ? 0.4 : 0.5) * cobertura((0.73 - manchaEm(p, 60, semente + 2) - 0.34 * (manchaEm(p, 17, semente + 6) - 0.5)) * 130, w * 2));
    const s = p[0] >= 0 ? 'E' : 'D', l = lados[s];
    if (naCabeca && p[2] > 0) {
      if (!morto) {
        pinta(t.extra, 0.28 * cobertura(tamanho(menos(p, l.bochecha)) - 12, 14));
        pinta(t.extra, 0.35 * cobertura(tamanho(menos(p, nariz)) - 7, 8));
        pinta(t.luz, 0.6 * cobertura(tamanho(menos(p, testa)) - 22, 16));
      } else {
        pinta(t.sombra, cobertura(aLinha(p, l.funda).d - 12, 6));
        pinta(t.sombra, cobertura(aLinha(p, l.boca).d - 5, 4));
        pinta(t.extra, cobertura(tamanho(menos(p, nariz)) - 9, 3));
        pinta(t.sombra, cobertura(aLinha(p, l.sulco).d - 2.4, Math.max(2, w)));
      }
      /* em volta do olho e a olheira embaixo dele */
      pinta(t.sombra, (morto ? 0.9 : 0.4) * cobertura(aLinha(p, l.orbita).d - (morto ? 5 : 3), 4));
      pinta(multiplicarCor(t.sombra, [0.93, 0.86, 0.96]), detalhes.olheira * cobertura(aLinha(p, l.olheira).d - 4.5, 3));
      /* a sobrancelha, mais grossa no meio; no morto, só a sombra dela */
      const b = aLinha(p, l.sobrancelha); if (b.d < 12) pinta(morto ? multiplicarCor(t.sombra, [0.85, 0.85, 0.85]) : sobrancelha, (morto ? 0.7 : 1) * cobertura(b.d - (2 + 2.6 * (1 - Math.abs(b.u - 0.35))), w));
      pinta(multiplicarCor(t.sombra, [0.62, 0.55, 0.57]), cobertura(aLinha(p, l.palpebra).d - 1.3, w));
    }
    if (a.zona === 'orelha') pinta(t.extra, 0.5);
    if (veias.length) pinta(misturarCor(t.sombra, [58, 50, 96], 0.7), Math.min(1, detalhes.veia * 1.3) * cobertura(distanciaAVeia(p), w));
    return mao.pontas(a, cor, t.sombra);
  }

  /* o cabelo: mechas largas que descem, em três tons, e o alto pegando luz */
  const tonsDoCabelo = Object.fromEntries([['cabelo', corDoCabelo], ['mecha', corDaMecha]].map(([z, c]) => [z, { base: c, luz: multiplicarCor(c, [1.2, 1.18, 1.14]), sombra: multiplicarCor(c, [0.76, 0.76, 0.8]) }]));
  function cabelo(a) {
    const { p, n, w } = a; const t = tonsDoCabelo[a.zona] ?? tonsDoCabelo.cabelo; const m = manchaEm(p, 19, semente + 3, [1, 4, 2]); let cor = t.base;
    cor = misturarCor(cor, t.luz, cobertura((0.68 - m - 0.16 * degrauSuave(0.3, 0.95, n[1])) * 110, w * 1.5));
    cor = misturarCor(cor, t.sombra, cobertura((m - 0.33 - 0.1 * degrauSuave(0.1, -0.7, n[1])) * 110, w * 1.5));
    return cor;
  }

  const branco = corDeHex(cores.olho), corDaIris = corDeHex(cores.iris);
  function olho(a) {
    const { p, w } = a; const l = lados[p[0] >= 0 ? 'E' : 'D']; let cor = branco;
    const lid = aLinha(p, l.palpebra).d;
    cor = misturarCor(cor, multiplicarCor(branco, morto ? [0.78, 0.66, 0.6] : [0.8, 0.77, 0.8]), cobertura(lid - 3, 1.5));
    if (morto) { const canto = Math.min(tamanho(menos(p, l.palpebra[0])), tamanho(menos(p, l.palpebra.at(-1)))); cor = misturarCor(cor, [158, 82, 66], 0.8 * cobertura(canto - 4.5, 3)); }
    const { x, y, r } = l.iris; const dx = p[0] - x, dy = p[1] - y, d = Math.sqrt(dx * dx + dy * dy); const fino = Math.min(w, 0.9);
    const borda = morto ? multiplicarCor(corDaIris, [0.55, 0.42, 0.3]) : multiplicarCor(corDaIris, [0.5, 0.5, 0.55]);
    const miolo = morto ? multiplicarCor(corDaIris, [0.95, 0.92, 0.8]) : corDaIris;
    cor = misturarCor(cor, borda, cobertura(d - r, fino)); cor = misturarCor(cor, miolo, cobertura(d - r * 0.74, fino));
    cor = misturarCor(cor, [20, 14, 12], cobertura(d - r * (morto ? 0.34 : 0.5), fino));
    /* o brilho só no vivo, do mesmo lado nos dois olhos */
    if (!morto) cor = misturarCor(cor, [255, 255, 255], cobertura(Math.sqrt((dx + 0.34 * r) * (dx + 0.34 * r) + (dy - 0.34 * r) * (dy - 0.34 * r)) - r * 0.2, fino));
    return misturarCor(cor, [40, 26, 26], cobertura(lid - 1.1, fino));
  }

  const corDoLabio = corDeHex(cores.labio);
  function labio(a) {
    const { p, w } = a; const cima = cobertura((meioDaBoca - p[1]) * 1, Math.max(1, w)); let cor = misturarCor(corDoLabio, multiplicarCor(corDoLabio, [0.82, 0.76, 0.78]), cima);
    if (!morto) cor = misturarCor(cor, multiplicarCor(corDoLabio, [1.14, 1.1, 1.1]), cobertura(tamanho(menos(p, centroDoLabio)) - 6, 4));
    else cor = misturarCor(cor, multiplicarCor(corDoLabio, [0.66, 0.6, 0.66]), cobertura((0.6 - manchaEm(p, 11, semente + 4)) * 30, w));
    return cor;
  }
  const corDaBoca = corDeHex(cores.boca);
  const fundoDaBoca = ponto('m-garganta')[2];
  function boca(a) {
    const { p, w } = a; let cor = corDaBoca;
    cor = misturarCor(cor, multiplicarCor(corDaBoca, [1.7, 1.25, 1.25]), cobertura((p[1] - (meioDaBoca - 6)) * 1, Math.max(3, w)) * cobertura((fundoDaBoca + 14 - p[2]) * 1, 4));
    return misturarCor(cor, multiplicarCor(corDaBoca, [0.5, 0.5, 0.5]), cobertura(p[2] - (fundoDaBoca + 12), 6));
  }
  const corDoDente = corDeHex(cores.dente ?? cores.olho);
  function dente(a) {
    const { p, n, w } = a; let cor = corDoDente;
    if (morto) cor = misturarCor(cor, multiplicarCor(corDoDente, [0.82, 0.72, 0.5]), cobertura((0.55 - manchaEm(p, 9, semente + 5)) * 26, w));
    return misturarCor(cor, multiplicarCor(corDoDente, [0.7, 0.64, 0.56]), cobertura((n[2] - 0.25) * 8, Math.max(1, w)));
  }
  return { pele, cabelo, olho, labio, boca, dente };
}
