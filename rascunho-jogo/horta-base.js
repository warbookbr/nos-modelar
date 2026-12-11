/* Gerador das três hortas do jogo (rascunho fora dos gates). Medidas em mm, convertidas para metro num lugar só (m).
 * Pegadas diferentes por nível: n1 4 por 3 m, n2 5 por 3,5 m (5 m em x, a frente), n3 8 por 5 m (túnel de 8 m em x, arcos de 5 m em z). Origem no chão, no centro da borda da frente (z = 0 na frente, a peça cresce para -z); frente +z.
 * n1: três canteiros no chão, de tábua ou tijolo, com mudas. n2: estrutura de madeira coberta por inteiro de tela de tela de sombreamento (teto e as quatro laterais), com uma portinha na lateral esquerda (-x) e quatro canteiros vistos através da tela.
 * n3: túnel de arcos escuros ao longo de x, plástico de estufa (translúcido) cobrindo tudo, inclusive as duas pontas em semicírculo, porta na ponta esquerda (-x) e quatro canteiros vistos através do plástico.
 * Os dois materiais translúcidos (tela-sombreamento e plastico-estufa) são a única exceção de transparência do guia v2. */
import { caixa, passosDe, m } from './vizinha-base.js';

export const TABELA = {
  n1: { larg: 4000, prof: 3000, placa: 40 },
  n2: { larg: 5000, prof: 3500, placa: 40, poste: 140, altura: 2200, viga: 120, tela: 30, porta: 700, portaAlt: 1900, batente: 60 },
  n3: { larg: 8000, prof: 5000, placa: 40, semiH: 2500, arcoEsp: 80, arcoLarg: 100, plasticoEsp: 40, seg: 3, arcos: 4, porta: 1000, portaAlt: 2000, batente: 60 },
};

const alturaCanteiro = 200; const tabua = 70;

/* canteiro: moldura (caixa maior) e terra (caixa menor que sobe 20 mm acima da borda); cx, cz = centro; cl x cp = tamanho */
function canteiro(cx, cz, cl, cp, y0, matMoldura, alt = alturaCanteiro) {
  return [
    caixa('canteiro', matMoldura, [cx - cl / 2, cx + cl / 2], [y0, y0 + alt], [cz - cp / 2, cz + cp / 2], { forma: `moldura de tábua do canteiro de ${cl} por ${cp} mm` }),
    caixa('terra', 'terra', [cx - cl / 2 + tabua, cx + cl / 2 - tabua], [y0 + alt - 20, y0 + alt + 20], [cz - cp / 2 + tabua, cz + cp / 2 - tabua], { forma: 'terra do canteiro, 20 mm acima da borda' }),
  ];
}
/* mudas: cones de lathe em fileira ao longo de x no centro do canteiro */
function mudas(cx, cz, cl, y, n, cor, raio, alt) {
  const passo = (cl - 2 * tabua - 2 * raio) / (n - 1);
  return Array.from({ length: n }, (_, k) => ({ tipo: 'muda', nome: 'mudas', mat: cor, x: cx - (cl - 2 * tabua - 2 * raio) / 2 + k * passo, z: cz, y, raio, alt, forma: 'muda em cone sobre a terra' }));
}

