/* jp-armario-de-armas — armário de aço com espingardas em pé atrás da grade.
 *
 * Quatro espingardas, gaveta de munição e grade de ferro. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1600, profundidade: 500, altura: 2000 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = L / 2; c('fundo', 'policia-azul', -h, h, 0, A, 0, 40); [[-h, -h + 50], [h - 50, h]].forEach(([a, b], i) => c(`lado${i}`, 'policia-azul', a, b, 0, A, 40, D - 30)); c('topo', 'policia-azul', -h + 50, h - 50, A - 60, A, 40, D - 30); c('caixa', 'policia-azul', -h + 50, h - 50, 0, 420, 40, D - 30); [-1, 1].forEach((s, i) => { c(`gaveta${i}`, 'cela', s < 0 ? -h + 70 : 20, s < 0 ? -20 : h - 70, 60, 360, D - 30, D - 15); c(`puxador${i}`, 'metal-claro', s * 385 - 90, s * 385 + 90, 200, 225, D - 15, D); });
  c('trava', 'metal-escuro', -h + 50, h - 50, 1320, 1360, 40, 150); for (let k = 0; k < 4; k++) { const x = -540 + k * 360; c(`coronha${k}`, 'madeira', x - 35, x + 35, 420, 780, 150, 250); c(`caixaArma${k}`, 'metal-escuro', x - 28, x + 28, 780, 1080, 150, 230); c(`cano${k}`, 'metal-escuro', x - 12, x + 12, 1080, 1780, 150, 185); c(`telha${k}`, 'madeira-escura', x - 26, x + 26, 1120, 1300, 185, 230); }
  for (let k = 0; k < 9; k++) c(`barra${k}`, 'metal-claro', -640 + k * 160 - 9, -640 + k * 160 + 9, 420, A - 60, D - 60, D - 42);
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
  [/^(fundo)$/, /^(lado\d|topo|caixa|trava)$/, 'prende no fundo do armário'],
  [/^(lado\d)$/, /^(topo|caixa|trava)$/, 'prende nos lados'],
  [/^(caixa)$/, /^(gaveta\d|coronha\d|barra\d)$/, 'assenta na caixa de baixo'],
  [/^(gaveta\d)$/, /^(puxador\d)$/, 'o puxador prende na gaveta'],
  [/^(coronha\d)$/, /^(caixaArma\d)$/, 'a coronha encaixa na arma'],
  [/^(caixaArma\d)$/, /^(cano\d)$/, 'o cano sai da arma'],
  [/^(cano\d)$/, /^(telha\d|trava)$/, 'prende no cano da arma'],
  [/^(topo)$/, /^(barra\d)$/, 'a grade prende no topo'],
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
  meta: { nome: 'jp-armario-de-armas', desc: 'armário de aço com espingardas em pé atrás da grade' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'policia-azul': { tipo: 'liso', cor: '#2B3F63' },
    'cela': { tipo: 'liso', cor: '#7E878C' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armário de aço com espingardas em pé atrás da grade',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1600 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
