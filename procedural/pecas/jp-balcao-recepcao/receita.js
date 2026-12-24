/* jp-balcao-recepcao — balcão alto de recepção com tampo de madeira, monitor e campainha.
 *
 * Frente de madeira escura com ripas claras e tampo largo. A frente do balcão é o lado de quem chega.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1900, profundidade: 600, altura: 1100 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('rodape', 'metal-escuro', -h + 40, h - 40, 0, 90, 60, D - 60); c('corpo', 'madeira', -h + 20, h - 20, 90, A - 50, 40, D - 40);
  for (let i = 0; i < 9; i++) c(`ripa${i}`, 'madeira-clara', -h + 60 + i * 208, -h + 176 + i * 208, 130, A - 90, D - 40, D - 22);
  c('tampo', 'madeira-escura', -h, h, A - 50, A, 0, D, 10);
  c('peMonitor', 'metal-escuro', 340, 480, A, A + 70, 110, 190); c('monitor', 'metal-escuro', 180, 640, A + 70, A + 350, 130, 165, 8); c('tela', 'rotulo-azul', 205, 615, A + 95, A + 325, 122, 130);
  cil('campainha', 'amarelo', 'y', 45, -250, A, 400, 45, 10); c('livro', 'rotulo-creme', -700, -400, A, A + 22, 180, 400); c('vasinho', 'branco', -860, -760, A, A + 90, 300, 400, 10); c('planta', 'tecido-verde', -890, -730, A + 90, A + 250, 270, 430, 40);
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
  [/^(rodape)$/, /^(corpo)$/, 'o corpo assenta no rodapé'],
  [/^(corpo)$/, /^(ripa\d|tampo)$/, 'prende no corpo do balcão'],
  [/^(tampo)$/, /^(peMonitor|campainha|livro|vasinho)$/, 'assenta no tampo'],
  [/^(monitor)$/, /^(peMonitor|tela)$/, 'o monitor prende no pé'],
  [/^(vasinho)$/, /^(planta)$/, 'a planta sai do vaso'],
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
  meta: { nome: 'jp-balcao-recepcao', desc: 'balcão alto de recepção com tampo de madeira, monitor e campainha' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-verde': { tipo: 'liso', cor: '#7C9A6A' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
    'rotulo-creme': { tipo: 'liso', cor: '#F6EDD8' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'balcão alto de recepção com tampo de madeira, monitor e campainha',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1900 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