export function itens(nivel) {
  const L = [];
  if (nivel === 1) {
    const T = TABELA.n1; const y0 = T.placa;
    L.push(caixa('chao', 'grama-clara', [-T.larg / 2, T.larg / 2], [0, T.placa], [-T.prof, 0], { forma: 'placa de grama de 4 por 3 m' }));
    const camas = [[-1000, -800, 'madeira'], [1000, -800, 'telha-escura'], [0, -2150, 'madeira-clara']];
    camas.forEach(([cx, cz, mat], i) => { L.push(...canteiro(cx, cz, 1500, 700, y0, mat), ...mudas(cx, cz, 1500, y0 + alturaCanteiro + 10, 3, i === 1 ? 'folha-escura' : 'folha', 150, 160)); });
    return L;
  }
  if (nivel === 2) {
    const T = TABELA.n2; const y0 = T.placa; const hx = T.larg / 2; const p = T.poste; const H = T.altura; const t = T.tela; const zp = -T.prof / 2; /* centro da portinha em z */
    L.push(caixa('chao', 'bege', [-hx, hx], [0, T.placa], [-T.prof, 0], { forma: 'placa de piso de 5 por 3,5 m' }));
    for (const [x0, z0] of [[-hx, -p], [hx - p, -p], [-hx, -T.prof], [hx - p, -T.prof], [-p / 2, -p], [-p / 2, -T.prof]]) L.push(caixa('estrutura', 'madeira-escura', [x0, x0 + p], [y0, y0 + H], [z0, z0 + p], { forma: 'poste quadrado de madeira de 140 mm' }));
    const yv = y0 + H - T.viga;
    L.push(caixa('estrutura', 'madeira', [-hx, hx], [yv, y0 + H], [-p, 0], { forma: 'viga da frente' }), caixa('estrutura', 'madeira', [-hx, hx], [yv, y0 + H], [-T.prof, -T.prof + p], { forma: 'viga do fundo' }),
      caixa('estrutura', 'madeira', [-hx, -hx + p], [yv, y0 + H], [-T.prof + p, -p], { forma: 'viga da esquerda' }), caixa('estrutura', 'madeira', [hx - p, hx], [yv, y0 + H], [-T.prof + p, -p], { forma: 'viga da direita' }));
    /* a tela veste a estrutura por fora: teto e quatro laterais, com a face externa rente à pegada de 5 por 3,5 m */
    const tela = (x, y, z, forma) => caixa('tela de sombreamento', 'tela-sombreamento', x, y, z, { forma });
    L.push(tela([-hx, hx], [y0 + H, y0 + H + t], [-T.prof, 0], 'tela do teto'));
    L.push(tela([-hx, hx], [y0, y0 + H], [-t, 0], 'tela da frente'));
    L.push(tela([-hx, hx], [y0, y0 + H], [-T.prof, -T.prof + t], 'tela do fundo'));
    L.push(tela([hx - t, hx], [y0, y0 + H], [-T.prof + t, -t], 'tela da direita'));
    const v0 = zp - T.porta / 2; const v1 = zp + T.porta / 2; const yp = y0 + T.portaAlt;
    L.push(tela([-hx, -hx + t], [y0, y0 + H], [-T.prof + t, v0], 'tela da esquerda, trecho do fundo'));
    L.push(tela([-hx, -hx + t], [y0, y0 + H], [v1, -t], 'tela da esquerda, trecho da frente'));
    L.push(tela([-hx, -hx + t], [yp, y0 + H], [v0, v1], 'tela da esquerda, acima da portinha'));
    /* batentes da portinha da esquerda (-x), por dentro da tela */
    const b = T.batente; const bx = [-hx + t, -hx + t + b];
    L.push(caixa('porta', 'madeira', bx, [y0, yp + b], [v0 - b, v0], { forma: 'batente do fundo da portinha da esquerda' }), caixa('porta', 'madeira', bx, [y0, yp + b], [v1, v1 + b], { forma: 'batente da frente da portinha da esquerda' }),
      caixa('porta', 'madeira', bx, [yp, yp + b], [v0 - b, v1 + b], { forma: 'verga da portinha da esquerda' }));
    /* duas fileiras de canteiros com o corredor de 700 mm alinhado à portinha */
    const camas = [[-1200, zp + T.porta / 2 + 400, 'madeira-clara'], [1200, zp + T.porta / 2 + 400, 'madeira-clara'], [-1200, zp - T.porta / 2 - 400, 'madeira'], [1200, zp - T.porta / 2 - 400, 'madeira']];
    camas.forEach(([cx, cz, mat], i) => { L.push(...canteiro(cx, cz, 2000, 800, y0, mat), ...mudas(cx, cz, 2000, y0 + alturaCanteiro + 10, 4, i % 2 ? 'folha-escura' : 'folha', 150, 170)); });
    return L;
  }
  const T = TABELA.n3; const y0 = T.placa; const hx = T.larg / 2; const zc = -T.prof / 2;
  L.push(caixa('chao', 'pedra-clara', [-hx, hx], [0, T.placa], [-T.prof, 0], { forma: 'placa de piso de 8 por 5 m' }));
  /* arcos, casca e pontas de plástico entram como itens de tipo próprio (ver passosEstufa) */
  for (let k = 0; k < T.arcos; k++) L.push({ tipo: 'arco', nome: 'arcos', mat: 'carvao', x0: -hx + k * (T.larg - T.arcoLarg) / (T.arcos - 1), forma: 'arco de semicírculo atravessando os 5 m de largura, 100 mm de espessura' });
  L.push({ tipo: 'casca', nome: 'plastico', mat: 'plastico-estufa', forma: 'casca de plástico translúcido ao longo dos 8 m, por dentro dos arcos' });
  L.push({ tipo: 'ponta', lado: -1, nome: 'plastico', mat: 'plastico-estufa', forma: 'ponta esquerda (-x) em semicírculo de plástico, com o vão da porta' });
  L.push({ tipo: 'ponta', lado: 1, nome: 'plastico', mat: 'plastico-estufa', forma: 'ponta direita (+x) em semicírculo de plástico' });
  const b = T.batente; const bx = [-hx, -hx + 60]; const v0 = zc - T.porta / 2; const v1 = zc + T.porta / 2; const yp = T.portaAlt;
  L.push(caixa('porta', 'madeira', bx, [y0, yp + b], [v0 - b, v0 + 20], { forma: 'batente do fundo da porta da ponta esquerda' }), caixa('porta', 'madeira', bx, [y0, yp + b], [v1 - 20, v1 + b], { forma: 'batente da frente da porta da ponta esquerda' }),
    caixa('porta', 'madeira', bx, [yp - 20, yp + b], [v0 - b, v1 + b], { forma: 'verga da porta da ponta esquerda' }));
  /* duas fileiras de dois canteiros ao longo de x, com o corredor de 1,1 m alinhado à porta */
  const camas = [[-1700, zc + 1050, 'madeira-clara'], [1700, zc + 1050, 'madeira'], [-1700, zc - 1050, 'madeira'], [1700, zc - 1050, 'madeira-clara']];
  camas.forEach(([cx, cz, mat], i) => { L.push(...canteiro(cx, cz, 3000, 1000, y0, mat), ...mudas(cx, cz, 3000, y0 + alturaCanteiro + 10, i % 3 === 0 ? 3 : 2, i % 2 ? 'folha-escura' : 'folha', 150, 170)); });
  return L;
}

