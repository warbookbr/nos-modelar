/* Os três níveis da casa do jogador (rascunho fora dos gates): o n2 é a casa de antes, limpa; o n1 é precário (reboco descascado com tijolo à mostra, umidade perto do chão, rachaduras, telhado com telhas
 * desalinhadas, faltando e quebradas, remendos de lona e de telha de outra cor, calha torta); o n3 é caprichado (pintura nova, frisos, telhado alinhado com a cumeeira bem marcada, calha reta).
 * Tudo entra como chapas finas rentes às faces (de 1 a 3 mm nas faces de fora, para não mexer na caixa da peça; de 3 a 9 mm nas de dentro), sem geometria pesada. Mesma pegada, origem e âncoras nos três níveis:
 * as chapas de fora são simétricas, e a fachada leva quatro calços de 3 mm (um em cada extremo) em todos os níveis, para a caixa e o centro serem os mesmos. */
import { criador, agua, prng } from './chapas.js';

const HX = 3500; const HZ = 2750; const E = 250; const FUNDO_I = -HZ + E; const ESQ_I = -HX + E;

/* chapa rente a uma parede: u é a posição ao longo da parede (x nas faces de z, z nas faces de x), v a altura; esp a espessura; rot gira no plano da parede */
function naParede(cr, face, { nome, mat, u, v, w, h, esp, off = 0, rot = 0 }) {
  if (face === 'fundoI') cr.chapa({ nome, mat, c: [u, v, FUNDO_I + off + esp / 2], d: [w, h, esp], rot: [['z', rot]] });
  else if (face === 'esqI') cr.chapa({ nome, mat, c: [ESQ_I + off + esp / 2, v, u], d: [esp, h, w], rot: [['x', rot]] });
  else if (face === 'frenteO') cr.chapa({ nome, mat, c: [u, v, HZ + off + esp / 2], d: [w, h, esp], rot: [['z', rot]] });
  else if (face === 'direitaO') cr.chapa({ nome, mat, c: [HX + off + esp / 2, v, u], d: [esp, h, w], rot: [['x', rot]] });
}

/* mancha de reboco caído: orla de reboco mais escuro, tijolo por baixo, um pedaço menor ao lado e, nas faces de dentro, duas juntas de argamassa */
function tijolo(cr, face, u, v, w, h, k, r, juntas) {
  const rot = Math.round((r() - 0.5) * 16);
  naParede(cr, face, { nome: 'orla', mat: 'bege', u, v, w: w + 70, h: h + 70, esp: 1 * k, rot });
  naParede(cr, face, { nome: 'tijolo', mat: 'telha', u, v, w, h, esp: 2 * k, rot });
  naParede(cr, face, { nome: 'tijolo', mat: 'telha-escura', u: u + w * 0.42, v: v - h * 0.38, w: w * 0.45, h: h * 0.5, esp: 3 * k, rot: -rot });
  if (juntas) for (const f of [-0.2, 0.2]) naParede(cr, face, { nome: 'junta', mat: 'bege', u, v: v + h * f, w: w * 0.9, h: 14, esp: 3 * k, rot });
}
/* umidade: duas faixas de bege escuro, a de baixo mais larga */
function umidade(cr, face, u, v, w, h, k, r) {
  naParede(cr, face, { nome: 'umidade', mat: 'bege', u, v, w, h, esp: 1 * k, rot: Math.round((r() - 0.5) * 6) });
  naParede(cr, face, { nome: 'umidade', mat: 'bege', u: u + (r() - 0.5) * 100, v: v + h * 0.35, w: w * 0.6, h: h * 0.7, esp: 1 * k, rot: Math.round((r() - 0.5) * 12) });
}
/* rachadura em zigue-zague de segmentos finos que vão de (u, v) para cima ou para baixo */
function rachadura(cr, face, u, v, segs, k, r, sobe = 1) {
  let uu = u; let vv = v;
  segs.forEach((s, i) => {
    const ang = (i % 2 ? -1 : 1) * (14 + r() * 16);
    const a = ((90 - ang * sobe) * Math.PI) / 180; const du = Math.cos(a) * s * (i % 2 ? -0.5 : 0.7) + (i % 2 ? 0 : s * 0.2); const dv = Math.abs(Math.sin(a)) * s * sobe;
    const cu = uu + du / 2; const cv = vv + dv / 2; const comp = Math.hypot(du, dv); const rot = (Math.atan2(du, dv) * 180) / Math.PI;
    naParede(cr, face, { nome: 'rachadura', mat: 'madeira-escura', u: cu, v: cv, w: 14, h: comp, esp: 3 * k, rot: -rot });
    uu += du; vv += dv;
  });
}

