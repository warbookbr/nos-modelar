/* jp-troca-fichas — máquina de trocar dinheiro por fichas, com tela acesa.
 *
 * Corpo amarelo com moldura escura, tela, fenda de notas acesa e concha de saída.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 800, profundidade: 500, altura: 1600 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const h = L / 2, f = D - 60;
  c('rodape', 'gab-preto', -h + 20, h - 20, 0, 80, 0, f - 20); c('corpo', 'gab-amarelo', -h, h, 80, A, 0, f, 14); c('painel', 'gab-preto', -h + 60, h - 60, 700, 1360, f, f + 12, 4); c('tela', 'tela-azul', -280, 280, 1080, 1320, f + 12, f + 18); c('placa', 'tela-branco', -h + 60, h - 60, 1410, 1540, f, f + 12);
  [-200, -100, 0, 100, 200].forEach((x, i) => cil(`moeda${i}`, i % 2 ? 'tela-amarelo' : 'tela-laranja', 'z', 40, x, 1475, f + 12, 6, 12)); c('nota', 'tela-verde', -220, -20, 1140, 1240, f + 18, f + 22); c('seta', 'tela-branco', 10, 90, 1175, 1205, f + 18, f + 22); cil('ficha', 'tela-amarelo', 'z', 52, 170, 1190, f + 18, 4, 12);
  c('notas', 'neon-verde', -220, -20, 900, 940, f + 12, f + 24); c('fenda', 'metal-claro', 110, 190, 860, 980, f + 12, f + 24); c('concha', 'gab-preto', -170, 170, 420, 620, f, D); c('conchaFundo', 'metal-claro', -140, 140, 620, 640, f, D - 20);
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
  [/^(corpo)$/, /^(painel|placa|concha\w*)$/, 'prende na frente da máquina'],
  [/^(painel)$/, /^(tela|notas|fenda)$/, 'encaixa no painel'],
  [/^(placa)$/, /^(moeda\d)$/, 'a moeda enfeita a placa'],
  [/^(tela)$/, /^(nota|seta|ficha)$/, 'o desenho aparece na tela'],
  [/^(concha)$/, /^(conchaFundo)$/, 'a borda fecha a concha'],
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
  meta: { nome: 'jp-troca-fichas', desc: 'máquina de trocar dinheiro por fichas, com tela acesa' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-amarelo': { tipo: 'liso', cor: '#F2BC2E' },
    'tela-azul': { tipo: 'liso', cor: '#2F7DFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'tela-laranja': { tipo: 'liso', cor: '#FF9430' },
    'neon-verde': { tipo: 'liso', cor: '#4CFFB0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'máquina de trocar dinheiro por fichas, com tela acesa',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