/* meia elipse no plano (z, y), de centro zc, semieixos a (em z) e b (em y), do lado +z ao -z passando pelo topo; pontos em mm */
function meia(zc, a, b, y0, n) {
  const P = [];
  for (let i = 0; i <= n; i++) { const th = Math.PI * (i / n); P.push([Math.round(zc + a * Math.cos(th)), Math.round(y0 + b * Math.sin(th))]); }
  return P;
}
/* perfil [z, y] em mm para a extrusão ao longo de x (a mesma convenção das águas: [-y, z] em metro) */
const perfilZY = (pts) => pts.map(([z, y]) => [-m(y), m(z)]);

export function passosEstufa(it, id, T) {
  const P = []; const sel = { origem: { op: 'extrusao', id } };
  const fim = (s2 = sel) => { P.push(['parte', { nome: it.nome, sel: s2 }], ['material', { sel: s2, usa: it.mat }]); };
  const y0 = T.placa; const hx = T.larg / 2; const zc = -T.prof / 2; const ae = T.prof / 2; const be = T.semiH;
  const ae2 = ae - T.arcoEsp; const be2 = be - T.arcoEsp; const e = T.plasticoEsp;
  if (it.tipo === 'arco') {
    const ext = meia(zc, ae, be, y0, 2 * T.seg); const int = meia(zc, ae - T.arcoEsp, be - T.arcoEsp, y0, 2 * T.seg);
    P.push(['extrusao', { origemId: id, eixo: 'x', perfil: perfilZY([...ext, ...int.reverse()]), altura: m(T.arcoLarg), em: [m(it.x0), 0, 0] }]); fim();
  } else if (it.tipo === 'casca') {
    const ext = meia(zc, ae2, be2, y0, 2 * T.seg); const int = meia(zc, ae2 - e, be2 - e, y0, 2 * T.seg);
    P.push(['extrusao', { origemId: id, eixo: 'x', perfil: perfilZY([...ext, ...int.reverse()]), altura: m(T.larg - 160), em: [m(-hx + 80), 0, 0] }]); fim(); /* entre as duas pontas (cada uma a 40 mm da extremidade e com 40 mm de espessura) */
  } else if (it.tipo === 'ponta') {
    const x0 = it.lado < 0 ? -hx + 40 : hx - 40 - e; /* a ponta fica por dentro do arco da extremidade, rente à casca */
    P.push(['extrusao', { origemId: id, eixo: 'x', perfil: perfilZY(meia(zc, ae2, be2, y0, 2 * T.seg)), altura: m(e), em: [m(x0), 0, 0] }]);
    if (it.lado < 0) { /* vão da porta: cubo subtraído da ponta esquerda */
      const cid = id + 500; const sid = id + 900;
      P.push(['cubo', { origemId: cid, larg: m(e + 40), alt: m(T.portaAlt + 20), prof: m(T.porta), em: [m(x0 + e / 2), 0, m(zc)] }],
        ['subtrair', { origemId: sid, solidos: [{ origem: { op: 'extrusao', id } }, { origem: { op: 'cubo', id: cid } }] }]);
      fim({ origem: { op: 'subtrair', id: sid } });
    } else fim();
  }
  return P;
}