/* n1: paredes de tijolo aparente, sem reboco. Troca a cor das paredes de fora (creme) para telha-escura, as muretas de baixo (faixa úmida mais escura) para terra, e deixa as divisórias de dentro e as faces de dentro como estão.
 * Cada `material` creme vem logo depois do `parte` da peça; o nome da parte decide a cor. */
export function tijoloAparente(passos, aparte) {
  let nome = ''; return passos.map((p) => {
    if (p[0] === 'parte') nome = p[1].nome;
    if (p[0] === 'material' && p[1].usa === 'creme' && aparte[nome]) return [p[0], { ...p[1], usa: aparte[nome] }];
    return p;
  });
}

/* ---- CASA (corpo) ---- */
export function extrasCasa(nivel) {
  const cr = criador(60000); const r = prng(20261301 + nivel);
  if (nivel === 1) {
    /* de dentro: as faces que a câmera do jogo vê (fundo e esquerda); k = 3 mm */
    const k = 3;
    [[-2750, 330, 700, 440], [-850, 300, 560, 380], [650, 340, 620, 420], [2150, 320, 700, 400]].forEach(([u, v, w, h]) => umidade(cr, 'fundoI', u, v, w, h, k, r));
    [[-600, 360, 800, 480], [1450, 320, 700, 420], [-2200, 340, 520, 400]].forEach(([u, v, w, h]) => umidade(cr, 'esqI', u, v, w, h, k, r));
    rachadura(cr, 'fundoI', 1560, 1650, [320, 300, 280], k, r); rachadura(cr, 'fundoI', -3050, 900, [330, 320, 300], k, r);
    rachadura(cr, 'esqI', -1000, 1250, [300, 330, 280], k, r, -1); rachadura(cr, 'esqI', 2100, 2560, [280, 300, 260], k, r, -1);
  }
  if (nivel === 3) {
    const k = 3; const cn = 'branco-quente';
    for (const [u, w] of [[0, 6500]]) naParede(cr, 'fundoI', { nome: 'friso', mat: cn, u, v: 2640, w, h: 120, esp: 5 * k });
    naParede(cr, 'esqI', { nome: 'friso', mat: cn, u: 0, v: 2640, w: 5000, h: 120, esp: 5 * k });
    /* friso médio, em duas fiadas finas, nas faces de fundo e esquerda, fora dos vãos */
    naParede(cr, 'fundoI', { nome: 'friso', mat: 'bege', u: 2050, v: 900, w: 2400, h: 40, esp: 3 * k });
    naParede(cr, 'fundoI', { nome: 'friso', mat: 'bege', u: -2250, v: 900, w: 1900, h: 40, esp: 3 * k });
    naParede(cr, 'esqI', { nome: 'friso', mat: 'bege', u: 1500, v: 900, w: 2000, h: 40, esp: 3 * k });
    /* rodapé alto e novo, branco, interrompido no vão da expansão */
    naParede(cr, 'fundoI', { nome: 'rodapeNovo', mat: cn, u: -2290, v: 210, w: 1920, h: 220, esp: 6 * k });
    naParede(cr, 'fundoI', { nome: 'rodapeNovo', mat: cn, u: 1500, v: 210, w: 3540, h: 220, esp: 6 * k });
    naParede(cr, 'esqI', { nome: 'rodapeNovo', mat: cn, u: 0, v: 210, w: 5000, h: 220, esp: 6 * k });
  }
  return cr.P;
}

