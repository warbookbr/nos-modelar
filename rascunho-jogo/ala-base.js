/* A ala de expansão da casa do jogador e a tampa do vão dela (rascunho fora dos gates), em três níveis. Tudo em mm, alinhado ao mundo: a ala sai da parede da direita da casa para +x, a frente (+z) é o lado da câmera do jogo.
 * Referencial: x = 0 na face de fora da parede da direita da casa (a parede ocupa x -250 a 0), z = 0 no centro da planta da casa (a ala fica na mesma faixa de z que a casa, de -2250 a 2250), y = 0 na face de baixo do piso.
 * O vão da casa fica em z -1200 (centro), 1000 mm de largura. A ala tem 5000 mm para fora e 4500 mm de largura (paredes de 250 mm), sala junto da casa e quarto nos fundos, separados por uma parede interna de 200 mm com porta de ligação.
 * O telhado é de duas águas, cumeeira ao longo de x como o da casa, mesma inclinação, apoiado em y 2700 e encostado no oitão do telhado da casa (x 300): fica sob o beiral dela. */
import { passosDe, caixa, aguas, paraReceita, m } from './vizinha-base.js';
import { criador, agua, entalhar } from './chapas.js';

export const T = {
  L: 5000, Z: 2250, e: 250, acab: 20, yP: 100, yT: 2700, zv: -1200, vao: 1000, vaoAlt: 2200, batente: 80,
  part_x: 2350, part_esp: 200, porta_z: 1000, jan_larg: 1600, jan_peitoral: 900, jan_alt: 1200,
  beiral: 300, forro: 60, telha: 160, hzTelha: 2550, yBeiral: 2920, yCume: 2920 + Math.round(2550 * 1140 / 3050), base_esp: 40, base_alt: 400,
};

const PAREDE_DE_FORA = { 1: 'telha-escura', 2: 'creme', 3: 'branco-quente' };
const ex = (nivel) => PAREDE_DE_FORA[nivel];

/* tampa do vão (1000 por 2200 por 250 mm), alinhada ao mundo: x -125 a 125 (a espessura da parede), z -500 a 500. Fora: camada de 40 mm na cor da parede (no n1, terra até y 600 e tijolo acima); dentro: parede-interna.
 * Como a casa (corpo e fachada), a tampa é de duas peças cortadas em y 600 (topo da mureta da casa, `yP + mureta_alt`): a baixa (y 0 a 600, com a faixa de base) e a alta (y 600 a 2200), para o jogo esconder só a alta no corte de casa de bonecas.
 * As duas guardam a `ancora-expansao` no mesmo ponto da receita, então o jogo põe as duas pela mesma âncora e elas se encontram em y 600 sem fresta. */
export const Y_CORTE_TAMPA = 600;
export function tampaItens(nivel, parte = 'baixa') {
  const out = []; const B = parte === 'baixa'; const [y0, y1] = B ? [0, Y_CORTE_TAMPA] : [Y_CORTE_TAMPA, 2200];
  out.push(caixa('tampa', 'parede-interna', [-125, -85], [y0, y1], [-500, 500], { forma: `camada de dentro, parede-interna (parte ${parte})` }));
  out.push(caixa('tampa', ex(nivel), [-85, 85], [y0, y1], [-500, 500], { forma: `miolo da tampa na cor da parede (parte ${parte})` }));
  if (nivel === 1) out.push(caixa('tampa', B ? 'terra' : 'telha-escura', [85, 125], [y0, y1], [-500, 500], { forma: B ? 'faixa úmida de baixo, como a mureta da casa n1' : 'tijolo aparente acima da mureta' }));
  else out.push(caixa('tampa', ex(nivel), [85, 125], [y0, y1], [-500, 500], { forma: `camada de fora na cor da parede (parte ${parte})` }));
  if (B) out.push(caixa('base', 'bege', [125, 165], [100, 500], [-500, 500], { forma: 'faixa de base bege por fora, 40 mm, como a da casa' }));
  return out;
}
export function tampaPassos(nivel, parte = 'baixa') {
  const p = passosDe(tampaItens(nivel, parte), { raio: 20 });
  if (nivel !== 1 || parte === 'baixa') return p;
  const cr = criador(60000);
  for (let v = 700; v <= 2100; v += 200) cr.chapa({ nome: 'junta', mat: 'madeira-escura', c: [126, v, 0], d: [2, 14, 940] });
  return [...p, ...cr.P];
}

