/* jp-carreteis — armação com carretéis de corda, corrente e fio para vender por metro.
 *
 * Três varas com quatro carretéis cada. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1300, profundidade: 440, altura: 1600 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, cores = ['tecido-vermelho', 'papelao', 'metal-claro', 'rotulo-azul', 'amarelo', 'rotulo-verde', 'branco'];
  [0, 1].forEach((i) => { const x = i ? h - 40 : -h; c(`sapata${i}`, 'metal-escuro', x, x + 40, 0, 50, 0, D); c(`poste${i}`, 'metal-escuro', x, x + 40, 50, A, 180, 260); }); c('topo', 'metal-escuro', -h + 40, h - 40, A - 50, A, 180, 260);
  [260, 760, 1240].forEach((y, j) => {
    const r = [195, 175, 150][j];
    for (let i = 0; i < 4; i++) {
      const x = -590 + i * 298, larg = 286;
      cil(`discoA${j}x${i}`, 'madeira', 'x', r, x, y, 220, 18, 8); cil(`rolo${j}x${i}`, cores[(i * 2 + j * 3) % 7], 'x', r - 38, x + 18, y, 220, larg - 36, 8); cil(`discoB${j}x${i}`, 'madeira', 'x', r, x + larg - 18, y, 220, 18, 8);
      if (i < 3) cil(`vara${j}x${i}`, 'metal-claro', 'x', 16, x + larg, y, 220, 12, 6);
    }
    cil(`pontaA${j}`, 'metal-claro', 'x', 16, -h + 40, y, 220, 20, 6); cil(`pontaB${j}`, 'metal-claro', 'x', 16, 590, y, 220, 20, 6);
  });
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
  : `caixa de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(sapata\d)$/, /^(poste\d)$/, 'o poste sobe da sapata'],
  [/^(poste\d)$/, /^(topo|ponta\w+)$/, 'a vara e o topo prendem no poste'],
  [/^(disco\w+)$/, /^(rolo\w+|vara\w+|ponta\w+)$/, 'o carretel gira na vara'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'x' ? [[x, x + s.altura], [y - r, y + r], [z - r, z + r]] : s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && sobra.some((s) => s < 0.01);
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-carreteis', desc: 'armação com carretéis de corda, corrente e fio para vender por metro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armação com carretéis de corda, corrente e fio para vender por metro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1300 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