export function passosMudas(it, id) {
  const sel = { origem: { op: 'lathe', id } };
  return [['lathe', { origemId: id, lados: 5, eixo: 'y', perfil: [[0, 0], [m(it.raio), 0], [0, m(it.alt)]], em: [m(it.x), m(it.y - 10), m(it.z)] }], ['parte', { nome: it.nome, sel }], ['material', { sel, usa: it.mat }], ['liso', { sel, angulo: 60 }]];
}

export const PALETA = { terra: '#76583F', madeira: '#966A4A', 'madeira-clara': '#C49A72', 'madeira-escura': '#634632', folha: '#4E7A47', 'folha-escura': '#3A5A38', carvao: '#2C2B2D', 'grama-clara': '#9DBB78', bege: '#D3C2A3', 'pedra-clara': '#CFCAC1', 'telha-escura': '#86453A', 'branco-quente': '#F5F2EB', 'tela-sombreamento': '#111111', 'plastico-estufa': '#EDEFEA' };
/* os dois únicos materiais translúcidos do guia v2: mistura transparente com a opacidade da paleta (BLEND no glTF) */
const TRANSLUCIDOS = { 'tela-sombreamento': { mistura: 'transparente', opacidade: 0.55, metalicidade: 0 }, 'plastico-estufa': { mistura: 'transparente', opacidade: 0.6, metalicidade: 0 } };

const DESC = {
  1: ['horta simples: três canteiros de tábua e tijolo com mudas sobre placa de grama de 4 por 3 m', 'horta de 4 por 3 m com três canteiros simples no chão e mudas', 4000, 'pegada diferente de 4 por 3 m'],
  2: ['horta sob tela de sombreamento: estrutura de madeira de 5 por 3,5 m coberta por inteiro de tela preta translúcida (teto e quatro laterais), com uma portinha na lateral esquerda, e quatro canteiros vistos através da tela', 'horta de 5 por 3,5 m (5 m em x, a frente) sob estrutura de madeira toda coberta de tela de sombreamento, portinha na lateral esquerda (-x) e quatro canteiros dentro', 5000, 'pegada diferente de 5 por 3,5 m'],
  3: ['horta em estufa túnel de 8 m em x com arcos de 5 m de largura, plástico translúcido cobrindo inclusive as duas pontas em semicírculo, porta na ponta esquerda e quatro canteiros vistos através do plástico', 'estufa túnel de 8 por 5 m: arcos paralelos ao longo de x, plástico leitoso sobre tudo (pontas em semicírculo), porta na ponta esquerda (-x) e quatro canteiros dentro', 8000, 'pegada diferente de 8 por 5 m'],
};