/* a ala */
export function alaItens(nivel) {
  const { L, Z, e, acab: a, yP, yT, zv, vao, vaoAlt, batente: bt } = T;
  const fora = ex(nivel); const out = [];
  const jy0 = yP + T.jan_peitoral; const jy1 = jy0 + T.jan_alt;
  const J1 = [375, 1975]; const J2 = [2850, 4450]; const J3 = [-800, 800];
  const furosFrente = [J1, J2].map(([x0, x1]) => ({ x: [x0, x1], y: [jy0, jy1], z: [Z - e - 100, Z + 100] }));
  const furosFim = [{ x: [L - e - 100, L + 100], y: [jy0, jy1], z: J3 }];
  const furosPart = [{ x: [T.part_x - 100, T.part_x + T.part_esp + 100], y: [yP - 10, vaoAlt], z: [T.porta_z - vao / 2, T.porta_z + vao / 2] }];
  out.push(caixa('piso', 'piso', [40, L + 40], [0, yP], [-Z - 40, Z + 40], { forma: 'piso da ala, de madeira clara, 40 mm além das paredes e no nível do piso da casa' }));
  out.push(caixa('paredes', fora, [0, L], [yP, yT], [-Z, -Z + e - a], { forma: 'parede dos fundos (-z), por fora' }));
  out.push(caixa('paredes', fora, [0, L], [yP, yT], [Z - e + a, Z], { furos: furosFrente, forma: 'parede da frente (+z), com os vãos das duas janelas' }));
  out.push(caixa('paredes', fora, [L - e + a, L], [yP, yT], [-Z + e - a, Z - e + a], { furos: furosFim, forma: 'parede do fim (+x), com o vão da janela' }));
  out.push(caixa('acabamento', 'parede-interna', [0, L - e + a], [yP, yT], [-Z + e - a, -Z + e], { forma: 'acabamento interno dos fundos' }));
  out.push(caixa('acabamento', 'parede-interna', [0, L - e + a], [yP, yT], [Z - e, Z - e + a], { furos: furosFrente, forma: 'acabamento interno da frente' }));
  out.push(caixa('acabamento', 'parede-interna', [L - e, L - e + a], [yP, yT], [-Z + e, Z - e], { furos: furosFim, forma: 'acabamento interno do fim' }));
  out.push(caixa('divisoria', 'parede-interna', [T.part_x, T.part_x + T.part_esp], [yP, yT], [-Z + e, Z - e], { furos: furosPart, forma: 'parede interna entre a sala e o quarto, com a porta de ligação' }));
  out.push(caixa('base', 'bege', [0, L + 40], [yP, yP + T.base_alt], [Z, Z + 40], { forma: 'faixa de base bege da frente' }));
  out.push(caixa('base', 'bege', [0, L + 40], [yP, yP + T.base_alt], [-Z - 40, -Z], { forma: 'faixa de base bege dos fundos' }));
  out.push(caixa('base', 'bege', [L, L + 40], [yP, yP + T.base_alt], [-Z, Z], { forma: 'faixa de base bege do fim' }));
  /* batente de madeira dentro do vão da parede da casa (x -250 a 0) */
  const v = vao / 2;
  out.push(caixa('batente', 'madeira', [-250, 0], [yP, vaoAlt], [zv - v, zv - v + bt], { forma: 'montante do batente' }));
  out.push(caixa('batente', 'madeira', [-250, 0], [yP, vaoAlt], [zv + v - bt, zv + v], { forma: 'montante do batente' }));
  out.push(caixa('batente', 'madeira', [-250, 0], [vaoAlt - bt, vaoAlt], [zv - v + bt, zv + v - bt], { forma: 'travessa do batente' }));
  /* telhado: forro de beiral, águas e cumeeira; começa em x 300, no oitão do telhado da casa */
  out.push(caixa('forro', 'telha-escura', [300, L + T.beiral], [yT, yT + T.forro], [-T.hzTelha, T.hzTelha], { forma: 'laje de forro e beiral da ala' }));
  out.push(aguas('aguas', 'telha', [300, L + T.beiral], [-T.hzTelha, T.hzTelha], yT + T.forro, T.yBeiral + 0, T.yCume));
  return out;
}

const cumeeira = () => {
  const x0 = 300; const x1 = T.L + T.beiral;
  return [
    ['extrusao', { origemId: 900, eixo: 'x', perfil: { circulo: { raio: 0.07, centro: [-m(T.yCume + 70 - 15), 0] } }, segmentosArco: 3, altura: m(x1 - x0 - 80), em: [m(x0 + 40), 0, 0] }],
    ['parte', { nome: 'cumeeira', sel: { origem: { op: 'extrusao', id: 900 } } }],
    ['material', { sel: { origem: { op: 'extrusao', id: 900 } }, usa: 'telha-escura' }],
    ['liso', { sel: { origem: { op: 'extrusao', id: 900 } } }],
  ];
};

