/* Chapas finas para detalhar peças sem geometria pesada (rascunho fora dos gates): cada chapa é um cubo na pose pedida, com a parte e o material dela.
 * `c` é o centro em mm (ou a base, com `base: true`, para girar em torno do pé), `d` as três medidas em mm, `rot` a lista de giros [eixo, graus] aplicados em torno do centro (ou do pé) antes de mover.
 * Convenção do núcleo: eixo x: y' = y cos − z sen; eixo y: x' = x cos + z sen; eixo z: x' = x cos − y sen. */
export const m = (mm) => mm / 1000;

export function criador(inicio = 60000) {
  let id = inicio; const P = [];
  const chapa = ({ nome, mat, c, d, rot = [], base = false }) => {
    const i = id++; const sel = { origem: { op: 'cubo', id: i } };
    P.push(['cubo', { origemId: i, larg: m(d[0]), alt: m(d[1]), prof: m(d[2]), em: [0, base ? 0 : -m(d[1] / 2), 0] }]);
    for (const [eixo, graus] of rot) if (graus) P.push(['rotaciona', { eixo, graus, pivo: [0, 0, 0], sel }]);
    P.push(['transladar', { d: c.map(m), sel }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: mat }]);
  };
  /* tufo de mato: cone de lados baixos, com a base em `c` */
  const cone = ({ nome, mat, c, r, h, lados = 4 }) => {
    const i = id++; const sel = { origem: { op: 'lathe', id: i } };
    P.push(['lathe', { origemId: i, perfil: [[0, 0], [m(r), 0], [0, m(h)]], lados, segmentosArco: 1, em: c.map(m) }]);
    P.push(['parte', { nome, sel }], ['material', { sel, usa: mat }], ['liso', { sel, angulo: 70 }]);
  };
  return { P, chapa, cone };
}

export function prng(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Plano de uma água de telhado de duas águas com a cumeeira ao longo de x: `lado` +1 é a água de +z, -1 a de -z. s é a distância ao longo da água a partir do beiral, em mm. */
export function agua({ hz, yBeiral, yCume }) {
  const a = Math.atan2(yCume - yBeiral, hz); const ca = Math.cos(a); const sa = Math.sin(a);
  return {
    alfa: (a * 180) / Math.PI, comprimento: hz / ca,
    ponto: (lado, s, lift = 0) => [0, yBeiral + s * sa + lift * ca, lado * (hz - s * ca + lift * sa)],
    /* chapa sobre a água: centro em x, s ao longo da água, medidas (largura em x, espessura, comprimento ao longo da água), giro no plano da água */
    sobre: (cr, lado, x, s, d, rotPlano = 0, lift = 0, extra = {}) => {
      const p = [0, yBeiral + s * sa + (d[1] / 2 + lift) * ca, lado * (hz - s * ca + (d[1] / 2 + lift) * sa)];
      cr.chapa({ c: [x, p[1], p[2]], d, rot: [['y', rotPlano], ['x', lado * (a * 180) / Math.PI + (extra.tilt || 0)]], ...extra.o });
    },
  };
}
