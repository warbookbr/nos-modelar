/* jp-fogao-moderno — forno embutido com mesa de vidro preto.
 *
 * Quatro bocas marcadas, porta de vidro e puxador. Encosta na parede.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 650, profundidade: 650, altura: 900 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2; c('rodape', 'mod-grafite', -h, h, 0, 80, 0, D - 70); c('corpo', 'mod-branco', -h, h, 80, 865, 0, D - 40); c('forno', 'mod-aco', -h + 10, h - 10, 220, 850, D - 40, D - 26); c('vidro', 'lux-preto', -h + 40, h - 40, 260, 690, D - 26, D - 20); c('brilho', 'tela-laranja', -120, 120, 300, 316, D - 20, D - 18); c('puxador', 'lux-preto', -230, 230, 710, 735, D - 26, D); c('visor', 'tela-ceu', -60, 60, 780, 815, D - 26, D - 22); c('mesa', 'lux-preto', -h, h, 865, 890, 0, D); [[-150, 180, 80], [150, 180, 95], [-150, 440, 95], [150, 440, 80]].forEach(([x, z, r], i) => cil(`boca${i}`, i === 2 ? 'tela-laranja' : 'mod-grafite', 'y', r, x, 890, z, 6, 16));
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
  [/^(corpo)$/, /^(rodape|forno|mesa)$/, 'prende no corpo do fogão'],
  [/^(forno)$/, /^(vidro|puxador|visor)$/, 'prende na porta do forno'],
  [/^(vidro)$/, /^(brilho)$/, 'a luz aparece no vidro'],
  [/^(mesa)$/, /^(boca\d)$/, 'a boca é marcada na mesa de vidro'],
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
  meta: { nome: 'jp-fogao-moderno', desc: 'forno embutido com mesa de vidro preto' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'vidro': { tipo: 'liso', cor: '#8FB6C4' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'mod-branco': { tipo: 'liso', cor: '#F4F5F3' },
    'mod-grafite': { tipo: 'liso', cor: '#3C434B' },
    'mod-aco': { tipo: 'liso', cor: '#CDD5D9' },
    'lux-preto': { tipo: 'liso', cor: '#262A2F' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'forno embutido com mesa de vidro preto',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 650 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
