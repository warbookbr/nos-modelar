/* jp-ambulancia — ambulância branca com faixa e luzes vermelhas.
 *
 * Furgão alto, desenho próprio, sem marca. Frente em +z. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1840, profundidade: 4840, altura: 2450 };

export function derivar(T) {
  const { profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const face = (id, mat, x0, x1, P, Q, a, b, e0, e1) => {
    const [dz, dy] = [Q[0] - P[0], Q[1] - P[1]], l = Math.hypot(dz, dy), em = (t, e) => [P[0] + (dz * t + dy * e) / l, P[1] + (dy * t - dz * e) / l];
    chapa(id, mat, [em(a, e0), em(a, e1), em(b, e1), em(b, e0)], x0, x1, 'x');
  };
  const roda = (r, y, z, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) * 2 * Math.PI / n; return [z + r * Math.cos(a), y + r * Math.sin(a)]; });

  const w = 900, f = 2380, arco = (z) => [200, 160, 125, 97, 83, 55, 20, -20].map((g) => [z + 400 * Math.cos(g * Math.PI / 180), Math.max(260, 360 + 390 * Math.sin(g * Math.PI / 180))]);
  const P = [2050, 1150], Q = [1560, 2200]; chapa('corpo', 'mod-branco', [[-f, 2200], [-f, 260], ...arco(-1500), ...arco(1500), [f, 260], [f, 900], [2300, 1060], P, Q], -w, w, 'x'); face('parabrisa', 'janela-carro', -w + 90, w - 90, P, Q, 60, 1080, 0, 8);
  [[-w - 8, -w, 'E'], [w, w + 8, 'D']].forEach(([a, b, k]) => { chapa(`janela${k}`, 'janela-carro', [[1880, 1250], [1520, 2030], [900, 2030], [900, 1250]], a, b, 'x'); c(`faixa${k}`, 'posto-vermelho', a, b, 960, 1120, -f + 20, 2200); c(`vidro${k}`, 'janela-carro', a, b, 1500, 1950, -1700, -700); chapa(`cruz${k}`, 'cruz', [[-120, 1290], [40, 1290], [40, 1450], [200, 1450], [200, 1610], [40, 1610], [40, 1770], [-120, 1770], [-120, 1610], [-280, 1610], [-280, 1450], [-120, 1450]], a, b, 'x'); });
  [1500, -1500].forEach((z, i) => { [[-w + 10, -w + 230, 'E', -w + 2, -w + 10], [w - 230, w - 10, 'D', w - 10, w - 2]].forEach(([a, b, k, m0, m1]) => { chapa(`pneu${k}${i}`, 'borracha', roda(350, 350 * Math.cos(Math.PI / 12), z), a, b, 'x'); chapa(`calota${k}${i}`, 'mod-aco', roda(190, 350 * Math.cos(Math.PI / 12), z, 10), m0, m1, 'x'); }); c(`eixo${i}`, 'mod-grafite', -w + 230, w - 230, 300, 380, z - 40, z + 40); c(`mola${i}`, 'mod-grafite', -70, 70, 380, 360 + 390 * Math.sin(97 * Math.PI / 180), z - 30, z + 30); });
  c('parachoque', 'mod-cinza', -w + 20, w - 20, 300, 480, f, 2420, 12); c('grade', 'mod-grafite', -380, 380, 600, 780, f, f + 10); [-640, 640].forEach((x, i) => { c(`farol${i}`, 'branco', x - 160, x + 160, 600, 780, f, f + 12); c(`lanterna${i}`, 'posto-vermelho', x + (i ? 80 : -220), x + (i ? 220 : -80), 700, 1100, -f - 12, -f); }); c('portaT', 'mod-cinza', -10, 10, 320, 2100, -f - 10, -f); [-480, 480].forEach((x, i) => c(`vidroT${i}`, 'janela-carro', x - 300, x + 300, 1400, 1950, -f - 8, -f));
  [[-820, -260], [260, 820]].forEach(([a, b], i) => c(`giro${i}`, 'tela-vermelho', a, b, 2200, 2360, 1200, 1420, 20)); c('barra', 'mod-aco', -260, 260, 2200, 2300, 1220, 1400); c('giroT', 'tela-vermelho', -300, 300, 2200, 2320, -2300, -2140, 18);
  return lista;
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((s, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (s.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: s.eixo, raio: m(s.raio), altura: m(s.altura), lados: s.lados, em: s.em.map(m) }]);
    } else if (s.perfil) {
      op = 'lathe';
      passos.push([op, { origemId: id, lados: s.lados, perfil: s.perfil.map((p) => p.map(m)), em: [m(s.x), 0, m(s.z)] }]);
    } else if (s.pontos) {
      op = 'extrusao';
      const deitada = s.eixo === 'y', deLado = s.eixo === 'x';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deLado ? s.x1 - s.x0 : deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => deLado ? [m(-v), m(u)] : [m(u), m(deitada ? v : -v)]), em: deLado ? [m(s.x0), 0, 0] : deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
    } else {
      const caixa = { origemId: id, larg: m(s.x1 - s.x0), alt: m(s.y1 - s.y0), prof: m(s.z1 - s.z0), em: [m((s.x0 + s.x1) / 2), m(s.y0), m((s.z0 + s.z1) / 2)] };
      if (s.chanfro) { op = 'chamferBox'; caixa.chanfro = m(s.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = s.raio ? { alias: s.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: s.nome, sel }], ['material', { sel, usa: s.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((s, i) => [s, i + 1]).filter(([s]) => s.raio)
  .map(([s, id]) => [s.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (s) => s.raio
  ? `cilindro de ${s.material}, raio ${Math.round(s.raio)} e comprimento ${Math.round(s.altura)} mm`
  : `${s.perfil ? 'torneado' : s.pontos ? 'contorno recortado' : 'caixa'} de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(corpo)$/, /^(parabrisa|janela\w|faixa\w|vidro\w+|cruz\w|mola\d|parachoque|grade|farol\d|lanterna\d|portaT|giro\w|barra)$/, 'prende na lataria da ambulância'],
  [/^(pneu\w+)$/, /^(calota\w+|eixo\d)$/, 'a calota e o eixo prendem na roda'],
  [/^(eixo\d)$/, /^(mola\d)$/, 'a mola assenta no eixo'],
  [/^(barra)$/, /^(giro\d)$/, 'a barra liga as duas luzes'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b, curva) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && (curva || sobra.some((s) => s < 0.01));
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b, a.pontos || b.pontos || a.perfil || b.perfil) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-ambulancia', desc: 'ambulância branca com faixa e luzes vermelhas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-cinza': { tipo: 'liso', cor: '#B4BCC2' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'cruz': { tipo: 'liso', cor: '#2F9E7A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'ambulância branca com faixa e luzes vermelhas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1840 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
