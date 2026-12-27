/* detalhado-pecas.js — as peças pequenas do carro detalhado, cada uma presa a uma linha do esqueleto, em mm: maçanetas, retrovisores,
   limpadores, placas lisas e escapamento. O tamanho é o da mão, do olho e da placa de gente, e não muda com o carro; o lugar é que muda.
   Função pura e determinística. */
import { FORA, MARGEM, barraDeSecoes, caixa, corpo, dosDoisLados, entre, recorteDosDois, tubo } from './detalhado-solidos.js';
import { LARGURA_DA_FRESTA } from './contornos.js';
import { soleiraDoParaBrisa } from './cabine-aberta.js';
import { xDaTampa } from './detalhado-linhas.js';

const MACANETA = { comprimento: 150, alto: 38, cava: 16, barra: 9, daBorda: 9, daLinha: 10, daParede: 4 };
const RETROVISOR = { avanca: 175, alto: 125, acima: 20 };
const LIMPADOR = { de: 70, daColuna: 145, sobe: 20, meia: 6, grossura: 8, desce: 26, doPe: 4 };
const PLACA = { meia: 200, folga: 8, naFrente: 46, atras: 67, cava: [10, 12], chapa: 6 };
const ESCAPAMENTO = { raio: [25, 34], entra: 110, sai: 40, parede: 7, furo: 40, daCaixa: 5 };

/* o quanto a maçaneta recua da linha de trás da porta, no comprimento do carro: `daLinha`, e mais quando a linha é deitada ali, para sobrar
   `daParede` de lataria entre a parede do sulco e a cava, medida de través na linha */
const recuoDaLinha = (a, b) => Math.max(MACANETA.daLinha, ((LARGURA_DA_FRESTA / 2 + MACANETA.daParede) * Math.hypot(b[0] - a[0], b[1] - a[1])) / Math.abs(b[1] - a[1]));

/* de onde a maçaneta começa: atrás dela fica a linha de trás da porta, na faixa de alturas, com o recuo do trecho mais à frente */
function fimDaPorta(pts, [y0, y1]) {
  const meio = (Math.min(...pts.map((q) => q[0])) + Math.max(...pts.map((q) => q[0]))) / 2;
  const zs = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    if (a[1] === b[1]) return;
    for (const y of [y0, y1]) if ((a[1] - y) * (b[1] - y) <= 0) zs.push([entre([a[0], b[0]], [a[1], b[1]], y), a, b]);
    for (const q of [a, b]) if (q[1] > y0 && q[1] < y1) zs.push([q[0], a, b]);
  });
  return Math.max(...zs.filter(([z]) => z < meio).map(([z, a, b]) => z + recuoDaLinha(a, b)));
}

/* a cava na porta, na altura das lanternas, e a barra rente à lataria, a uma margem do fim da porta */
function macanetas(E) {
  const X = E.A.meiaLargura;
  const y1 = E.luzes.traseira.pecas[0].y[1];
  const y0 = y1 - MACANETA.alto;
  const recortes = [];
  const pecas = [];
  for (const [nome, pts] of Object.entries(E.portas)) {
    const canto = nome === 'dianteira' ? pts.at(-1)[0] : pts[2][0];
    const z0 = Math.max(canto + MARGEM, fimDaPorta(pts, [y0, y1]));
    const zs = [z0, z0 + MACANETA.comprimento];
    const porta = `${nome[0].toUpperCase()}${nome.slice(1)}`;
    const chave = `macaneta${porta}`;
    recortes.push(...recorteDosDois(`cavaDaMacaneta${porta}`, caixa(`cavaDaMacaneta${porta}`, [X - MACANETA.cava, X + FORA], [y0, y1], zs)));
    pecas.push(...dosDoisLados('macanetas', chave, [caixa('barra', [X - MACANETA.barra, X], [y0 + MACANETA.daBorda, y1 - MACANETA.daBorda], zs)], { apoios: [{ em: 'carroceria', para: [0, 0, 1] }, { em: 'carroceria', para: [0, 0, -1] }] }));
  }
  return { recortes, pecas };
}

