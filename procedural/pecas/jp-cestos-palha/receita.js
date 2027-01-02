/* jp-cestos-palha — três cestos redondos de palha com batata, cebola e cenoura, em alturas diferentes.
 *
 * Dois no estrado e um sobre um caixote. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1140, profundidade: 460, altura: 620 };

export function derivar(T) {
  const { largura: L } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const cesto = (n, x, y, cor) => {
    cil(`fundo${n}`, 'papelao', 'y', 165, x, y, 0, 190, 10); cil(`aro${n}`, 'madeira', 'y', 185, x, y + 190, 0, 34, 10);
    [[-75, -70], [70, -78], [-90, 45], [85, 40], [0, 85], [0, 0]].forEach(([dx, dz], k) => c(`legume${n}x${k}`, cor, x + dx - 42, x + dx + 42, y + 224, y + 290 + (k === 5 ? 36 : 0), dz - 38, dz + 38, 22));
  };
  c('estrado', 'madeira', -L / 2, L / 2, 0, 40, -200, 210); c('caixote', 'madeira-clara', -190, 190, 40, 280, -190, 190); [0, 1].forEach((i) => c(`ripa${i}`, 'madeira', -190, 190, 70 + i * 110, 140 + i * 110, 190, 204));
  cesto(0, 0, 280, 'rotulo-laranja'); cesto(1, -385, 40, 'rotulo-marrom'); cesto(2, 385, 40, 'rotulo-creme');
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
  [/^(estrado)$/, /^(caixote|fundo\d)$/, 'fica apoiado no estrado'],
  [/^(caixote)$/, /^(ripa\d|fundo\d|aro\d)$/, 'o cesto fica apoiado no caixote'],
  [/^(fundo\d)$/, /^(aro\d)$/, 'o aro fecha a boca do cesto'],
  [/^(aro\d)$/, /^(legume\w+)$/, 'os legumes enchem o cesto'],
  [/^(legume\w+)$/, /^(legume\w+)$/, 'os legumes ficam amontoados'],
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
  meta: { nome: 'jp-cestos-palha', desc: 'três cestos redondos de palha com batata, cebola e cenoura, em alturas diferentes' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
    'rotulo-marrom': { tipo: 'liso', cor: '#A67C5E' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'três cestos redondos de palha com batata, cebola e cenoura, em alturas diferentes',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1140 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