const CONTATOS = [
  [['canteiro', 'terra'], 'a terra preenche a moldura e sobe 20 mm acima da borda'],
  [['terra', 'mudas'], 'as mudas nascem na terra, com 10 mm de encaixe'],
  [['canteiro', 'chao'], 'o canteiro apoia na placa'],
  [['canteiro', 'mudas'], 'as mudas das pontas encostam nas tábuas'],
  [['chao', 'estrutura'], 'os postes apoiam na placa'],
  [['estrutura', 'tela de sombreamento'], 'a tela é fixada por fora dos postes e das vigas'],
  [['chao', 'tela de sombreamento'], 'a tela das laterais desce até a placa'],
  [['porta', 'tela de sombreamento'], 'os batentes da portinha encostam na tela da lateral esquerda'],
  [['chao', 'arcos'], 'os arcos apoiam na placa'],
  [['arcos', 'plastico'], 'o plástico veste os arcos por dentro'],
  [['chao', 'plastico'], 'a casca e as pontas de plástico apoiam na placa'],
  [['chao', 'porta'], 'os batentes apoiam na placa'],
  [['plastico', 'porta'], 'os batentes encostam na ponta esquerda de plástico'],
];
const contatosDe = (it) => { const ns = new Set(it.map((i) => i.nome)); return CONTATOS.filter(([[a, b]]) => ns.has(a) && ns.has(b)).map(([par, motivo]) => ({ par, motivo })); };

export function receitaHorta(nivel) {
  const [desc, objeto, larg, criterio] = DESC[nivel];
  const TAB = TABELA[`n${nivel}`];
  const it = itens(nivel);
  const caixas = it.filter((i) => i.tipo === 'caixa');
  const passos = () => {
    const P = passosDe(caixas, { raio: 25 });
    let id = 5000;
    it.forEach((i) => { if (i.tipo === 'muda') P.push(...passosMudas(i, ++id)); else if (['arco', 'casca', 'ponta'].includes(i.tipo)) P.push(...passosEstufa(i, ++id, TAB)); });
    return P;
  };
  const usados = [...new Set(it.map((i) => i.mat))];
  const criterios = [criterio, 'planta fora do canteiro', 'cor fora da paleta v2', 'estrutura que esconde os canteiros da câmera do jogo'];
  const nomes = [...new Set(it.map((i) => i.nome))];
  return {
    meta: { nome: `jogo-horta-n${nivel}`, desc },
    PARAMS: TAB,
    MATERIAIS: Object.fromEntries(usados.map((u) => [u, { tipo: 'liso', cor: PALETA[u], ...(TRANSLUCIDOS[u] ?? {}) }])),
    TOPO: { origem: 'chão, no centro da borda da frente (z = 0 na frente, a peça cresce para -z); y para cima', frenteDaPeca: '+z' },
    PLANO: {
      objeto, referencias: ['rascunho-jogo/GUIA-DE-ESTILO-V2.md'], escala: { medida: 'largura', milimetros: larg },
      partes: nomes.map((nome) => { const i = it.find((q) => q.nome === nome); return { nome, forma: i.forma || nome, tecnica: i.tipo === 'caixa' ? 'cubo' : i.tipo === 'muda' ? 'lathe' : 'extrusao' }; }),
      criteriosDeReprovacao: criterios,
    },
    contatos: contatosDe(it),
    get PASSOS() { return passos(); },
  };
}
