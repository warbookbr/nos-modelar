/* jp-carro — carro compacto de quatro portas, alto e quadradinho.
 *
 * Desenho próprio. Frente em +z; origem no centro do chão. A lataria troca de cor pelo lote.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1480, profundidade: 3440, altura: 1590 };

export function derivar(T) {
  const { profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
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

  const w = 720, v = w - 40, eixos = [1130, -1130], gomos = [193, 148, 104, 76, 32, -13], volta = (r, z, gs) => gs.map((g) => [z + r * Math.cos(g * Math.PI / 180), 270 + r * Math.sin(g * Math.PI / 180)]);
  const quina = (ps, r) => ps.flatMap((p, i) => [ps[(i + ps.length - 1) % ps.length], ps[(i + 1) % ps.length]].map((q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * r / l, p[1] + (q[1] - p[1]) * r / l]; }));
  const arco = (z) => volta(310, z, gomos);
  chapa('corpo', 'tecido-azul', [[-1650, 900], [-1690, 840], [-1690, 270], [-1640, 200], ...arco(-1130), ...arco(1130), [1640, 200], [1690, 270], [1690, 690], [1650, 780], [1540, 845], [1080, 900]], -w, w, 'x');
  const P = [1080, 900], Q = [690, 1450], R = [-1580, 1450], S = [-1650, 900]; chapa('cabine', 'tecido-azul', [P, Q, [600, 1530], [-1500, 1530], R, S], -v, v, 'x'); chapa('teto', 'branco', [[600, 1530], [500, 1575], [300, A], [-1250, A], [-1430, 1575], [-1500, 1530]], -v + 30, v - 30, 'x');
  face('parabrisa', 'janela-carro', -v + 60, v - 60, P, Q, 50, 640, 0, 8); face('vidroTras', 'janela-carro', -v + 80, v - 80, R, S, 30, 400, 0, 8); [-440, 60].forEach((x, i) => face(`limpador${i}`, 'preto', x, x + 380, P, Q, 75, 90, 8, 14));
  [[-v - 8, -v, 'E'], [v, v + 8, 'D']].forEach(([a, b, k]) => [[[940, 955], [620, 1430], [-45, 1430], [-45, 955]], [[-115, 955], [-115, 1430], [-810, 1430], [-810, 955]], [[-880, 955], [-880, 1430], [-1480, 1430], [-1540, 955]]].forEach((ps, i) => chapa(`janela${k}${i}`, 'janela-carro', quina(ps, 45), a, b, 'x')));
  [[-w - 8, -w, -w - 4, -w, 'E'], [w, w + 8, w, w + 4, 'D']].forEach(([a, b, f0, f1, k]) => { c(`friso${k}`, 'metal-escuro', a, b, 330, 385, -760, 760); [760, -80, -845].forEach((z, i) => c(`fenda${k}${i}`, 'metal-escuro', f0, f1, i === 1 ? 385 : 600, 880, z - 5, z + 5)); [-50, -815].forEach((z, i) => c(`macaneta${k}${i}`, 'metal-claro', a, b, 780, 812, z, z + 140));
    eixos.forEach((z, i) => chapa(`paralama${k}${i}`, 'metal-escuro', [...volta(310, z, gomos), ...volta(355, z, [...gomos].reverse())], a, b, 'x')); });
  [[-w - 20, -w + 32, 'E'], [w - 32, w + 20, 'D']].forEach(([a, b, k]) => c(`retrovisor${k}`, 'metal-escuro', a, b, 965, 1075, 790, 860));
  eixos.forEach((z, i) => { [[-w + 10, -w + 180, 'E', -w + 2, -w + 10], [w - 180, w - 10, 'D', w - 10, w - 2]].forEach(([a, b, k, m0, m1]) => { chapa(`pneu${k}${i}`, 'borracha', roda(270 / Math.cos(Math.PI / 12), 270, z), a, b, 'x'); chapa(`calota${k}${i}`, 'branco', roda(165, 270, z, 10), m0, m1, 'x'); chapa(`cubo${k}${i}`, 'metal-claro', roda(60, 270, z, 6), m0 < 0 ? m0 - 8 : m1, m0 < 0 ? m0 : m1 + 8, 'x'); }); c(`eixo${i}`, 'metal-escuro', -w + 180, w - 180, 230, 310, z - 40, z + 40); c(`mola${i}`, 'metal-escuro', -70, 70, 310, 270 + 310 * Math.sin(104 * Math.PI / 180), z - 30, z + 30); });
  c('parachoqueF', 'branco', -w + 10, w - 10, 260, 410, 1690, 1714); c('parachoqueT', 'branco', -w + 10, w - 10, 260, 410, -1714, -1690); c('entrada', 'metal-escuro', -420, 420, 285, 325, 1714, 1718); c('placaF', 'rotulo-amarelo', -120, 120, 335, 395, 1714, D / 2); c('placaT', 'rotulo-amarelo', -140, 140, 480, 575, -1696, -1690);
  c('grade', 'metal-escuro', -330, 330, 535, 605, 1690, 1698); c('filete', 'metal-claro', -330, 330, 562, 578, 1698, 1704); c('puxador', 'metal-claro', -130, 130, 640, 670, -1702, -1690);
  [-500, 500].forEach((x, i) => { cil(`aro${i}`, 'metal-claro', 'z', 112, x, 565, 1690, 12, 10); cil(`farol${i}`, 'luz', 'z', 90, x, 565, 1702, 12, 10); c(`pisca${i}`, 'rotulo-laranja', x * 1.31 - 20, x * 1.31 + 20, 530, 600, 1690, 1700); c(`lanterna${i}`, 'posto-vermelho', x * 1.22 - 60, x * 1.22 + 60, 620, 830, -1704, -1690); c(`re${i}`, 'rotulo-laranja', x * 1.22 - 60, x * 1.22 + 60, 550, 620, -1704, -1690); });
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
  [/^(corpo)$/, /^(cabine|friso\w|fenda\w+|macaneta\w+|paralama\w+|parachoque\w|grade|aro\d|pisca\d|puxador|lanterna\d|re\d|mola\d|parabrisa|vidroTras|placaT)$/, 'prende na lataria do carro'],
  [/^(cabine)$/, /^(parabrisa|vidroTras|janela\w+|teto)$/, 'encaixa na cabine'],
  [/^(parabrisa)$/, /^(limpador\d)$/, 'o limpador descansa no vidro'],
  [/^(pneu\w+)$/, /^(calota\w+|eixo\d)$/, 'a calota e o eixo prendem na roda'],
  [/^(calota\w+)$/, /^(cubo\w+)$/, 'o miolo prende na calota'],
  [/^(eixo\d)$/, /^(mola\d)$/, 'a mola assenta no eixo'],
  [/^(friso\w)$/, /^(fenda\w+|paralama\w+)$/, 'a fenda da porta desce até o friso'],
  [/^(janela\w+)$/, /^(retrovisor\w)$/, 'o espelho fica junto da janela'],
  [/^(parachoqueF)$/, /^(entrada|placaF)$/, 'prende no para-choque da frente'],
  [/^(grade)$/, /^(filete)$/, 'o filete atravessa a grade'],
  [/^(aro\d)$/, /^(farol\d)$/, 'o farol encaixa no aro'],
  [/^(lanterna\d)$/, /^(re\d)$/, 'as luzes de trás ficam juntas'],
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
  meta: { nome: 'jp-carro', desc: 'carro compacto de quatro portas, alto e quadradinho' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'preto': { tipo: 'liso', cor: '#2E2C2B' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'luz': { tipo: 'liso', cor: '#FFE9B0' },
    'janela-carro': { tipo: 'liso', cor: '#3A4A5A' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'carro compacto de quatro portas, alto e quadradinho',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1480 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