/* o pé no chanfro do ombro, sob o canto da frente da janela, e a casca com o espelho recuado; no conversível, que não tem janela, à mesma
   distância da linha da frente da porta */
function retrovisores(E) {
  const X = E.A.meiaLargura;
  const [[xOmbro, yOmbro], [xPe, yPe]] = E.corpo.slice(-2);
  const z = E.janelas.dianteira ? E.janelas.dianteira[1][0] : Math.max(...E.portas.dianteira.map((q) => q[0])) - MARGEM;
  const noOmbro = (y) => entre([xOmbro, xPe], [yOmbro, yPe], y);
  const [ya, yb] = [yOmbro + 45, yPe - 15];
  const [z0, z1] = [z - 95, z - 30];
  const chao = yPe + RETROVISOR.acima;
  const alto = chao + RETROVISOR.alto;
  const pe = barraDeSecoes('pe', [
    [[noOmbro(ya), ya, z0], [noOmbro(ya), ya, z1], [noOmbro(yb), yb, z1], [noOmbro(yb), yb, z0]],
    [[X + 50, chao, z0 + 5], [X + 50, chao, z1 - 5], [X + 8, chao, z1 - 5], [X + 8, chao, z0 + 5]],
  ]);
  const paraOPe = [-(yPe - yOmbro), -(xOmbro - xPe), 0].map((v) => v / Math.hypot(yPe - yOmbro, xOmbro - xPe));
  const secao = (zs, d0, d1, y0, y1, c) => [[d0, y0], [d1 - c, y0], [d1, y0 + c], [d1, y1 - c], [d1 - c, y1], [d0 + c, y1], [d0, y1 - c]].map(([d, y]) => [X + d, y, zs]);
  const casca = barraDeSecoes('casca', [secao(z - 110, -5, RETROVISOR.avanca, chao, alto, 22), secao(z - 60, -5, RETROVISOR.avanca, chao, alto, 22), secao(z - 10, 12, 135, chao, alto - 40, 16)]);
  const contorno = [[10, chao + 14], [146, chao + 14], [160, chao + 28], [160, alto - 28], [146, alto - 14], [24, alto - 14], [10, alto - 28]];
  const vidro = (nome, za, zb) => barraDeSecoes(nome, [za, zb].map((zs) => contorno.map(([d, y]) => [X + d, y, zs])));
  return { recortes: [], pecas: [
    ...dosDoisLados('pesDosRetrovisores', 'peDoRetrovisor', [pe], { apoios: [{ em: 'carroceria', para: paraOPe }] }),
    ...dosDoisLados('retrovisores', 'retrovisor', [casca], { menos: [vidro('vaoDoEspelho', z - 120, z - 98)], apoios: [{ em: 'peDoRetrovisor*', para: [0, -1, 0] }] }),
    ...dosDoisLados('espelhos', 'espelho', [vidro('espelho', z - 104, z - 98)], { apoios: [{ em: 'retrovisor*', para: [0, 0, 1] }] }),
  ] };
}

/* a palheta paralela ao pé do para-brisa, sobre o vidro, e o braço dela apoiado na moldura */
function limpadores(E) {
  const [pe, alto] = [E.basePB, E.topoD];
  const L = Math.hypot(alto[0] - pe[0], alto[1] - pe[1]);
  const u = [(alto[0] - pe[0]) / L, (alto[1] - pe[1]) / L];
  const n = [u[1], -u[0]];
  const p3 = (x, sobe, sai) => [x, pe[1] + u[1] * sobe + n[1] * sai, pe[0] + u[0] * sobe + n[0] * sai];
  const m = E.cabineAberta ? soleiraDoParaBrisa(E) : E.p.molduraDaJanela;
  const q = m + LIMPADOR.sobe;
  const xs = [LIMPADOR.de, E.estufa[0][0] - LIMPADOR.daColuna];
  const w = LIMPADOR.meia;
  const palheta = barraDeSecoes('palheta', xs.map((x) => [p3(x, q - w, 0), p3(x, q + w, 0), p3(x, q + w, LIMPADOR.grossura), p3(x, q - w, LIMPADOR.grossura)]));
  const meio = (xs[0] + xs[1]) / 2;
  const braco = barraDeSecoes('braco', [[Math.max(m - LIMPADOR.desce, LIMPADOR.doPe), 14], [q, 6]].map(([s, meia]) => [p3(meio - meia, s, 0), p3(meio + meia, s, 0), p3(meio + meia, s, LIMPADOR.grossura), p3(meio - meia, s, LIMPADOR.grossura)]));
  const para = [0, -n[1], -n[0]];
  return { recortes: [], pecas: dosDoisLados('limpadores', 'limpador', [palheta, braco], { apoios: [{ em: 'paraBrisa', para }, { em: 'carroceria', para }] }) };
}

