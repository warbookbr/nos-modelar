/* jogo-garagem-n1 — cobertura simples em pilares, com cara de abandonada (nível 1, rascunho fora dos gates): piso de cimento rachado com mato nas frestas, quatro pilares de madeira (um torto, um remendado),
 * telhado de duas águas com telhas faltando e quebradas. Mesma pegada, origem e frente dos níveis 2 e 3: 4 por 6 m, origem no centro da base, frente (abertura) em +z.
 * O piso sobe 80 mm (os outros níveis também), 30 mm acima da placa de grama de 50 mm, para não brigar com ela (z-fighting). */
import { caixa, aguas, passosDe, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';
import { criador, agua, prng, entalhar } from '../../../rascunho-jogo/chapas.js';

export const TABELA = { larg: 4000, prof: 6000, piso: 80, pilar: 160, pilar_alt: 2450, beiral: 100, cume: 700, raio: 40 };

export function itens(T) {
  const hx = T.larg / 2; const hz = T.prof / 2; const p = T.pilar; const yb = T.piso + T.pilar_alt;
  const pilar = (nome, x0, z0) => caixa(nome, 'madeira', [x0, x0 + p], [T.piso, yb], [z0, z0 + p], { forma: 'pilar quadrado de 160 mm de madeira, num canto' });
  return [
    caixa('piso', 'pedra-clara', [-hx, hx], [0, T.piso], [-hz, hz], { forma: 'piso de cimento de 4 por 6 m e 80 mm' }),
    pilar('pilar', -hx + 20, -hz + 20), pilar('pilar', hx - 20 - p, -hz + 20), pilar('pilar', -hx + 20, hz - 20 - p), /* o quarto pilar (frente, direita) é o torto, feito à parte */
    aguas('telhado', 'telha-escura', [-hx, hx], [-hz, hz], yb - 20, yb + T.beiral, yb + T.cume),
  ];
}

/* o abandono: pilar torto, remendos, rachaduras com mato e o telhado quebrado */
export function abandono(T) {
  const { P, chapa, cone } = criador(60000);
  const hx = T.larg / 2; const hz = T.prof / 2; const p = T.pilar; const yb = T.piso + T.pilar_alt; const r = prng(20261211);
  /* pilar torto: gira 3 graus em torno do pé, para dentro em x; leva um calço de tábua no pé */
  chapa({ nome: 'pilarTorto', mat: 'madeira', c: [hx - 20 - p / 2, T.piso, hz - 20 - p / 2], d: [p, T.pilar_alt, p], rot: [['z', 3]], base: true });
  chapa({ nome: 'remendo', mat: 'madeira-clara', c: [hx - 20 - p / 2 - 40, T.piso + 60, hz - 20 - p / 2 + 100], d: [90, 500, 30], rot: [['z', 3]], base: true });
  /* pilar remendado (fundo, esquerda): tala de duas tábuas claras presas por duas cintas escuras */
  const px = -hx + 20 + p / 2; const pz = -hz + 20 + p / 2;
  chapa({ nome: 'remendo', mat: 'madeira-clara', c: [px + p / 2 + 14, T.piso + 900, pz], d: [28, 800, 120] });
  chapa({ nome: 'remendo', mat: 'madeira-clara', c: [px, T.piso + 900, pz + p / 2 + 14], d: [120, 800, 28] });
  for (const y of [1000, 1500]) chapa({ nome: 'cinta', mat: 'carvao', c: [px, T.piso + y, pz], d: [p + 60, 40, p + 60] });
  /* piso: uma placa de cimento de outra cor (mais escura, 3 mm acima) e três faixas de mato de 60 mm nas juntas, com tufos */
  chapa({ nome: 'placaRemendo', mat: 'pedra', c: [500, T.piso + 1.5, 900], d: [1300, 3, 1100] });
  const faixa = (x0, z0, segs, rumo) => { let x = x0; let z = z0; let a = rumo; segs.forEach((s, k) => { a += (k % 2 ? -1 : 1) * (22 + r() * 18); const rad = (a * Math.PI) / 180; const cx = x + (Math.sin(rad) * s) / 2; const cz = z + (Math.cos(rad) * s) / 2; chapa({ nome: 'matoFaixa', mat: k % 2 ? 'folha' : 'grama', c: [cx, T.piso + 6, cz], d: [60, 12, s], rot: [['y', a]] }); x += Math.sin(rad) * s; z += Math.cos(rad) * s; cone({ nome: 'mato', mat: k % 2 ? 'grama' : 'folha', c: [x, T.piso, z], r: 55, h: 190 + Math.round(r() * 100) }); }); };
  faixa(-900, -2700, [800, 700, 800], 8);
  faixa(1000, -900, [700, 650, 700], -12);
  faixa(-700, 600, [650, 700], 4);
  /* telhado: grade de telhas de 300 por 320 mm; poucos defeitos, sempre na grade (1 ou 2 telhas) */
  const A = agua({ hz, yBeiral: yb + T.beiral, yCume: yb + T.cume });
  const cel = (c) => -1800 + 300 * c; const lin = (k) => 160 + 320 * k;
  const falta = (lado, c, k, n = 1) => A.sobre({ chapa }, lado, cel(c) + (150 * (n - 1)), lin(k), [300 * n - 10, 12, 310], 0, 0, { o: { nome: 'telhaFaltando', mat: 'carvao' } });
  /* telha levantada: a célula fica escura por baixo e a telha, na cor do telhado, sobe pela borda de baixo */
  const levanta = (lado, c, k) => { falta(lado, c, k); A.sobre({ chapa }, lado, cel(c), lin(k) + 10, [290, 12, 300], 0, 6, { tilt: 9, o: { nome: 'telhaLevantada', mat: 'telha-escura' } }); };
  falta(1, 4, 3); levanta(1, 10, 6); falta(-1, 6, 4, 2);
  for (let k = 1; k <= 8; k++) A.sobre({ chapa }, 1, 0, 320 * k, [3800, 8, 22], 0, 0, { o: { nome: 'fiada', mat: 'telha' } });
  return P;
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' }, madeira: { tipo: 'liso', cor: '#966A4A' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' }, telha: { tipo: 'liso', cor: '#B05E48' }, folha: { tipo: 'liso', cor: '#4E7A47' }, grama: { tipo: 'liso', cor: '#73985A' } };

const it = itens(TABELA);
const receita = paraReceita({
  nome: 'jogo-garagem-n1', desc: 'cobertura de carro abandonada em quatro pilares de madeira (um torto, um remendado), piso rachado com mato, telhado quebrado, 4 por 6 m', TABELA, itens: it, materiais: MATERIAIS,
  objeto: 'cobertura de carro de 4 por 6 m com cara de abandonada: piso de cimento rachado com mato, quatro pilares de madeira (um torto e um remendado) e telhado de duas águas com telhas quebradas ou faltando, aberta', escala: { medida: 'comprimento', milimetros: 6000 },
  criterios: ['pegada diferente de 4 por 6 m', 'pilar fora do canto', 'cor fora da paleta v2', 'mais de 900 triângulos'],
});
Object.defineProperty(receita, 'PASSOS', { get() { const hz = this.PARAMS.prof / 2; const yb = this.PARAMS.piso + this.PARAMS.pilar_alt; /* duas telhas da borda de +z faltando: uma e duas */ return [...entalhar(passosDe(it, this.PARAMS), 5, [{ x: [-1350, -1050], y: [yb - 120, yb + 300], z: [hz - 330, hz + 100] }, { x: [450, 1050], y: [yb - 120, yb + 300], z: [hz - 330, hz + 100] }], 9005), ...abandono(this.PARAMS)]; }, enumerable: true });
receita.TOPO = { origem: 'chão, no centro da pegada de 4 por 6 m; y para cima', frenteDaPeca: '+z', 'ancora-carro': [0, 0.08, 0, 0], 'ancora-entrada': [0, 0, 3, 0] };
export default receita;
