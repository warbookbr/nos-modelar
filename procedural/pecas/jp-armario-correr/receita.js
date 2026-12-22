/* jp-armario-correr — armário japonês embutido com duas folhas de correr de papel em moldura de madeira.
 *
 * A folha da esquerda corre na frente da folha da direita. Cada folha tem um puxador redondo, com o centro escuro para ler como rebaixo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1800, profundidade: 750, altura: 1900, corpo: 630, montante: 80, verga: 110, soleira: 60, quadro: 40, sobreposicao: 40, puxador_raio: 60 };

export function derivar(T) {
  const c = (nome, material, x0, x1, ya, yb, za, zb, chanfro) => ({ nome, material, x0, x1, y0: ya, y1: yb, z0: za, z1: zb, chanfro });
  const cil = (nome, material, raio, x, y, z, altura) => ({ nome, material, eixo: 'z', raio, altura, lados: 12, em: [x, y, z], forma: 'cilindro' });
  const h = T.largura / 2, z = T.corpo, d = T.profundidade, hi = h - T.montante, ya = T.soleira, yb = T.altura - T.verga, q = T.quadro, s = T.sobreposicao / 2, w = 'madeira', e = 'madeira-escura';
  const lista = [
    c('corpo', w, -h, h, 0, T.altura, 0, z),
    c('soleira', w, -h, h, 0, ya, z, d, 8), c('verga', w, -h, h, yb, T.altura, z, d, 8),
    c('montanteEsq', w, -h, -hi, ya, yb, z, d, 8), c('montanteDir', w, hi, h, ya, yb, z, d, 8),
  ];
  for (const [lado, x0, x1, z0, xp] of [['Esq', -hi, s, z + 60, -hi + 130], ['Dir', -s, hi, z + 15, hi - 130]]) {
    const z1 = z0 + 38, zp = z1 - 10, yp = 850;
    lista.push(
      c(`quadroBaixo${lado}`, e, x0, x1, ya, ya + q, z0, z1), c(`quadroCima${lado}`, e, x0, x1, yb - q, yb, z0, z1),
      c(`quadroA${lado}`, e, x0, x0 + q, ya + q, yb - q, z0, z1), c(`quadroB${lado}`, e, x1 - q, x1, ya + q, yb - q, z0, z1),
      c(`papel${lado}`, 'papel', x0 + q, x1 - q, ya + q, yb - q, z0 + 8, zp),
      cil(`aro${lado}`, 'metal-claro', T.puxador_raio, xp, yp, zp, 5), cil(`concha${lado}`, 'metal-escuro', T.puxador_raio - 16, xp, yp, zp + 5, 3),
    );
  }
  return lista;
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
  [/^(corpo)$/, /^(soleira|verga|montante\w+)$/, 'a moldura prende na frente do corpo'],
  [/^(montante\w+)$/, /^(soleira|verga)$/, 'o montante fica entre a soleira e a verga'],
  [/^(quadro\w+)$/, /^(soleira|verga|montante\w+)$/, 'a folha corre entre a soleira e a verga e fecha no montante'],
  [/^(quadro\w+)$/, /^(quadro\w+|papel\w+)$/, 'o quadro contorna o papel da folha'],
  [/^(papel\w+)$/, /^(aro\w+)$/, 'o puxador fica na face do papel'],
  [/^(aro\w+)$/, /^(concha\w+)$/, 'o centro escuro fica dentro do aro'],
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
  meta: { nome: 'jp-armario-correr', desc: 'armário japonês embutido com duas folhas de correr de papel em moldura de madeira' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'madeira': { tipo: 'liso', cor: '#9A6A42' },
    'madeira-escura': { tipo: 'liso', cor: '#6B4630' },
    'papel': { tipo: 'liso', cor: '#F4EFE0' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'armário japonês embutido com duas folhas de correr de papel em moldura de madeira',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1800 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
