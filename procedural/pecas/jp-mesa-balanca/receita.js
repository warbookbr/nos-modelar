/* jp-mesa-balanca — mesa de madeira com balança de feira, sacos de papel e rolo de barbante.
 *
 * Balança verde de mostrador redondo com prato claro. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 900, profundidade: 500, altura: 1330 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  [0, 1, 2, 3].forEach((i) => { const x = i % 2 ? h - 60 : -h, z = i > 1 ? D - 60 : 0; c(`pe${i}`, 'madeira', x, x + 60, 0, 780, z, z + 60); });
  c('prateleira', 'madeira-clara', -h + 60, h - 60, 220, 250, 0, D); c('tampo', 'madeira-clara', -h, h, 780, 825, 0, D);
  c('caixaA', 'papelao', -360, -30, 250, 480, 60, 430); c('caixaB', 'rotulo-verde', 30, 330, 250, 420, 80, 420);
  c('corpo', 'tecido-verde', -330, -70, 825, 1000, 150, 350); c('torre', 'tecido-verde', -290, -110, 1000, 1240, 180, 320); cil('mostrador', 'branco', 'z', 78, -200, 1130, 320, 14, 12); c('ponteiro', 'tecido-vermelho', -205, -195, 1130, 1190, 334, 340);
  c('haste', 'metal-claro', -215, -185, 1240, 1275, 235, 265); cil('prato', 'metal-claro', 'y', 190, -200, 1275, 250, 40, 12);
  [0, 1, 2].forEach((i) => c(`saco${i}`, i % 2 ? 'rotulo-creme' : 'papelao', 40, 230, 825 + i * 26, 851 + i * 26, 130, 400)); cil('barbante', 'rotulo-creme', 'y', 55, 340, 825, 260, 95, 10);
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
  [/^(pe\d)$/, /^(prateleira|tampo)$/, 'o tampo e a prateleira prendem nos pés'],
  [/^(prateleira)$/, /^(caixa\w)$/, 'fica apoiada na prateleira'],
  [/^(tampo)$/, /^(corpo|saco\d|barbante)$/, 'fica apoiado no tampo'],
  [/^(corpo)$/, /^(torre)$/, 'a torre sobe do corpo da balança'],
  [/^(torre)$/, /^(mostrador|haste)$/, 'prende na torre da balança'],
  [/^(mostrador)$/, /^(ponteiro)$/, 'o ponteiro gira no mostrador'],
  [/^(haste)$/, /^(prato)$/, 'o prato assenta na haste'],
  [/^(saco\d)$/, /^(saco\d)$/, 'os sacos ficam empilhados'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-mesa-balanca', desc: 'mesa de madeira com balança de feira, sacos de papel e rolo de barbante' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'papelao': { tipo: 'liso', cor: '#C39A66' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de madeira com balança de feira, sacos de papel e rolo de barbante',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
