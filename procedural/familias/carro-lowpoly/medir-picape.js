/* medir-picape.js — as medidas da picape que os testes das três cabines leem (picape.test.mjs e picape-cabines.test.mjs): a caçamba por
   dentro, numa grade de verticais, as faces finas e as oblíquas, a cabine sobre a caçamba, a inclinação das bordas de lado e as posições
   contra o desenho. Nada aqui entra no carro. */
import { LIMITE_DE_FACE_FINA } from '../../nucleo/topologia.js';
import { CACAMBA } from './contornos.js';
import { parametrosDoCarro } from './index.js';
import { solidoDoCarro } from './solido.js';

/* as alturas em que a vertical por [x, z] cruza a carroceria, de cima para baixo */
export function naVertical(c, x, z) {
  const ys = [];
  for (const t of c.triangulos) {
    const [a, b, d] = t.map((k) => c.vertices[k]);
    const det = (b[0] - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (b[2] - a[2]);
    if (Math.abs(det) < 1e-9) continue;
    const u = ((x - a[0]) * (d[2] - a[2]) - (d[0] - a[0]) * (z - a[2])) / det;
    const v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / det;
    if (u >= 0 && v >= 0 && u + v <= 1) ys.push(a[1] + u * (b[1] - a[1]) + v * (d[1] - a[1]));
  }
  return ys.sort((p, q) => q - p);
}
/* a caçamba por dentro, numa grade de verticais: a altura do que se vê de cima e a chapa entre isso e o que há embaixo */
export function porDentro(c, { cacamba }) {
  const pontos = [];
  for (let i = 0; i < 20; i += 1) for (let j = 0; j < 20; j += 1) {
    const [x, z] = [-cacamba.x + (2 * cacamba.x * (i + 0.47)) / 20, cacamba.zTras + ((cacamba.zFrente - cacamba.zTras) * (j + 0.47)) / 20];
    const [alto, fundo] = naVertical(c, x, z);
    const sobreARoda = Math.abs(x) > cacamba.volume.x && z > cacamba.volume.zTras && z < cacamba.volume.zFrente;
    pontos.push({ x, z, alto, chapa: alto - fundo, sobreARoda });
  }
  return pontos;
}
export const tampados = (pontos, { cacamba }) => pontos.filter(({ alto }) => !(alto < cacamba.borda - 1));
export const semPiso = (pontos, { cacamba }) => pontos.filter(({ alto, sobreARoda }) => !(Math.abs(alto - (sobreARoda ? cacamba.volume.y : cacamba.piso)) < 0.1));
/* sobre o para-choque de trás, que é peça à parte e enche o recorte dele, a chapa é a folga do piso a ele */
export const furados = (pontos, { paraChoques }) => pontos.filter(({ z, chapa }) => !(chapa >= (z < paraChoques.traseiro.zDe ? CACAMBA.sobreOParaChoque - 0.1 : CACAMBA.capa - 6)));

const normal = (c, t) => {
  const [a, b, d] = t.map((k) => c.vertices[k]);
  const [u, w] = [b, d].map((q) => q.map((x, i) => x - a[i]));
  return { n: [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], pts: [a, b, d], L: Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...b.map((x, i) => x - d[i]))) };
};
export const finas = ({ carroceria: c }) => c.triangulos.filter((t) => { const { n, L } = normal(c, t); return Math.hypot(...n) / 2 / (L * L) < LIMITE_DE_FACE_FINA; }).length;
/** O carro sem o acerto das faces finas (`solidoDoCarro`), que sai com as faces finas do desenho: o defeito plantado das conferências de face fina. */
export const semAcerto = (parametros = {}) => solidoDoCarro(parametrosDoCarro(parametros), { acertar: false });
/* as faces verticais oblíquas do canto, entre o para-choque e a linha do ombro */
export const obliquas = ({ carroceria: c, esqueleto: { corpo, A, paraChoques } }) => {
  const yDoOmbro = Math.max(...corpo.filter(([x]) => Math.abs(x - A.meiaLargura) < 1e-6).map(([, y]) => y));
  return c.triangulos.filter((t) => {
    const { n, pts } = normal(c, t);
    const angulo = (Math.atan2(Math.abs(n[0]), Math.abs(n[2])) * 180) / Math.PI;
    const pc = pts[0][2] > 0 ? paraChoques.dianteiro : paraChoques.traseiro;
    const ys = pts.map(([, y]) => y);
    return Math.abs(n[1]) < 0.01 * Math.hypot(...n) && angulo > 5 && angulo < 85 && Math.max(...ys) > pc.yAte + 0.5 && Math.min(...ys) < yDoOmbro - 0.5;
  }).length;
};
/* as faces da estufa atrás da linha da cabine com a caçamba: a cabine não passa por cima dela */
export const abaDaCabine = ({ carroceria: c, esqueleto }) => c.faces.filter((f) => f.intersecao === 'estufa' && f.triangulos.some((t) => c.triangulos[t].some((k) => c.vertices[k][2] < esqueleto.cacamba.zFrente - 0.01)));

