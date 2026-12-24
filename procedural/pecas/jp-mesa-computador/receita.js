/* jp-mesa-computador — mesa de escritório com computador, papéis e gaveteiro.
 *
 * Tampo claro, pés de aço, monitor no fundo e teclado na frente, do lado de quem senta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 700, altura: 750 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  c('tampo', 'madeira-clara', -h, h, A - 30, A, 0, D, 6); c('painel', 'metal-claro', -h + 40, h - 40, 300, A - 30, 20, 40);
  c('peE', 'metal-escuro', -h, -h + 40, 0, A - 30, 20, D - 60); c('gaveteiro', 'metal-claro', h - 400, h - 40, 60, A - 30, 60, D - 80); c('peD', 'metal-escuro', h - 40, h, 0, A - 30, 20, D - 60);
  [0, 1, 2].forEach((i) => c(`gaveta${i}`, 'branco', h - 390, h - 50, 80 + i * 212, 280 + i * 212, D - 80, D - 66));
  c('peMonitor', 'metal-escuro', -170, 30, A, A + 90, 90, 190); c('monitor', 'metal-escuro', -330, 190, A + 90, A + 410, 120, 160, 8); c('tela', 'rotulo-azul', -305, 165, A + 115, A + 385, 160, 166); c('teclado', 'metal-escuro', -270, 130, A, A + 20, 330, 470); c('mouse', 'branco', 190, 250, A, A + 25, 370, 460);
  c('papeis', 'branco', 300, 540, A, A + 45, 150, 480); c('pasta', 'rotulo-amarelo', -560, -380, A, A + 230, 100, 330);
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
  [/^(tampo)$/, /^(pe[ED]|painel|gaveteiro|peMonitor|teclado|mouse|papeis|pasta)$/, 'assenta ou prende no tampo'],
  [/^(painel)$/, /^(pe[ED])$/, 'o painel liga os dois pés'],
  [/^(gaveteiro)$/, /^(gaveta\d|peD)$/, 'a gaveta corre no gaveteiro'],
  [/^(peMonitor)$/, /^(monitor)$/, 'o monitor prende no pé'],
  [/^(monitor)$/, /^(tela)$/, 'a tela encaixa no monitor'],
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
  meta: { nome: 'jp-mesa-computador', desc: 'mesa de escritório com computador, papéis e gaveteiro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-azul': { tipo: 'liso', cor: '#6F9FCB' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de escritório com computador, papéis e gaveteiro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
