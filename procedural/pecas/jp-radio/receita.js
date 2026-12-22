/* jp-radio — rádio portátil amarelo com alto-falante, visor, dois botões, pega e antena.
 *
 * O alto-falante redondo fica à esquerda e a antena em pé fica à direita, atrás da pega.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 280, profundidade: 120, altura: 200, corpo: 138, frente: 14 };

export function derivar(T) {
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => ({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, raio, em, altura, lados = 12, eixo = 'y') => ({ nome, material, eixo, raio, altura, lados, em, forma: 'cilindro' });
  const h = T.largura / 2, d = T.profundidade / 2, y = T.corpo, zf = d - T.frente, H = T.altura;
  return [
    c('corpo', 'amarelo', -h, h, 0, y, -d, zf, 14), cil('falante', 'metal-escuro', 50, [-72, 68, zf], 8, 12, 'z'),
    c('visor', 'papel', 0, 118, 76, 114, zf, zf + 6), cil('botaoEsq', 'metal-escuro', 19, [28, 40, zf], T.frente, 8, 'z'), cil('botaoDir', 'metal-escuro', 19, [90, 40, zf], T.frente, 8, 'z'),
    c('pegaEsq', 'metal-escuro', -98, -82, y, y + 20, -14, 10), c('pegaDir', 'metal-escuro', 62, 78, y, y + 20, -14, 10), c('pegaBarra', 'metal-escuro', -98, 78, y + 20, y + 34, -14, 10),
    c('antena', 'metal-claro', 104, 112, y, H - 12, -34, -26), c('antenaPonta', 'tecido-vermelho', 100, 116, H - 12, H, -38, -22),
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
  [/^(corpo)$/, /^(falante|visor|botao\w+|pega\w+|antena)$/, 'o componente prende no corpo'],
  [/^(pegaBarra)$/, /^(pega\w+)$/, 'a barra une as pontas da pega'],
  [/^(antena)$/, /^(antenaPonta)$/, 'a ponta fecha a antena'],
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
  meta: { nome: 'jp-radio', desc: 'rádio portátil amarelo com alto-falante, visor, dois botões, pega e antena' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'amarelo': { tipo: 'liso', cor: '#E0B040' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'papel': { tipo: 'liso', cor: '#F4EFE0' },
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'tecido-vermelho': { tipo: 'liso', cor: '#B5523F' },
  },
  TOPO: { origem: 'centro da base no chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'eletronica',
    objeto: 'rádio portátil amarelo com alto-falante, visor, dois botões, pega e antena',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 280 },
    partes: derivar(TABELA).map((c) => ({ nome: c.nome, forma: descreve(c), tecnica: c.raio ? 'cilindro' : c.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'medida externa diferente da TABELA', 'texto, número ou marca em qualquer face', 'mais de cinco cores na mesma peça'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
