/* jp-bicicleta — bicicleta urbana com cesto na frente e bagageiro.
 *
 * Comprimento em x, roda da frente em +x. Quadro azul baixo, guidão largo.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro do chão; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 1660, profundidade: 520, altura: 1050 };

export function derivar(T) {
  const { profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const m0 = D / 2;
  [[-500, 'T'], [500, 'F']].forEach(([x, n]) => { cil(`pneu${n}`, 'metal-escuro', 'z', 325, x, 325, m0 - 20, 40, 20); cil(`aro${n}`, 'metal-claro', 'z', 265, x, 325, m0 + 20, 6, 20); cil(`raio${n}`, 'metal-claro', 'z', 265, x, 325, m0 - 26, 6, 20); });
  c('garfoE', 'tecido-azul', 485, 515, 300, 700, m0 + 26, m0 + 40); c('garfoD', 'tecido-azul', 485, 515, 300, 700, m0 - 40, m0 - 26); c('coroa', 'tecido-azul', 480, 520, 700, 730, m0 - 40, m0 + 40); c('direcao', 'tecido-azul', 480, 520, 730, 980, m0 - 20, m0 + 20); c('guidao', 'metal-claro', 470, 500, 980, 1005, 20, D - 20);
  c('punhoE', 'metal-escuro', 360, 470, 975, 1010, 20, 55); c('punhoD', 'metal-escuro', 360, 470, 975, 1010, D - 55, D - 20);
  c('tubo', 'tecido-azul', -90, 170, 430, 475, m0 - 20, m0 + 20); c('tuboF', 'tecido-azul', 130, 170, 475, 760, m0 - 18, m0 + 18); c('tuboA', 'tecido-azul', 170, 480, 735, 775, m0 - 18, m0 + 18); c('selim', 'metal-claro', -130, -90, 400, 860, m0 - 18, m0 + 18); c('banco', 'metal-escuro', -230, 10, 860, 920, m0 - 85, m0 + 85, 20);
  c('traseiroE', 'tecido-azul', -530, -90, 315, 345, m0 + 26, m0 + 40); c('traseiroD', 'tecido-azul', -530, -90, 315, 345, m0 - 40, m0 - 26); c('eixo', 'metal-escuro', -130, -90, 315, 400, m0 - 26, m0 + 26);
  c('bagageiro', 'metal-claro', -700, -130, 700, 720, m0 - 70, m0 + 70); c('escoraE', 'metal-claro', -520, -490, 345, 700, m0 + 26, m0 + 38); c('escoraD', 'metal-claro', -520, -490, 345, 700, m0 - 38, m0 - 26);
  c('cestoB', 'madeira-clara', 520, 820, 740, 760, m0 - 150, m0 + 150); c('cestoF', 'madeira-clara', 800, 820, 760, 960, m0 - 150, m0 + 150); c('cestoT', 'madeira-clara', 520, 540, 760, 960, m0 - 150, m0 + 150); c('cestoE', 'madeira-clara', 540, 800, 760, 960, m0 + 130, m0 + 150); c('cestoD', 'madeira-clara', 540, 800, 760, 960, m0 - 150, m0 - 130); c('farol', 'amarelo', 520, 570, 670, 720, m0 - 25, m0 + 25); c('pedalE', 'metal-escuro', -60, 40, 300, 320, m0 + 30, m0 + 130); c('pedivela', 'metal-claro', -90, 0, 320, 340, m0 - 60, m0 + 70);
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
  [/^(pneu\w)$/, /^(aro\w|raio\w)$/, 'o aro fica dentro do pneu'],
  [/^(aro\w|raio\w)$/, /^(garfo\w|traseiro\w|escora\w)$/, 'a roda prende no quadro'],
  [/^(coroa)$/, /^(garfo\w|direcao|farol)$/, 'o garfo sobe até a direção'],
  [/^(direcao)$/, /^(guidao|tuboA|cesto\w)$/, 'prende na coluna de direção'],
  [/^(guidao)$/, /^(punho\w)$/, 'o punho cobre o guidão'],
  [/^(tubo|tuboF|tuboA|selim)$/, /^(tubo|tuboF|tuboA|selim|banco|eixo|bagageiro)$/, 'os tubos do quadro se encontram'],
  [/^(traseiro\w)$/, /^(escora\w|eixo|selim|pedivela|pedalE)$/, 'o garfo de trás liga a roda ao quadro'],
  [/^(bagageiro)$/, /^(escora\w)$/, 'a escora segura o bagageiro'],
  [/^(cesto\w)$/, /^(cesto\w)$/, 'as paredes do cesto se encontram'],
  [/^(eixo)$/, /^(pedivela)$/, 'o pedal gira no eixo'],
  [/^(pedivela)$/, /^(pedalE)$/, 'o pedal prende na pedivela'],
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
  meta: { nome: 'jp-bicicleta', desc: 'bicicleta urbana com cesto na frente e bagageiro' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'metal-claro': { tipo: 'liso', cor: '#D9DAD5' },
    'metal-escuro': { tipo: 'liso', cor: '#4A4440' },
    'madeira-clara': { tipo: 'liso', cor: '#C9A06C' },
    'tecido-azul': { tipo: 'liso', cor: '#5B7FA6' },
    'amarelo': { tipo: 'liso', cor: '#E0B04A' },
  },
  TOPO: { origem: 'centro do chão; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'bicicleta urbana com cesto na frente e bagageiro',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 1660 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