/* defeitos e detalhes do telhado e das paredes por nível, como chapas finas */
function extras(nivel) {
  const cr = criador(60000); const { L, Z } = T;
  const A = agua({ hz: T.hzTelha, yBeiral: T.yBeiral, yCume: T.yCume });
  const f = (lado, x, s, d, rot, o) => A.sobre(cr, lado, x, s, d, rot, 0, { o });
  const xc = (300 + L + T.beiral) / 2; const comp = L + T.beiral - 300;
  if (nivel === 1) {
    /* grade de telhas de 300 por 330 mm; só três defeitos na água da frente, todos numa célula, e a calha torta */
    const cel = (c) => 450 + 300 * c; const lin = (k) => 165 + 330 * k;
    const falta = (c, k, n = 1) => f(1, cel(c) + 150 * (n - 1), lin(k), [300 * n - 10, 14, 320], 0, { nome: 'telhaFaltando', mat: 'carvao' });
    falta(3, 3); falta(11, 5, 2);
    falta(7, 1); A.sobre(cr, 1, cel(7), lin(1) + 12, [290, 14, 310], 0, 6, { tilt: 9, o: { nome: 'telhaLevantada', mat: 'telha' } });
    for (let k = 1; k <= 7; k++) f(1, xc, 330 * k, [comp - 100, 8, 24], 0, { nome: 'fiada', mat: 'telha-escura' });
    for (const k of [1, 2, 3, 4]) f(-1, xc, 330 * k, [comp - 100, 8, 24], 0, { nome: 'fiada', mat: 'telha-escura' });
    for (const lado of [1, -1]) [[300, 1900, 140, 1.5], [1950, 3500, 130, -2.5], [3550, L + T.beiral, 155, 2.8]].forEach(([x0, x1, y, t]) => cr.chapa({ nome: 'calha', mat: 'pedra', c: [(x0 + x1) / 2, y + 2700, lado * (T.hzTelha + 38)], d: [x1 - x0, 110, 76], rot: [['z', lado * t]] }));
    /* tijolo aparente: fiadas de junta fina de 200 em 200 mm na frente e no fim, cortadas nos vãos das janelas */
    const sem = (v, vaos, a0, a1) => { const s = []; let x = a0; for (const [p, q] of vaos) { if (v > 940 && v < 2260) { s.push([x, p - 60]); x = q + 60; } } s.push([x, a1]); return s; };
    for (let v = 700; v <= 2600; v += 200) {
      for (const [a0, a1] of sem(v, [[375, 1975], [2850, 4450]], 0, L)) cr.chapa({ nome: 'junta', mat: 'madeira-escura', c: [(a0 + a1) / 2, v, Z + 1], d: [a1 - a0, 14, 2] });
      for (const [a0, a1] of sem(v, [[-800, 800]], -Z, Z)) cr.chapa({ nome: 'junta', mat: 'madeira-escura', c: [L + 1, v, (a0 + a1) / 2], d: [2, 14, a1 - a0] });
    }
  }
  if (nivel === 2) {
    /* calha reta nas duas bordas (pedra), como a do n3: iguala a caixa em z à do n1 e do n3 */
    for (const lado of [1, -1]) cr.chapa({ nome: 'calha', mat: 'pedra', c: [xc, 2700 + 130, lado * (T.hzTelha + 38)], d: [comp, 110, 76] });
  }
  if (nivel === 3) {
    for (const lado of [1, -1]) {
      A.sobre(cr, lado, xc, A.comprimento - 120, [comp - 100, 44, 280], 0, 6, { o: { nome: 'capaCumeeira', mat: 'telha-escura' } });
      for (let k = 1; k <= 7; k++) A.sobre(cr, lado, xc, 340 * k, [comp - 100, 8, 26], 0, 0, { o: { nome: 'fiada', mat: 'telha-escura' } });
      cr.chapa({ nome: 'calha', mat: 'branco-quente', c: [xc, 2700 + 130, lado * (T.hzTelha + 38)], d: [comp, 110, 76] });
    }
    /* friso bege na frente e no fim, e cantoneira no canto */
    cr.chapa({ nome: 'friso', mat: 'bege', c: [L / 2, 2640, Z + 2], d: [L, 100, 4] });
    cr.chapa({ nome: 'friso', mat: 'bege', c: [L + 2, 2640, 0], d: [4, 100, 2 * Z] });
    cr.chapa({ nome: 'cantoneira', mat: 'bege', c: [L + 2, 1650, Z - 60], d: [4, 2100, 120] });
  }
  return cr.P;
}

