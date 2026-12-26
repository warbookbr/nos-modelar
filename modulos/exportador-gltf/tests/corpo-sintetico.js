/* corpo-sintetico.js — o corpo de prova da pele e dos clipes: um humanoide de 22 ossos (a `raiz` sem malha e 21 com um tubo
   cada), em repouso com os braços a 45 graus, frente em +Z e lado esquerdo (.E) em +X; um clipe que repete e um que não.
   Tudo gerado por código, sem acaso. O primeiro anel de cada tubo pesa meio a meio com o osso pai (2 influências no máximo). */
const arredonda = (v) => Math.round(v * 1e6) / 1e6 + 0;
const S = Math.SQRT1_2;

/* nome, pai, pivô, ponta do tubo, raio */
const LADO_ESQUERDO = [
  ['ombro', 'peito', [0.04, 1.43, 0], [0.18, 1.43, 0], 0.045],
  ['braco', 'ombro', [0.18, 1.43, 0], [0.18 + 0.28 * S, 1.43 - 0.28 * S, 0], 0.05],
  ['antebraco', 'braco', [0.18 + 0.28 * S, 1.43 - 0.28 * S, 0], [0.18 + 0.54 * S, 1.43 - 0.54 * S, 0], 0.04],
  ['mao', 'antebraco', [0.18 + 0.54 * S, 1.43 - 0.54 * S, 0], [0.18 + 0.66 * S, 1.43 - 0.66 * S, 0], 0.035],
  ['coxa', 'quadril', [0.1, 0.93, 0], [0.1, 0.5, 0], 0.075],
  ['canela', 'coxa', [0.1, 0.5, 0], [0.1, 0.09, 0], 0.055],
  ['pe', 'canela', [0.1, 0.09, 0], [0.1, 0.03, 0.12], 0.04],
  ['ponta-do-pe', 'pe', [0.1, 0.03, 0.12], [0.1, 0.03, 0.2], 0.028],
];
const TRONCO = [
  ['quadril', 'raiz', [0, 0.95, 0], [0, 1.07, 0], 0.13],
  ['coluna', 'quadril', [0, 1.07, 0], [0, 1.22, 0], 0.12],
  ['peito', 'coluna', [0, 1.22, 0], [0, 1.48, 0], 0.14],
  ['pescoco', 'peito', [0, 1.48, 0], [0, 1.57, 0], 0.045],
  ['cabeca', 'pescoco', [0, 1.57, 0], [0, 1.8, 0], 0.1],
];
const espelhar = (p) => [p[0] ? -p[0] : 0, p[1], p[2]];
const membros = ['E', 'D'].flatMap((lado) => LADO_ESQUERDO.map(([nome, pai, pivo, ponta, raio]) => {
  const doLado = (n) => (['quadril', 'peito'].includes(n) ? n : `${n}.${lado}`);
  const p = (v) => (lado === 'E' ? v : espelhar(v));
  return { nome: `${nome}.${lado}`, pai: doLado(pai), pivo: p(pivo).map(arredonda), ponta: p(ponta).map(arredonda), raio, parte: 'membros', par: `${nome}.${lado === 'E' ? 'D' : 'E'}` };
}));
const TUBOS = [...TRONCO.map(([nome, pai, pivo, ponta, raio]) => ({ nome, pai, pivo, ponta, raio, parte: 'tronco' })), ...membros];

export const ESQUELETO = {
  formato: 'modelar.esqueleto@1',
  id: 'corpo-sintetico',
  ossos: [{ nome: 'raiz', pai: null, pivo: [0, 0, 0] }, ...TUBOS.map(({ nome, pai, pivo, par }) => ({ nome, pai, pivo, ...(par ? { par } : {}) }))],
  cadeias: Object.fromEntries(['E', 'D'].map((l) => [`perna.${l}`, { ossos: [`coxa.${l}`, `canela.${l}`, `pe.${l}`] }])),
  apoios: Object.fromEntries(['E', 'D'].map((l) => [`pe.${l}`, { cadeia: `perna.${l}`, pontos: { calcanhar: [0, 0, 0] } }])),
};

/* lados e anéis de cada tubo: cada um dá 2 * lados * aneis - 4 triângulos, em 21 tubos */
export const NIVEIS = Object.freeze({ 1500: { lados: 6, aneis: 6 }, 5000: { lados: 12, aneis: 10 } });

