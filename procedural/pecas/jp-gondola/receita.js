/* jp-gondola — gôndola de loja vazia, com quatro andares de cada lado e trilho de etiquetas.
 *
 * Uma chapa no meio separa os lados. Os produtos são peças à parte (jp-produto-…), arrumadas pela receita da loja.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 900, altura: 1500 };

export function derivar(T) {
  const { largura: L, profundidade: D, altura: A } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const trilho = (id, x0, x1, y, zb, s) => {
    const z = (a, b) => s > 0 ? [zb + a, zb + b] : [zb - b, zb - a];
    c(`trilho${id}`, 'rotulo-verde', x0, x1, y - 38, y + 8, ...z(0, 10));
    for (let x = x0 + 90, k = 0; x + 70 < x1; x += 510, k++) c(`preco${id}x${k}`, k % 3 === 1 ? 'rotulo-amarelo' : 'branco', x, x + 70, y - 32, y + 2, ...z(10, 13));
  };
  const h = L / 2, meio = D / 2;
  c('rodape', 'metal-escuro', -h + 20, h - 20, 0, 60, 70, D - 70); c('base', 'metal-claro', -h, h, 60, 150, 30, D - 30); c('chapa', 'branco', -h + 20, h - 20, 150, A - 70, meio - 15, meio + 15); c('ladoEsq', 'branco', -h, -h + 20, 150, A - 70, meio - 305, meio + 305); c('ladoDir', 'branco', h - 20, h, 150, A - 70, meio - 305, meio + 305); c('topo', 'rotulo-verde', -h, h, A - 70, A, meio - 50, meio + 50, 10);
  [1, -1].forEach((s, lado) => [150, 500, 830, 1140].forEach((y, i) => {
    const zb = meio + s * (i ? 385 - i * 25 : 420), za = meio + s * 15, id = `${lado}${i}`;
    if (i) c(`prateleira${id}`, 'metal-claro', -h + 20, h - 20, y - 25, y, Math.min(za, zb), Math.max(za, zb));
    trilho(id, -h + 20, h - 20, y, zb, s);
  }));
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
  [/^(rodape)$/, /^(base)$/, 'a base assenta no rodapé'],
  [/^(base)$/, /^(chapa|lado\w+)$/, 'a chapa e os lados assentam na base'],
  [/^(topo)$/, /^(chapa|lado\w+)$/, 'o topo fecha a chapa e os lados'],
  [/^(chapa)$/, /^(prateleira\w+|lado\w+)$/, 'a prateleira e os lados prendem na chapa'],
  [/^(lado\w+)$/, /^(prateleira\w+)$/, 'a prateleira prende nos lados'],
  [/^(base|prateleira\w+)$/, /^(trilho\w+)$/, 'o trilho de preço prende na beira'],
  [/^(trilho\w+)$/, /^(preco\w+)$/, 'a etiqueta encaixa no trilho'],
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
  meta: { nome: 'jp-gondola', desc: 'gôndola de loja vazia, com quatro andares de cada lado e trilho de etiquetas' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'branco': { tipo: 'liso', cor: '#F2EFE6' },
    'rotulo-amarelo': { tipo: 'liso', cor: '#EDCB6C' },
    'rotulo-verde': { tipo: 'liso', cor: '#7FB07A' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'gôndola de loja vazia, com quatro andares de cada lado e trilho de etiquetas',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