/* ---- FACHADA ---- */
export function extrasFachada(nivel) {
  const cr = criador(60000);
  const cc = nivel === 1 ? 'telha-escura' : 'creme';
  /* calços de 3 mm, um em cada extremo da caixa, em todos os níveis (mesma caixa e mesmo centro) */
  cr.chapa({ nome: 'calco', mat: cc, c: [0, 1500, HZ + 1.5], d: [200, 200, 3] });
  cr.chapa({ nome: 'calco', mat: cc, c: [HX + 1.5, 1500, 0], d: [3, 200, 200] });
  cr.chapa({ nome: 'calco', mat: cc, c: [-HX - 1.5, 1500, HZ - 125], d: [3, 200, 200] });
  cr.chapa({ nome: 'calco', mat: cc, c: [HX - 125, 1500, -2500 - 1.5], d: [200, 200, 3] });
  if (nivel === 1) {
    /* tijolo aparente: fiadas de junta fina (14 mm) em chapas de 2 mm, de 200 em 200 mm de y 700 a 2600, cortadas nos vãos da porta (x 1300 a 2300, até y 2200) e da janela (x -2300 a -700, y 1000 a 2200) */
    const cortes = (v) => { const vaos = []; if (v < 2300) vaos.push([1240, 2360]); if (v > 940 && v < 2260) vaos.push([-2360, -640]); vaos.sort((p, q) => p[0] - q[0]); const seg = []; let x = -3500; for (const [a0, a1] of vaos) { seg.push([x, a0]); x = a1; } seg.push([x, 3500]); return seg; };
    for (let v = 700; v <= 2600; v += 200) for (const [a0, a1] of cortes(v)) naParede(cr, 'frenteO', { nome: 'junta', mat: 'madeira-escura', u: (a0 + a1) / 2, v, w: a1 - a0, h: 14, esp: 2 });
    /* na parede da direita as fiadas pulam o vão da ala (z -1700 a -700, até y 2200) */
    for (let v = 700; v <= 2600; v += 200) for (const [a0, a1] of (v < 2260 ? [[-2450, -1760], [-640, 2450]] : [[-2450, 2450]])) naParede(cr, 'direitaO', { nome: 'junta', mat: 'madeira-escura', u: (a0 + a1) / 2, v, w: a1 - a0, h: 14, esp: 2 });
  }
  if (nivel === 3) {
    const f = 'bege'; const k = 3;
    for (const [face, u0, w] of [['frenteO', 0, 7000], ['direitaO', 0, 5000]]) {
      naParede(cr, face, { nome: 'friso', mat: f, u: u0, v: 2640, w, h: 100, esp: k });
      if (face === 'direitaO') for (const [a0, a1] of [[-2450, -1760], [-640, 2450]]) naParede(cr, face, { nome: 'friso', mat: f, u: (a0 + a1) / 2, v: 680, w: a1 - a0, h: 120, esp: k });
      else naParede(cr, face, { nome: 'friso', mat: f, u: u0, v: 680, w, h: 120, esp: k });
    }
    for (const u of [-3440, 3440]) naParede(cr, 'frenteO', { nome: 'cantoneira', mat: f, u, v: 1650, w: 120, h: 2100, esp: k });
    for (const u of [-2440, 2440]) naParede(cr, 'direitaO', { nome: 'cantoneira', mat: f, u, v: 1650, w: 120, h: 2100, esp: k });
    /* guarnição da porta (x 1300 a 2300, até y 2200) e da janela da frente (x -2300 a -700, y 1000 a 2200) */
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: 1240, v: 1450, w: 100, h: 1700, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: 2360, v: 1450, w: 100, h: 1700, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: 1800, v: 2270, w: 1220, h: 110, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: -2360, v: 1600, w: 100, h: 1420, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: -640, v: 1600, w: 100, h: 1420, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: -1500, v: 2270, w: 1820, h: 110, esp: k });
    naParede(cr, 'frenteO', { nome: 'guarnicao', mat: f, u: -1500, v: 940, w: 1820, h: 110, esp: k });
  }
  return cr.P;
}