/* cada placa na cava dela: a da frente no meio do para-choque e a de trás entre as lanternas */
function placas(E) {
  const { meia, folga, chapa } = PLACA;
  const cavaDe = (nome, y, h, z0, z1) => caixa(nome, [-meia - folga, meia + folga], [y - h - folga, y + h + folga], [z0, z1].sort((a, b) => a - b));
  const pc = E.paraChoques.dianteiro;
  const luz = E.luzes.traseira;
  const doMeio = ([a, b]) => [(a + b) / 2, (b - a) / 2];
  const [yF, mF] = doMeio([pc.yDe, pc.yAte]);
  const [yT, mT] = doMeio(luz.pecas[0].y);
  const hF = Math.min(PLACA.naFrente, mF - 19);
  const hT = Math.min(PLACA.atras, mT - folga);
  const [zF, zT] = [pc.zAte - PLACA.cava[0], luz.zFace + PLACA.cava[1]];
  return {
    recortes: [['cavaDaPlacaDeTras', cavaDe('cavaDaPlacaDeTras', yT, hT, luz.zFace - FORA, zT)]],
    doParaChoque: { paraChoqueDianteiro: [['cavaDaPlaca', cavaDe('cavaDaPlaca', yF, hF, zF, pc.zAte + FORA)]] },
    pecas: [
      corpo('placas', 'placaDaFrente', [caixa('placa', [-meia, meia], [yF - hF, yF + hF], [zF, zF + chapa])], { apoios: [{ em: 'paraChoqueDianteiro', para: [0, 0, -1] }] }),
      corpo('placas', 'placaDeTras', [caixa('placa', [-meia, meia], [yT - hT, yT + hT], [zT - chapa, zT])], { apoios: [{ em: 'carroceria', para: [0, 0, 1] }] }),
    ],
  };
}

/* dois tubos encostados no fundo de trás, debaixo das linhas da tampa, até a altura da soleira onde ela fica abaixo desse fundo. No carro curto eles
   param antes da caixa da roda, onde o fundo desce */
function escapamento(E) {
  const [zPe, yFundo] = E.linhaTraseira.at(-1);
  const [menor, maior] = ESCAPAMENTO.raio;
  const r = Math.min(maior, Math.max(menor, (yFundo - E.A.ySoleira) / 2));
  const centro = [xDaTampa(E), yFundo - r];
  const [z0, z1] = [Math.min(zPe + ESCAPAMENTO.entra, E.A.zT - E.A.raioDoArco - ESCAPAMENTO.daCaixa), zPe - ESCAPAMENTO.sai];
  return { recortes: [], pecas: dosDoisLados('escapamento', 'escapamento', [tubo('tubo', centro, r, [z0, z1])], { menos: [tubo('furo', centro, r - ESCAPAMENTO.parede, [z1 + ESCAPAMENTO.furo, z1 - 10])], apoios: [{ em: 'carroceria', para: [0, 1, 0] }] }) };
}

/** As peças pequenas: `{ recortes, doParaChoque, pecas }`, os da lataria, os de cada para-choque e os corpos. */
export function pecasPequenas(E) {
  const grupos = [macanetas(E), retrovisores(E), limpadores(E), placas(E), escapamento(E)];
  return { recortes: grupos.flatMap((g) => g.recortes), pecas: grupos.flatMap((g) => g.pecas), doParaChoque: Object.assign({}, ...grupos.map((g) => g.doParaChoque ?? {})) };
}