export function alaPassos(nivel) {
  const itens = alaItens(nivel); const aguasId = itens.findIndex((i) => i.tipo === 'aguas') + 1;
  let p = passosDe(itens, { raio: 20 });
  if (nivel === 1) {
    /* duas telhas da borda de +z faltando (uma e duas), na fiada de baixo: muda a silhueta do beiral */
    const caixaN = (x0, x1) => ({ x: [x0, x1], y: [2740, 3300], z: [T.hzTelha - 309, T.hzTelha + 50] });
    p = entalhar(p, aguasId, [caixaN(1500, 1800), caixaN(3600, 4200)], 7000);
  }
  return [...p, ...cumeeira(), ...extras(nivel)];
}

export const MATERIAIS_ALA = {
  piso: { tipo: 'liso', cor: '#C49A72' }, creme: { tipo: 'liso', cor: '#E9E0CE' }, 'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, 'parede-interna': { tipo: 'liso', cor: '#E9E0CE' }, bege: { tipo: 'liso', cor: '#D3C2A3' },
  madeira: { tipo: 'liso', cor: '#966A4A' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, telha: { tipo: 'liso', cor: '#B05E48' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' }, terra: { tipo: 'liso', cor: '#76583F' },
  carvao: { tipo: 'liso', cor: '#2C2B2D' }, pedra: { tipo: 'liso', cor: '#9A948A' },
};

const ANCORAS = {
  /* o plano do meio da parede da casa (x -125) no centro do vão, y 100: coincide com a ancora-expansao da casa */
  'ancora-casa': [-0.125, 0.1, T.zv / 1000, 0],
  /* vãos de janela: centro da base, no plano do meio da parede; a frente da peça é o lado de fora (+z na parede da frente, giro 0; +x no fim, giro 90) */
  'ancora-janela-1': [1.175, 1.0, (T.Z - T.e / 2) / 1000, 0], /* sala */
  'ancora-janela-2': [3.65, 1.0, (T.Z - T.e / 2) / 1000, 0], /* quarto */
  'ancora-janela-3': [(T.L - T.e / 2) / 1000, 1.0, 0, 90], /* quarto, na parede do fim */
  'ancora-porta-ligacao': [(T.part_x + T.part_esp / 2) / 1000, 0.1, T.porta_z / 1000, 90], /* porta entre a sala e o quarto, que abre para o quarto */
};

export function receitaAla(nivel) {
  const itens = alaItens(nivel); const desc = { 1: 'precária: tijolo aparente, telhado com telhas faltando e calha torta', 2: 'limpa', 3: 'caprichada: pintura branca, friso, telhado alinhado com cumeeira marcada e calha reta' }[nivel];
  const r = paraReceita({
    nome: `jogo-ala-n${nivel}`, desc: `ala de expansão da casa, nível ${nivel} (${desc}): sala e quarto com porta de ligação, 3 janelas com âncora`, TABELA: T, itens, materiais: MATERIAIS_ALA,
    objeto: 'ala de 5000 por 4500 mm colada à parede da direita da casa, dividida em sala e quarto por uma parede interna com porta, telhado de duas águas sob o beiral da casa',
    escala: { medida: 'comprimento', milimetros: 5000 }, criterios: ['ala encostando na garagem (menos de 1 m de passagem)', 'telhado fora do beiral da casa', 'cor fora da paleta v2'],
  });
  r.TOPO = { origem: 'alinhada ao mundo, sai da parede da direita da casa para +x; a ancora-casa coincide com a ancora-expansao da casa', frenteDaPeca: '+z', ...ANCORAS };
  Object.defineProperty(r, 'PASSOS', { get() { return alaPassos(nivel); }, enumerable: true });
  return r;
}

export function receitaTampa(nivel, parte = 'baixa') {
  const itens = tampaItens(nivel, parte); const [y0, y1] = parte === 'baixa' ? [0, Y_CORTE_TAMPA] : [Y_CORTE_TAMPA, 2200];
  const r = paraReceita({
    nome: `jogo-casa-jogador-tampa-${parte}-n${nivel}`, desc: `tampa do vão da ala na parede da direita da casa, parte ${parte} (y ${y0} a ${y1}), nível ${nivel}`, TABELA: { larg: 1000, alt: y1 - y0, parede: 250 }, itens, materiais: MATERIAIS_ALA,
    objeto: `parte ${parte} (y ${y0} a ${y1}) do bloco de parede de 1000 por 2200 por 250 mm que fecha o vão da ala, igual à parede da casa do nível, cortado no topo da mureta`, escala: { medida: 'altura', milimetros: y1 - y0 }, criterios: ['vão diferente de 1000 mm', 'corte fora de y 600', 'cor fora da paleta v2'],
  });
  r.TOPO = { origem: 'centro do vão na espessura da parede, no chão; alinhada ao mundo (fora para +x)', frenteDaPeca: '+z', 'ancora-expansao': [0, 0.1, 0, 0] };
  Object.defineProperty(r, 'PASSOS', { get() { return tampaPassos(nivel, parte); }, enumerable: true });
  return r;
}