/* a inclinação, em graus da vertical, das bordas da cabine de lado: as do para-brisa, da janela e da porta na frente, e as de trás */
const graus = ([z0, y0], [z1, y1]) => (Math.atan2(z0 - z1, y1 - y0) * 180) / Math.PI;
export function inclinacoes(s) {
  /* a borda mais comprida de cada lado do anel, fora as deitadas */
  const borda = (anel, frente) => {
    const meio = (Math.min(...anel.map(([z]) => z)) + Math.max(...anel.map(([z]) => z))) / 2;
    const lados = anel.map((q, i) => [q, anel[(i + 1) % anel.length]].sort((a, b) => a[1] - b[1])).filter(([a, b]) => b[1] - a[1] > 60 && ((a[0] + b[0]) / 2 > meio) === frente);
    return graus(...lados.sort((p, q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) - Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]))[0]);
  };
  const janela = s.vidros.janelaDianteiraEsq.projecoes.lado[0];
  const [joelho, alto, altoDeTras, fundoDeTras] = s.esqueleto.portas.dianteira.slice(-4);
  const parede = s.carroceria.faces.filter((f) => f.intersecao === 'estufa' && f.nomes.some((n) => /vidroTraseiro/.test(n))).flatMap((f) => f.triangulos.flatMap((t) => s.carroceria.triangulos[t].map((k) => s.carroceria.vertices[k])));
  const pe = parede.reduce((m, q) => (q[1] < m[1] ? q : m));
  const topo = parede.reduce((m, q) => (q[1] > m[1] ? q : m));
  return {
    frente: { paraBrisa: borda(s.vidros.paraBrisa.projecoes.lado[0], true), janela: borda(janela, true), porta: graus(joelho, alto) },
    tras: { parede: graus([pe[2], pe[1]], [topo[2], topo[1]]), janela: borda(janela, false), porta: graus(fundoDeTras, altoDeTras) },
  };
}
export const leque = (angulos) => Math.max(...Object.values(angulos)) - Math.min(...Object.values(angulos));

/** As posições de lado do esqueleto, em mm atrás da ponta do para-choque da frente; as alturas (`y`), do chão. */
export function posicoes({ esqueleto: E }) {
  const z = (v) => E.A.zFrente - v;
  return {
    rodaDaFrente: z(E.A.zD), rodaDeTras: z(E.A.zT), comecoDaPorta: z(E.portas.dianteira[0][0]), fimDaPorta: z(E.portas.dianteira.at(-1)[0]), peDoParaBrisa: z(E.basePB[0]), altoDoParaBrisa: z(E.topoD[0]),
    parede: z(E.baseTampa[0]), linhaDaCabine: z(E.cacamba?.linhaDaCabine[0][0] ?? 0), bordaDaTampa: z(E.deTras.bordaDaTampa?.[0] ?? 0), faceDeTras: z(E.deTras.altoDaFaceTraseira[0]),
    ...(E.janelas.traseira ? { fimDaJanelaNoAlto: z(E.janelas.traseira.reduce((m, q) => (q[1] > m[1] + 1 || (Math.abs(q[1] - m[1]) <= 1 && q[0] < m[0]) ? q : m))[0]), fimDaJanelaEmbaixo: z(Math.min(...E.janelas.traseira.map(([v]) => v))) } : {}),
    ...(E.portas.traseira ? Object.fromEntries(E.portas.traseira.slice(1, 6).flatMap(([v, y], k) => [[`zDaPortaDeTras${k}`, z(v)], [`yDaPortaDeTras${k}`, y]])) : {}),
    yBorda: E.corpo.at(-1)[1], yDoOmbro: E.corpo.at(-2)[1], yDaPorta: E.yAltoDaPorta, yDoArco: E.A.R + E.A.raioDoArco, yDoCapoNaPonta: E.daFrente.nariz[1],
  };
}
/** Os nomes das posições a mais de 12 mm do desenho. */
export const foraDe = (desenho) => (s) => { const p = posicoes(s); return Object.keys(desenho).filter((nome) => !(Math.abs(p[nome] - desenho[nome]) <= 12)); };
