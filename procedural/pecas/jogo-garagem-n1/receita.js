/* jogo-garagem-n1 — cobertura simples em pilares, com cara de abandonada (nível 1, rascunho fora dos gates): piso de cimento rachado com mato nas frestas, quatro pilares de madeira (um torto, um remendado),
 * telhado de duas águas com telhas faltando e quebradas. Mesma pegada, origem e frente dos níveis 2 e 3: 4 por 6 m, origem no centro da base, frente (abertura) em +z.
 * O piso sobe 80 mm (os outros níveis também), 30 mm acima da placa de grama de 50 mm, para não brigar com ela (z-fighting). */
import { caixa, aguas, passosDe, paraReceita } from '../../../rascunho-jogo/vizinha-base.js';
import { criador, agua, prng } from '../../../rascunho-jogo/chapas.js';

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
  /* piso rachado: três rachaduras em zigue-zague e tufos de mato nas frestas */
  const yP = T.piso + 3;
  const rachadura = (x0, z0, segs, rumo) => { let x = x0; let z = z0; let a = rumo; segs.forEach((s, k) => { a += (k % 2 ? -1 : 1) * (28 + r() * 20); const rad = (a * Math.PI) / 180; const cx = x + (Math.sin(rad) * s) / 2; const cz = z + (Math.cos(rad) * s) / 2; chapa({ nome: 'rachadura', mat: 'pedra', c: [cx, yP, cz], d: [28, 6, s], rot: [['y', a]] }); x += Math.sin(rad) * s; z += Math.cos(rad) * s; if (k % 2 === 0) cone({ nome: 'mato', mat: k % 4 === 0 ? 'folha' : 'grama', c: [x, T.piso, z], r: 55, h: 210 + Math.round(r() * 120) }); }); };
  rachadura(-900, -2700, [700, 600, 650, 700, 500, 600], 10);
  rachadura(700, -1200, [600, 550, 650, 500, 550], -15);
  rachadura(-600, 800, [500, 600, 450, 550], 5);
  cone({ nome: 'mato', mat: 'grama', c: [1500, T.piso, 2400], r: 55, h: 230 }); cone({ nome: 'mato', mat: 'folha', c: [-1400, T.piso, -400], r: 50, h: 200 });
  /* telhado: buracos (telha faltando, deixa ver o vão escuro), cacos tortos e uma telha fora de cor */
  const A = agua({ hz, yBeiral: yb + T.beiral, yCume: yb + T.cume });
  [[-1100, 900, 700, 520, 8], [900, 1700, 560, 420, -12], [-300, 2300, 480, 380, 5]].forEach(([x, s, w, d, rot]) => A.sobre({ chapa }, 1, x, s, [w, 12, d], rot, 0, { o: { nome: 'buraco', mat: 'carvao' } }));
  [[1500, 700, 560, 400, 6], [-1500, 1700, 500, 380, -9]].forEach(([x, s, w, d, rot]) => A.sobre({ chapa }, -1, x, s, [w, 12, d], rot, 0, { o: { nome: 'buraco', mat: 'carvao' } }));
  [[-1100, 560, 3, 8], [-1100, 1300, 3, 3], [900, 1300, 4, 2], [200, 2000, 5, -2], [1700, 1700, 4, 10], [-200, 700, 3, 7]].forEach(([x, s, w, t]) => A.sobre({ chapa }, 1, x + (r() - 0.5) * 80, s, [w * 100, 14, 360], Math.round((r() - 0.5) * 24), 0, { tilt: t * 1.5, o: { nome: 'caco', mat: 'telha' } }));
  A.sobre({ chapa }, 1, -1500, 1300, [520, 10, 420], -4, 0, { o: { nome: 'telhaOutraCor', mat: 'madeira-clara' } });
  A.sobre({ chapa }, 1, 1550, 2500, [460, 10, 360], 6, 0, { o: { nome: 'telhaOutraCor', mat: 'vermelho' } });
  /* fiadas tortas: linhas finas de telha escura, deslocadas e giradas ao acaso, com falhas */
  for (let k = 1; k <= 8; k++) {
    const g0 = -1900 + Math.round(r() * 500); const g1 = g0 + 1300 + Math.round(r() * 500); const h0 = g1 + 250 + Math.round(r() * 300); const h1 = Math.min(1900, h0 + 900 + Math.round(r() * 800));
    for (const [x0, x1] of [[g0, g1], [h0, h1]]) if (x1 - x0 > 200) A.sobre({ chapa }, 1, (x0 + x1) / 2, 330 * k + Math.round((r() - 0.5) * 60), [x1 - x0, 8, 26], Math.round((r() - 0.5) * 3), 0, { o: { nome: 'fiada', mat: 'madeira-escura' } });
  }
  return P;
}

export const MATERIAIS = { 'pedra-clara': { tipo: 'liso', cor: '#CFCAC1' }, pedra: { tipo: 'liso', cor: '#9A948A' }, madeira: { tipo: 'liso', cor: '#966A4A' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' }, carvao: { tipo: 'liso', cor: '#2C2B2D' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' }, telha: { tipo: 'liso', cor: '#B05E48' }, vermelho: { tipo: 'liso', cor: '#BE544F' }, folha: { tipo: 'liso', cor: '#4E7A47' }, grama: { tipo: 'liso', cor: '#73985A' } };

const it = itens(TABELA);
const receita = paraReceita({
  nome: 'jogo-garagem-n1', desc: 'cobertura de carro abandonada em quatro pilares de madeira (um torto, um remendado), piso rachado com mato, telhado quebrado, 4 por 6 m', TABELA, itens: it, materiais: MATERIAIS,
  objeto: 'cobertura de carro de 4 por 6 m com cara de abandonada: piso de cimento rachado com mato, quatro pilares de madeira (um torto e um remendado) e telhado de duas águas com telhas quebradas ou faltando, aberta', escala: { medida: 'comprimento', milimetros: 6000 },
  criterios: ['pegada diferente de 4 por 6 m', 'pilar fora do canto', 'cor fora da paleta v2', 'mais de 900 triângulos'],
});
Object.defineProperty(receita, 'PASSOS', { get() { return [...passosDe(it, this.PARAMS), ...abandono(this.PARAMS)]; }, enumerable: true });
receita.TOPO = { origem: 'chão, no centro da pegada de 4 por 6 m; y para cima', frenteDaPeca: '+z', 'ancora-carro': [0, 0.08, 0, 0], 'ancora-entrada': [0, 0, 3, 0] };
export default receita;
