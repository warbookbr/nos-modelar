/* jp-baterias — estante baixa com baterias e carregador.
 *
 * Prateleiras de ferro com seis baterias e o carregador em cima. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1000, profundidade: 450, altura: 1250 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; [-h, h - 40].forEach((x, i) => [0, D - 40].forEach((z, k) => c(`pe${i}${k}`, 'metal-escuro', x, x + 40, 0, 1000, z, z + 40)));
  [120, 540, 960].forEach((y, i) => c(`tabua${i}`, 'metal-escuro', -h + 40, h - 40, y, y + 40, 0, D)); [160, 580].forEach((y, j) => [0, 1, 2].forEach((i) => { const x = -430 + i * 290; c(`bateria${j}${i}`, 'viatura-preto', x, x + 250, y, y + 180, 110, 320); c(`tampa${j}${i}`, ['posto-vermelho', 'posto-faixa', 'gab-azul'][(i + j) % 3], x, x + 250, y + 180, y + 205, 110, 320); [40, 180].forEach((d, k) => c(`polo${j}${i}${k}`, 'metal-claro', x + d, x + d + 30, y + 205, y + 235, 200, 230)); }));
  c('carregador', 'posto-vermelho', -260, 160, 1000, A, 90, 350, 14); c('visor', 'tela-noite', -220, -20, 1110, 1210, 350, 356); c('ponteiro', 'tela-verde', -200, -110, 1140, 1165, 356, 360); cil('botao', 'metal-claro', 'z', 35, 70, 1160, 350, 20, 10); c('cabo', 'borracha', 200, 380, 1000, 1030, 130, 300);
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
  [/^(pe\d\d)$/, /^(tabua\d)$/, 'a prateleira prende nos pés'],
  [/^(tabua\d)$/, /^(bateria\w+|carregador|cabo)$/, 'assenta na prateleira'],
  [/^(bateria\w+)$/, /^(tampa\w+)$/, 'a tampa fecha a bateria'],
  [/^(tampa\w+)$/, /^(polo\w+)$/, 'o polo sai da tampa'],
  [/^(carregador)$/, /^(visor|botao)$/, 'prende no carregador'],
  [/^(visor)$/, /^(ponteiro)$/, 'a luz acende no visor'],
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
  meta: { nome: 'jp-baterias', desc: 'estante baixa com baterias e carregador' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'tela-noite': { tipo: 'liso', cor: '#141C44' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'borracha': { tipo: 'liso', cor: '#2E2D33' },
    'posto-vermelho': { tipo: 'liso', cor: '#D9473A' },
    'posto-faixa': { tipo: 'liso', cor: '#F3B73B' },
    'viatura-preto': { tipo: 'liso', cor: '#2E3036' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'estante baixa com baterias e carregador',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1000 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
