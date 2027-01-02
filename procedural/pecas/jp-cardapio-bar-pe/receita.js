/* jp-cardapio-bar-pe — placa de cardápio de bar em pé, com moldura de madeira e caneca desenhada.
 *
 * Dois pés e moldura de madeira escura; a caneca e os pratos são manchas de cor, sem texto. Origem no centro do chão.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 500, profundidade: 320, altura: 1050 };

export function derivar(T) {
  const { largura: L, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2;
  [0, 1].forEach((i) => { c(`sapata${i}`, 'madeira-escura', i ? h - 50 : -h, i ? h : -h + 50, 0, 50, -160, 160, 8); c(`poste${i}`, 'madeira-escura', i ? h - 50 : -h, i ? h : -h + 50, 50, A, -20, 20); }); c('quadro', 'metal-escuro', -h + 50, h - 50, 200, A - 40, -12, 12); c('moldura', 'madeira-escura', -h + 50, h - 50, A - 40, A, -20, 20);
  c('chope', 'amarelo', -75, 45, 660, 850, 12, 18); c('espuma', 'branco', -85, 55, 850, 900, 12, 20); c('alcaCima', 'amarelo', 45, 100, 810, 835, 12, 17); c('alcaBaixo', 'amarelo', 45, 100, 700, 725, 12, 17); c('alcaLado', 'amarelo', 75, 100, 725, 810, 12, 17);
  [0, 1].forEach((i) => { c(`prato${i}`, ['rotulo-laranja', 'rotulo-vermelho'][i], -150, -60, 290 + i * 160, 380 + i * 160, 12, 17); c(`linha${i}`, 'branco', -30, 150, 325 + i * 160, 345 + i * 160, 12, 16); });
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
  [/^(sapata\d)$/, /^(poste\d)$/, 'o poste prende na sapata'],
  [/^(poste\d)$/, /^(quadro|moldura)$/, 'o quadro prende nos postes'],
  [/^(quadro)$/, /^(moldura|chope|espuma|alca\w+|prato\d|linha\d)$/, 'fica pintado no quadro'],
  [/^(chope)$/, /^(espuma|alca\w+)$/, 'a espuma e a alça tocam a caneca'],
  [/^(alcaLado)$/, /^(alcaCima|alcaBaixo)$/, 'as partes da alça se juntam'],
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
  meta: { nome: 'jp-cardapio-bar-pe', desc: 'placa de cardápio de bar em pé, com moldura de madeira e caneca desenhada' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'placa de cardápio de bar em pé, com moldura de madeira e caneca desenhada',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 500 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
