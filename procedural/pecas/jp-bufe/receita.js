/* jp-bufe — bufê de café da manhã com cúpulas, frutas e garrafas.
 *
 * Móvel de madeira com toalha creme, duas cúpulas de aço e uma travessa de frutas.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1200, profundidade: 600, altura: 900 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2;
  c('rodape', 'metal-escuro', -h + 30, h - 30, 0, 80, 0, D - 50); c('corpo', 'madeira', -h, h, 80, A - 40, 0, D - 20); [0, 1, 2].forEach((i) => c(`porta${i}`, 'madeira-clara', -h + 20 + i * 390, -h + 400 + i * 390, 110, A - 70, D - 20, D - 4, 6));
  c('tampo', 'tecido-creme', -h, h, A - 40, A, 0, D);
  [-420, -120].forEach((x, i) => { cil(`prato${i}`, 'branco', 'y', 135, x, A, 330, 20, 12); cil(`cupula${i}`, 'metal-claro', 'y', 115, x, A + 20, 330, 110, 12); cil(`pomo${i}`, 'metal-escuro', 'y', 18, x, A + 130, 330, 25, 6); });
  c('travessa', 'branco', 60, 340, A, A + 30, 200, 460, 6); [[120, 'rotulo-laranja'], [200, 'rotulo-vermelho'], [280, 'rotulo-amarelo']].forEach(([x, k], i) => c(`fruta${i}`, k, x - 36, x + 36, A + 30, A + 100, 290, 362, 20));
  ['rotulo-laranja', 'branco'].forEach((k, i) => cil(`jarra${i}`, k, 'y', 48, 440 + i * 105, A, 200, 220, 10));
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
  [/^(corpo)$/, /^(porta\d|tampo)$/, 'prende no corpo do móvel'],
  [/^(tampo)$/, /^(prato\d|travessa|jarra\d)$/, 'assenta na toalha'],
  [/^(prato\d)$/, /^(cupula\d)$/, 'a cúpula cobre o prato'],
  [/^(cupula\d)$/, /^(pomo\d)$/, 'o pomo sai da cúpula'],
  [/^(travessa)$/, /^(fruta\d)$/, 'a fruta fica na travessa'],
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
  meta: { nome: 'jp-bufe', desc: 'bufê de café da manhã com cúpulas, frutas e garrafas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-creme': { tipo: 'liso', cor: '#E8DCC0' },
    'rotulo-vermelho': { tipo: 'liso', cor: '#D2685A' },
    'rotulo-laranja': { tipo: 'liso', cor: '#E39C5A' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bufê de café da manhã com cúpulas, frutas e garrafas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
