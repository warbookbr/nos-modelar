/* jp-armaduras-de-treino — dois conjuntos de proteção de treino em suportes.
 *
 * Máscara com grade, peitoral e luvas em cavaletes. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 500, altura: 1700 };

export function derivar(T) {
  const {  } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  c('ligacao', 'madeira-escura', -190, 190, 0, 50, 230, 290); [-450, 450].forEach((x, i) => { c(`base${i}`, 'madeira-escura', x - 260, x + 260, 0, 50, 60, 460); c(`poste${i}`, 'madeira-escura', x - 30, x + 30, 50, 620, 220, 280); c(`saia${i}`, 'policia-azul', x - 210, x + 210, 620, 820, 150, 350, 14); c(`peito${i}`, 'viatura-preto', x - 230, x + 230, 820, 1250, 130, 370, 40); c(`frente${i}`, 'gab-vermelho', x - 150, x + 150, 900, 1180, 370, 380); c(`pescoco${i}`, 'madeira-escura', x - 40, x + 40, 1250, 1320, 210, 290); c(`mascara${i}`, 'policia-azul', x - 150, x + 150, 1320, 1690, 110, 370, 50); c(`fundo${i}`, 'viatura-preto', x - 95, x + 95, 1380, 1640, 370, 374); for (let k = 0; k < 5; k++) c(`grade${i}${k}`, 'metal-claro', x - 95, x + 95, 1395 + k * 50, 1410 + k * 50, 374, 386); [-1, 1].forEach((s, k) => c(`luva${i}${k}`, 'policia-azul', s > 0 ? x + 230 : x - 340, s > 0 ? x + 340 : x - 230, 850, 1080, 170, 330, 24)); });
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
  [/^(base\d)$/, /^(ligacao)$/, 'a travessa une as duas bases'],
  [/^(base\d)$/, /^(poste\d)$/, 'o poste sai da base'],
  [/^(poste\d)$/, /^(saia\d)$/, 'a proteção descansa no poste'],
  [/^(peito\d)$/, /^(saia\d|frente\d|pescoco\d|luva\w+)$/, 'prende no peitoral'],
  [/^(mascara\d)$/, /^(pescoco\d|fundo\d)$/, 'a máscara descansa no suporte'],
  [/^(fundo\d)$/, /^(grade\w+)$/, 'a grade fecha a máscara'],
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
  meta: { nome: 'jp-armaduras-de-treino', desc: 'dois conjuntos de proteção de treino em suportes' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'viatura-preto': { tipo: 'liso', cor: '#2E3036' },
    'policia-azul': { tipo: 'liso', cor: '#2B3F63' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'dois conjuntos de proteção de treino em suportes',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
