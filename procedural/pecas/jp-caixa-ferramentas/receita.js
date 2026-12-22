/* jp-caixa-ferramentas — caixa de ferramentas azul com tampa, dois fechos e pega larga.
 *
 * Uma junta escura separa o corpo da tampa.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 450, profundidade: 220, altura: 250, corpo: 115, junta: 10, tampa: 65 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const h = T.largura / 2, d = T.profundidade / 2, zf = d - 10, y0 = T.corpo, y1 = y0 + T.junta, y2 = y1 + T.tampa, H = T.altura;
  return [
    c('corpo', 'tecido-azul', -h, h, 0, y0, -d, zf, 14), c('junta', 'metal-escuro', -h + 12, h - 12, y0, y1, -d + 12, zf - 12), c('tampa', 'tecido-azul', -h, h, y1, y2, -d, zf, 20),
    c('fechoEsq', 'amarelo', -150, -105, y0 - 40, y1 + 34, zf, d), c('fechoDir', 'amarelo', 105, 150, y0 - 40, y1 + 34, zf, d),
    c('pegaEsq', 'metal-escuro', -110, -84, y2, H - 24, -18, 14), c('pegaDir', 'metal-escuro', 84, 110, y2, H - 24, -18, 14), c('pegaBarra', 'metal-escuro', -110, 110, H - 24, H, -18, 14),
  ];
}

const m = (mm) => mm / 1000;

/** Os PASSOS em metro: a forma, a `parte` e o `material` de cada sólido. */
export function gerarPassos(T) {
  const passos = [];
  derivar(T).forEach((c, i) => {
    const id = i + 1;
    let op = 'cubo';
    if (c.raio) {
      op = 'cilindro';
      passos.push([op, { origemId: id, eixo: c.eixo, raio: m(c.raio), altura: m(c.altura), lados: c.lados, em: c.em.map(m) }]);
    } else {
      const caixa = { origemId: id, larg: m(c.x1 - c.x0), alt: m(c.y1 - c.y0), prof: m(c.z1 - c.z0), em: [m((c.x0 + c.x1) / 2), m(c.y0), m((c.z0 + c.z1) / 2)] };
      if (c.chanfro) { op = 'chamferBox'; caixa.chanfro = m(c.chanfro); }
      passos.push([op, caixa]);
    }
    const sel = c.raio ? { alias: c.nome } : { origem: { op, id } };
    passos.push(['parte', { nome: c.nome, sel }], ['material', { sel, usa: c.material }]);
  });
  return passos;
}

/* O cilindro tem três origens: a lateral e as duas tampas. */
export const ALIASES = derivar(TABELA).map((c, i) => [c, i + 1]).filter(([c]) => c.raio)
  .map(([c, id]) => [c.nome, { unir: [{ origem: { op: 'cilindro', id } }, { origem: { op: 'cilindro', id, tampa: 'fundo' } }, { origem: { op: 'cilindro', id, tampa: 'topo' } }] }]);

/** Forma de cada parte em palavras, com o material e a medida em milímetro. */
const descreve = (c) => c.raio
  ? `cilindro de ${c.material}, raio ${Math.round(c.raio)} e comprimento ${Math.round(c.altura)} mm`
  : `caixa de ${c.material}, ${Math.round(c.x1 - c.x0)} x ${Math.round(c.y1 - c.y0)} x ${Math.round(c.z1 - c.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(corpo|tampa)$/, /^(junta)$/, 'a junta fica entre o corpo e a tampa'],
  [/^(corpo|tampa)$/, /^(fecho\w+)$/, 'o fecho prende a tampa no corpo'],
  [/^(tampa)$/, /^(pega\w+)$/, 'a pega prende na tampa'],
  [/^(pegaBarra)$/, /^(pega\w+)$/, 'a barra une as pontas da pega'],
];
const limites = (c) => {
  if (!c.raio) return [[c.x0, c.x1], [c.y0, c.y1], [c.z0, c.z1]];
  const [x, y, z] = c.em, r = c.raio;
  return c.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + c.altura]] : [[x - r, x + r], [y, y + c.altura], [z - r, z + r]];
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
  meta: { nome: 'jp-caixa-ferramentas', desc: 'caixa de ferramentas azul com tampa, dois fechos e pega larga' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'amarelo': { tipo: 'liso', cor: '#E0B040' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'utensilios',
    objeto: 'caixa de ferramentas azul com tampa, dois fechos e pega larga',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 450 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
