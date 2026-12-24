/* jp-hoquei — mesa de hóquei de ar com campo aceso, bordas de neon, rebatedores e disco.
 *
 * Comprimento em x, gols nas pontas. Dá para andar em volta.
 * Referencial: y para cima, x para a direita de quem olha de frente, a frente em +z. Origem: centro da base, encostada na parede em z 0; y para cima. Medidas em milímetro na TABELA. */
export const TABELA = { largura: 2200, profundidade: 1200, altura: 850 };

export function derivar(T) {
  const { largura: L, profundidade: D } = T, lista = [];
  const c = (nome, material, x0, x1, y0, y1, z0, z1, chanfro) => lista.push({ nome, material, x0, x1, y0, y1, z0, z1, chanfro });
  const cil = (nome, material, eixo, raio, x, y, z, altura, lados) => lista.push({ nome, material, eixo, raio, altura, lados, em: [x, y, z] });
  const chapa = (nome, material, pontos, a, b, eixo) => {  // eixo x: pontos [z, y], para o perfil de lado
    const [u, v] = [0, 1].map((k) => pontos.map((p) => p[k])), [x0, x1] = [Math.min(...u), Math.max(...u)], w = [Math.min(...v), Math.max(...v)];
    if (eixo === 'x') return lista.push({ nome, material, pontos, eixo, x0: a, x1: b, y0: w[0], y1: w[1], z0: x0, z1: x1 });
    lista.push({ nome, material, pontos, eixo, x0, x1, y0: eixo === 'y' ? a : w[0], y1: eixo === 'y' ? b : w[1], z0: eixo === 'y' ? w[0] : a, z1: eixo === 'y' ? w[1] : b });
  };
  const torno = (nome, material, perfil, x, z, lados) => {
    const r = Math.max(...perfil.map((p) => p[0])), y = perfil.map((p) => p[1]);
    lista.push({ nome, material, perfil, lados, x, z, x0: x - r, x1: x + r, y0: Math.min(...y), y1: Math.max(...y), z0: z - r, z1: z + r });
  };
  const h = L / 2, m0 = D / 2;
  [[-1, 0], [1, 1]].forEach(([s, i]) => { c(`pe${i}`, 'gab-preto', s * 800 - 130, s * 800 + 130, 0, 420, 250, D - 250, 10); }); c('neonP', 'neon-roxo', -900, 900, 400, 420, 220, 240); c('neonQ', 'neon-roxo', -900, 900, 400, 420, D - 240, D - 220);
  c('caixa', 'gab-azul', -h, h, 420, 760, 0, D, 20); c('campo', 'tela-branco', -h + 70, h - 70, 760, 766, 70, D - 70);
  c('bordaT', 'gab-preto', -h, h, 760, 830, 0, 70, 12); c('bordaF', 'gab-preto', -h, h, 760, 830, D - 70, D, 12); c('fioT', 'neon-rosa', -h + 40, h - 40, 830, 840, 25, 45); c('fioF', 'neon-rosa', -h + 40, h - 40, 830, 840, D - 45, D - 25);
  [-1, 1].forEach((s, i) => { const x = (a, b) => s > 0 ? [h - b, h - a] : [-h + a, -h + b]; c(`pontaA${i}`, 'gab-preto', ...x(0, 70), 760, 830, 70, 390); c(`pontaB${i}`, 'gab-preto', ...x(0, 70), 760, 830, D - 390, D - 70); c(`gol${i}`, s > 0 ? 'neon-verde' : 'neon-amarelo', ...x(0, 70), 760, 768, 390, D - 390); c(`linha${i}`, s > 0 ? 'tela-verde' : 'tela-amarelo', ...x(420, 440), 766, 769, 70, D - 70);
    torno(`rebatedor${i}`, s > 0 ? 'gab-turquesa' : 'gab-amarelo', [[0, 766], [62, 766], [62, 782], [24, 792], [22, 830], [0, 838]], s * 540, m0 + s * 110, 12); });
  c('meio', 'tela-vermelho', -10, 10, 766, 769, 70, m0 - 190); c('meioB', 'tela-vermelho', -10, 10, 766, 769, m0 + 190, D - 70); cil('circulo', 'tela-vermelho', 'y', 190, 0, 766, m0, 3, 24); cil('circuloB', 'tela-branco', 'y', 170, 0, 769, m0, 2, 24); cil('disco', 'gab-vermelho', 'y', 42, 260, 766, m0 - 160, 14, 14);
  c('faixaF', 'tela-ceu', -700, 700, 560, 620, D, D + 0); lista.pop();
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
    } else if (s.perfil) {
      op = 'lathe';
      passos.push([op, { origemId: id, lados: s.lados, perfil: s.perfil.map((p) => p.map(m)), em: [m(s.x), 0, m(s.z)] }]);
    } else if (s.pontos) {
      op = 'extrusao';
      const deitada = s.eixo === 'y', deLado = s.eixo === 'x';
      passos.push([op, { origemId: id, eixo: s.eixo, altura: m(deLado ? s.x1 - s.x0 : deitada ? s.y1 - s.y0 : s.z1 - s.z0), perfil: s.pontos.map(([u, v]) => deLado ? [m(-v), m(u)] : [m(u), m(deitada ? v : -v)]), em: deLado ? [m(s.x0), 0, 0] : deitada ? [0, m(s.y0), 0] : [0, 0, m(s.z0)] }]);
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
  : `${s.perfil ? 'torneado' : s.pontos ? 'contorno recortado' : 'caixa'} de ${s.material}, ${Math.round(s.x1 - s.x0)} x ${Math.round(s.y1 - s.y0)} x ${Math.round(s.z1 - s.z0)} mm`;

/* Encostos previstos: que parte apoia em qual, e por quê. Encosto fora desta lista, ou parte que entra em outra, reprova. */
const APOIOS = [
  [/^(pe\d)$/, /^(caixa)$/, 'a mesa assenta nos pés'],
  [/^(caixa)$/, /^(campo|borda\w|ponta\w+|gol\d|neon\w)$/, 'prende na caixa da mesa'],
  [/^(campo)$/, /^(ponta\w+|gol\d|linha\d|rebatedor\d|meio\w?|circulo|disco)$/, 'fica sobre o campo'],
  [/^(borda\w)$/, /^(fio\w|ponta\w+)$/, 'prende na borda'],
  [/^(ponta\w+)$/, /^(gol\d|linha\d)$/, 'o gol abre na ponta'],
  [/^(circulo)$/, /^(meio\w?|circuloB)$/, 'o círculo fica no meio do campo'],
  [/^(pe\d)$/, /^(neon\w)$/, 'o tubo passa junto do pé'],
];
const limites = (s) => {
  if (!s.raio) return [[s.x0, s.x1], [s.y0, s.y1], [s.z0, s.z1]];
  const [x, y, z] = s.em, r = s.raio;
  return s.eixo === 'z' ? [[x - r, x + r], [y - r, y + r], [z, z + s.altura]] : [[x - r, x + r], [y, y + s.altura], [z - r, z + r]];
};
/** Encostam sem se atravessar: num eixo a sobra é zero, nos outros não há vão. */
const encostam = (a, b, curva) => {
  const A = limites(a), B = limites(b);
  const sobra = A.map((l, i) => Math.min(l[1], B[i][1]) - Math.max(l[0], B[i][0]));
  return sobra.every((s) => s > -0.01) && (curva || sobra.some((s) => s < 0.01));
};
const CONTATOS = derivar(TABELA).flatMap((a, i, todas) => todas.slice(i + 1).flatMap((b) => {
  const regra = APOIOS.find(([p, q]) => (p.test(a.nome) && q.test(b.nome)) || (p.test(b.nome) && q.test(a.nome)));
  return regra && encostam(a, b, a.pontos || b.pontos || a.perfil || b.perfil) ? [{ par: [a.nome, b.nome], motivo: regra[2] }] : [];
}));

const receita = {
  meta: { nome: 'jp-hoquei', desc: 'mesa de hóquei de ar com campo aceso, bordas de neon, rebatedores e disco' },
  PARAMS: TABELA,
  ALIASES,
  MATERIAIS: {
    'gab-preto': { tipo: 'liso', cor: '#2B2836' },
    'gab-vermelho': { tipo: 'liso', cor: '#CF3B44' },
    'gab-azul': { tipo: 'liso', cor: '#2F62C4' },
    'gab-turquesa': { tipo: 'liso', cor: '#25A79E' },
    'gab-amarelo': { tipo: 'liso', cor: '#F2BC2E' },
    'tela-ceu': { tipo: 'liso', cor: '#6FCBFF' },
    'tela-verde': { tipo: 'liso', cor: '#35D873' },
    'tela-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'tela-vermelho': { tipo: 'liso', cor: '#FF4238' },
    'tela-branco': { tipo: 'liso', cor: '#F4FAFF' },
    'neon-rosa': { tipo: 'liso', cor: '#FF4FC8' },
    'neon-roxo': { tipo: 'liso', cor: '#A65CFF' },
    'neon-amarelo': { tipo: 'liso', cor: '#FFD23A' },
    'neon-verde': { tipo: 'liso', cor: '#4CFFB0' },
  },
  TOPO: { origem: 'centro da base, encostada na parede em z 0; y para cima', frenteDaPeca: '+z' },
  PLANO: {
    categoria: 'moveis',
    objeto: 'mesa de hóquei de ar com campo aceso, bordas de neon, rebatedores e disco',
    referencias: ['referencias/alvo.md'],
    escala: { medida: 'largura', milimetros: 2200 },
    partes: derivar(TABELA).map((s) => ({ nome: s.nome, forma: descreve(s), tecnica: s.raio ? 'cilindro' : s.perfil ? 'lathe' : s.pontos ? 'extrusao' : s.chanfro ? 'chamferBox' : 'cubo' })),
    criteriosDeReprovacao: ['parte que atravessa outra', 'peça que não encosta na parede em z 0', 'texto, número ou marca em qualquer face'],
  },
  contatos: CONTATOS,
  get PASSOS() { return gerarPassos(this.PARAMS); },
};

export default receita;