const unitario = (v) => { const m = Math.hypot(...v); return v.map((c) => c / m); };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function corpoSintetico(nivel = 1500) {
  const { lados, aneis } = NIVEIS[nivel];
  const V = new Map(); const F = new Map(); const pesos = new Map();
  const face = (vs, parte) => F.set(F.size, { id: F.size, vs, parte });
  for (const t of TUBOS) {
    const d = unitario(t.ponta.map((c, k) => c - t.pivo[k]));
    const u = unitario(cruz(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
    const w = cruz(d, u);
    const inicio = V.size;
    for (let a = 0; a < aneis; a += 1) {
      for (let i = 0; i < lados; i += 1) {
        const ang = (2 * Math.PI * i) / lados;
        const id = V.size;
        V.set(id, [0, 1, 2].map((k) => arredonda(t.pivo[k] + ((t.ponta[k] - t.pivo[k]) * a) / (aneis - 1) + t.raio * (Math.cos(ang) * u[k] + Math.sin(ang) * w[k]))));
        /* o quadril não divide peso com a raiz, que fica parada enquanto ele anda */
        pesos.set(id, new Map(a === 0 && t.pai !== 'raiz' ? [[t.nome, 0.5], [t.pai, 0.5]] : [[t.nome, 1]]));
      }
    }
    const v = (a, i) => inicio + a * lados + (i % lados);
    for (let a = 0; a + 1 < aneis; a += 1) for (let i = 0; i < lados; i += 1) face([v(a, i), v(a, i + 1), v(a + 1, i + 1), v(a + 1, i)], t.parte);
    face(Array.from({ length: lados }, (_, i) => v(0, lados - 1 - i)), t.parte);
    face(Array.from({ length: lados }, (_, i) => v(aneis - 1, i)), t.parte);
  }
  const esqueleto = { ...ESQUELETO, idx: new Map(ESQUELETO.ossos.map((o, i) => [o.nome, i])) };
  return { V, F, pesos, esqueleto };
}

/* quaternion de um giro de `graus` em torno do eixo 0 (x), 1 (y) ou 2 (z) */
const giro = (eixo, graus) => {
  const meio = (graus * Math.PI) / 360;
  const q = [0, 0, 0, arredonda(Math.cos(meio))];
  q[eixo] = arredonda(Math.sin(meio));
  return q;
};
const canal = (osso, caminho, tempos, valores, interpolacao = 'linear') => ({ osso, caminho, interpolacao, tempos, valores });

function andando() {
  const passos = 12;
  const tempos = Array.from({ length: passos + 1 }, (_, i) => arredonda(i * 0.1));
  /* o último quadro repete o primeiro: a fase é i módulo o número de passos */
  const amostrar = (f) => tempos.map((_, i) => f((2 * Math.PI * (i % passos)) / passos));
  const lados = [['E', 0], ['D', Math.PI]];
  return {
    formato: 'modelar.clipe@1', id: 'andando', esqueleto: ESQUELETO.id, duracao: tempos[passos], repete: true,
    velocidade: [0, 0, 1], fase: { 'pe.E': 0, 'pe.D': 0.5 },
    canais: [
      canal('quadril', 'translacao', tempos, amostrar((a) => [arredonda(0.02 * Math.sin(a)), arredonda(0.015 * Math.cos(2 * a)), 0])),
      ...lados.flatMap(([l, fase]) => [
        canal(`coxa.${l}`, 'rotacao', tempos, amostrar((a) => giro(0, -28 * Math.cos(a + fase)))),
        canal(`canela.${l}`, 'rotacao', tempos, amostrar((a) => giro(0, 25 - 25 * Math.cos(a + fase + 1)))),
        canal(`pe.${l}`, 'rotacao', tempos, amostrar((a) => giro(0, 10 * Math.sin(a + fase)))),
        canal(`braco.${l}`, 'rotacao', tempos, amostrar((a) => giro(0, 20 * Math.cos(a + fase)))),
      ]),
      canal('peito', 'rotacao', tempos, amostrar((a) => giro(1, 6 * Math.sin(a)))),
    ],
    contatos: [{ apoio: 'pe.E', ponto: 'calcanhar', de: 0, ate: 0.72, arrasta: false }],
    eventos: [{ nome: 'passo', tempo: 0 }, { nome: 'passo', tempo: 0.6 }],
    comanda: null, saiDe: null, voltaA: null, deslocamento: [],
  };
}

function golpe() {
  const t = [0, 0.35, 0.6, 0.9];
  return {
    formato: 'modelar.clipe@1', id: 'golpe', esqueleto: ESQUELETO.id, duracao: 0.9, repete: false,
    velocidade: [0, 0, 0], fase: {},
    canais: [
      canal('quadril', 'translacao', t, [[0, 0, 0], [0, -0.03, -0.04], [0, -0.05, 0.12], [0, 0, 0.08]]),
      canal('peito', 'rotacao', t, [giro(1, 0), giro(1, -30), giro(1, 25), giro(1, 5)]),
      canal('braco.D', 'rotacao', t, [giro(0, 0), giro(0, -120), giro(0, -40), giro(0, 0)]),
      canal('antebraco.D', 'rotacao', t, [giro(2, 0), giro(2, -60), giro(2, -10), giro(2, -5)]),
      canal('mao.D', 'rotacao', t, [giro(1, 0), giro(1, 45), giro(1, -45), giro(1, 0)], 'degrau'),
    ],
    contatos: [], eventos: [{ nome: 'acerto', tempo: 0.55 }], comanda: ['braco.D', 'peito', 'quadril'], saiDe: null, voltaA: null,
    deslocamento: [[0, [0, 0, 0]], [0.9, [0, 0, 0.1]]],
  };
}

export const clipesSinteticos = () => [andando(), golpe()];