/* ---- TELHADO ---- */
export function extrasTelhado(nivel) {
  const cr = criador(60000);
  const hz = 3050; const A = agua({ hz, yBeiral: 220, yCume: 1360 });
  const f = (lado, x, s, d, rot, o, tilt = 0) => A.sobre(cr, lado, x, s, d, rot, 0, { tilt, o });
  if (nivel === 1) {
    /* grade de telhas de 300 por 330 mm (coluna c no x -3600 + 300 c, fiada k no s 165 + 330 k); só quatro defeitos na água da frente, sempre numa célula da grade, e nenhuma cor fora a da telha e a da sombra */
    const cel = (c) => -3600 + 300 * c; const lin = (k) => 165 + 330 * k;
    const falta = (c, k, n = 1) => f(1, cel(c) + 150 * (n - 1), lin(k), [300 * n - 10, 14, 320], 0, { nome: 'telhaFaltando', mat: 'carvao' });
    falta(6, 3); falta(15, 5, 2);
    /* telha levantada: célula escura por baixo e telha subindo pela borda de baixo, a que fica mais perto do beiral */
    falta(10, 1); A.sobre(cr, 1, cel(10), lin(1) + 12, [290, 14, 310], 0, 6, { tilt: 9, o: { nome: 'telhaLevantada', mat: 'telha' } });
    /* telha desalinhada: escorregou 70 mm na fiada e 40 mm de lado, deixando uma fresta escura */
    falta(19, 6); A.sobre(cr, 1, cel(19) + 40, lin(6) + 70, [290, 14, 310], 0, 3, { o: { nome: 'telhaDesalinhada', mat: 'telha' } });
    /* fiadas retas nas divisas das telhas (linha de sombra), nas duas águas */
    for (let kk = 1; kk <= 8; kk++) f(1, 0, 330 * kk, [7000, 8, 24], 0, { nome: 'fiada', mat: 'telha-escura' });
    for (const kk of [1, 2, 3, 4]) f(-1, 0, 330 * kk, [7000, 8, 24], 0, { nome: 'fiada', mat: 'telha-escura' });
    /* calha torta: três trechos, cada um com altura e inclinação diferentes, com vão entre eles, nas duas bordas (a de trás quase não aparece) */
    for (const lado of [1, -1]) [[-3800, -1500, 140, 1.5], [-1450, 1250, 130, -2.5], [1350, 3800, 155, 2.8]].forEach(([a, b, y, t]) => cr.chapa({ nome: 'calha', mat: 'pedra', c: [(a + b) / 2, y, lado * (hz + 38)], d: [b - a, 110, 76], rot: [['z', lado * t]] }));
  }
  if (nivel === 2) {
    /* calha reta nas duas bordas, como a do n3 (pedra): iguala a caixa do n2 (6,25 m em z) à do n1 e do n3, que tinham calha e deixavam o n2 com 15 cm a menos de beiral */
    for (const lado of [1, -1]) cr.chapa({ nome: 'calha', mat: 'pedra', c: [0, 130, lado * (hz + 38)], d: [7600, 110, 76] });
  }
  if (nivel === 3) {
    /* cumeeira bem marcada (duas abas largas) e fiadas retas; calha reta e branca nas duas bordas */
    for (const lado of [1, -1]) {
      A.sobre(cr, lado, 0, A.comprimento - 120, [7500, 44, 280], 0, 6, { o: { nome: 'capaCumeeira', mat: 'telha-escura' } });
      for (let kk = 1; kk <= 8; kk++) A.sobre(cr, lado, 0, 340 * kk, [7400, 8, 26], 0, 0, { o: { nome: 'fiada', mat: 'telha-escura' } });
      cr.chapa({ nome: 'calha', mat: 'branco-quente', c: [0, 130, lado * (hz + 38)], d: [7600, 110, 76] });
    }
  }
  return cr.P;
}

export const MATERIAIS_EXTRA = {
  'branco-quente': { tipo: 'liso', cor: '#F5F2EB' }, bege: { tipo: 'liso', cor: '#D3C2A3' }, telha: { tipo: 'liso', cor: '#B05E48' }, 'telha-escura': { tipo: 'liso', cor: '#86453A' }, carvao: { tipo: 'liso', cor: '#2C2B2D' },
  azul: { tipo: 'liso', cor: '#3D6FC4' }, 'azul-escuro': { tipo: 'liso', cor: '#2E4C80' }, vermelho: { tipo: 'liso', cor: '#BE544F' }, 'madeira-clara': { tipo: 'liso', cor: '#C49A72' }, 'madeira-escura': { tipo: 'liso', cor: '#634632' },
  pedra: { tipo: 'liso', cor: '#9A948A' }, terra: { tipo: 'liso', cor: '#76583F' }, creme: { tipo: 'liso', cor: '#E9E0CE' },
};

/* n3: pintura nova, as paredes de creme passam a branco-quente (o resto da receita é o da casa) */
export const pintura = (passos, de, para) => passos.map((p) => (p[0] === 'material' && p[1].usa === de ? [p[0], { ...p[1], usa: para }] : p));
