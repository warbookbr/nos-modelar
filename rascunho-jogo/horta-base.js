/* Gerador das três hortas do jogo (rascunho fora dos gates). Medidas em mm, convertidas para metro num lugar só (m).
 * Pegadas diferentes por nível: n1 4 por 3 m, n2 6 por 4 m, n3 8 por 5 m. Origem no chão, no centro da borda da frente (z = 0 na frente, a peça cresce para -z); frente +z.
 * n1: três canteiros no chão, de tábua ou tijolo, com mudas. n2: estrutura de madeira coberta de sombrite (carvao), com a frente aberta e o lado direito levantado a 1 m, e quatro canteiros.
 * n3: estufa curva de arcos escuros e plástico claro opaco, lados enrolados (plástico só acima de 1,2 m), porta na frente com folhas abertas e quatro canteiros. */
import { caixa, passosDe, m } from './vizinha-base.js';

export const TABELA = {
  n1: { larg: 4000, prof: 3000, placa: 40 },
  n2: { larg: 6000, prof: 4000, placa: 40, poste: 140, altura: 2200, viga: 120, tela: 30, levanta: 1000 },
  n3: { larg: 8000, prof: 5000, placa: 40, semiH: 2800, arcoEsp: 80, arcoLarg: 100, plasticoEsp: 40, ladoAberto: 1200, seg: 4, porta: 1600 },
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
    const T = TABELA.n2; const y0 = T.placa; const hx = T.larg / 2; const p = T.poste; const H = T.altura;
    L.push(caixa('chao', 'bege', [-hx, hx], [0, T.placa], [-T.prof, 0], { forma: 'placa de piso de 6 por 4 m' }));
    for (const [x0, z0] of [[-hx, -p], [hx - p, -p], [-hx, -T.prof], [hx - p, -T.prof]]) L.push(caixa('estrutura', 'madeira-escura', [x0, x0 + p], [y0, y0 + H], [z0, z0 + p], { forma: 'poste quadrado de madeira de 140 mm' }));
    const yv = y0 + H - T.viga;
    L.push(caixa('estrutura', 'madeira', [-hx, hx], [yv, y0 + H], [-p, 0], { forma: 'viga da frente' }), caixa('estrutura', 'madeira', [-hx, hx], [yv, y0 + H], [-T.prof, -T.prof + p], { forma: 'viga do fundo' }),
      caixa('estrutura', 'madeira', [-hx, -hx + p], [yv, y0 + H], [-T.prof + p, -p], { forma: 'viga da esquerda' }), caixa('estrutura', 'madeira', [hx - p, hx], [yv, y0 + H], [-T.prof + p, -p], { forma: 'viga da direita' }));
    L.push(caixa('sombrite', 'carvao', [-hx, hx], [y0 + H, y0 + H + T.tela], [-T.prof, 0], { forma: 'tela preta do teto' }));
    L.push(caixa('sombrite', 'carvao', [-hx + p, hx - p], [y0, y0 + H], [-T.prof + p - T.tela, -T.prof + p], { forma: 'tela do fundo' }));
    L.push(caixa('sombrite', 'carvao', [-hx + p, -hx + p + T.tela], [y0, y0 + H], [-T.prof + p, -p], { forma: 'tela da esquerda' }));
    L.push(caixa('sombrite', 'carvao', [hx - p - T.tela, hx - p], [y0 + T.levanta, y0 + H], [-T.prof + p, -p], { forma: 'tela da direita, levantada 1 m do chão' }));
    const camas = [[-1500, -1100, 'madeira-clara'], [1500, -1100, 'madeira-clara'], [-1500, -2800, 'madeira'], [1500, -2800, 'madeira']];
    camas.forEach(([cx, cz, mat], i) => { L.push(...canteiro(cx, cz, 2300, 900, y0, mat), ...mudas(cx, cz, 2300, y0 + alturaCanteiro + 10, 4, i % 2 ? 'folha-escura' : 'folha', 150, 170)); });
    return L;
  }
  const T = TABELA.n3; const y0 = T.placa; const hx = T.larg / 2;
  L.push(caixa('chao', 'pedra-clara', [-hx, hx], [0, T.placa], [-T.prof, 0], { forma: 'placa de piso de 8 por 5 m' }));
  /* arcos e plástico entram como itens de tipo próprio (ver passosEstufa) */
  [-100, -1750, -3350, -5000].forEach((z0) => L.push({ tipo: 'arco', nome: 'arcos', mat: 'carvao', z0, esp: T.arcoLarg, forma: 'arco de meia elipse, 100 mm de largura' }));
  L.push({ tipo: 'plastico', nome: 'plastico', mat: 'branco-quente', forma: 'plástico do teto acima de 1,2 m, de z = -1750 a -4860' });
  L.push({ tipo: 'fundo', nome: 'plastico', mat: 'branco-quente', forma: 'fundo da estufa em plástico' });
  const px = T.porta / 2;
  L.push(caixa('porta', 'madeira', [-px - 100, -px], [y0, y0 + 2000], [-100, 0], { forma: 'batente esquerdo da porta' }), caixa('porta', 'madeira', [px, px + 100], [y0, y0 + 2000], [-100, 0], { forma: 'batente direito da porta' }),
    caixa('porta', 'madeira', [-px - 100, px + 100], [y0 + 2000, y0 + 2100], [-100, 0], { forma: 'verga da porta' }),
    caixa('porta', 'madeira-clara', [-px - 40, -px], [y0, y0 + 1950], [-1000, -100], { forma: 'folha esquerda aberta para dentro' }), caixa('porta', 'madeira-clara', [px, px + 40], [y0, y0 + 1950], [-1000, -100], { forma: 'folha direita aberta para dentro' }));
  const camas = [[-1950, -1000, 'madeira-clara'], [1950, -1000, 'madeira'], [-1950, -2600, 'madeira'], [1950, -2600, 'madeira-clara']];
  camas.forEach(([cx, cz, mat], i) => { L.push(...canteiro(cx, cz, 2100, 900, y0, mat), ...mudas(cx, cz, 2100, y0 + alturaCanteiro + 10, 3, i % 2 ? 'folha-escura' : 'folha', 150, 170)); });
  return L;
}

/* anel de meia elipse (x, y) entre os semieixos (ai, bi) e (ae, be), com seg passos de cada lado do topo; devolve o polígono em mm, do lado direito do chão ao esquerdo */
function anel(ae, be, ai, bi, seg, yMin = 0) {
  const t = (a, b, i, n) => { const th = (Math.PI / 2) * (i / n); return [Math.round(a * Math.sin(th)), Math.round(b * Math.cos(th))]; };
  const n = 2 * seg; const ext = []; const int = [];
  /* ângulos de 0 (lado direito) a 180: usa i/n * pi */
  for (let i = 0; i <= n; i++) { const th = Math.PI * (i / n); ext.push([Math.round(ae * Math.cos(th)), Math.round(be * Math.sin(th))]); int.push([Math.round(ai * Math.cos(th)), Math.round(bi * Math.sin(th))]); }
  void t;
  return { ext, int };
}

export function passosEstufa(it, id, T) {
  const P = []; const sel = { origem: { op: 'extrusao', id } };
  const fim = () => { P.push(['parte', { nome: it.nome, sel }], ['material', { sel, usa: it.mat }]); };
  const z0 = it.z0; const y0 = T.placa;
  const ae = T.larg / 2; const be = T.semiH;
  if (it.tipo === 'arco') {
    const { ext, int } = anel(ae, be, ae - T.arcoEsp, be - T.arcoEsp, T.seg);
    const perfil = [...ext, ...int.reverse()].map(([x, y]) => [m(x), -m(y)]);
    P.push(['extrusao', { origemId: id, eixo: 'z', perfil, altura: m(it.esp), em: [0, m(y0), m(z0)] }]); fim();
  } else if (it.tipo === 'plastico') {
    const ae2 = ae - T.arcoEsp; const be2 = be - T.arcoEsp; const ai = ae2 - T.plasticoEsp; const bi = be2 - T.plasticoEsp; const yc = T.ladoAberto;
    /* trecho do anel acima de ladoAberto: ângulos entre th0 e pi - th0 */
    const th0 = Math.asin(yc / be2); const n = 2 * T.seg; const ext = []; const int = [];
    for (let i = 0; i <= n; i++) { const th = th0 + (Math.PI - 2 * th0) * (i / n); ext.push([Math.round(ae2 * Math.cos(th)), Math.round(be2 * Math.sin(th))]); int.push([Math.round(ai * Math.cos(th)), Math.round(bi * Math.sin(th))]); }
    const perfil = [...ext, ...int.reverse()].map(([x, y]) => [m(x), -m(y)]);
    P.push(['extrusao', { origemId: id, eixo: 'z', perfil, altura: m(4860 - 1750), em: [0, m(y0), m(-4860)] }]); fim();
  } else if (it.tipo === 'fundo') {
    const ae2 = ae - T.arcoEsp; const be2 = be - T.arcoEsp; const pts = [];
    for (let i = 0; i <= 2 * T.seg; i++) { const th = Math.PI * (i / (2 * T.seg)); pts.push([Math.round(ae2 * Math.cos(th)), Math.round(be2 * Math.sin(th))]); }
    P.push(['extrusao', { origemId: id, eixo: 'z', perfil: pts.map(([x, y]) => [m(x), -m(y)]), altura: m(40), em: [0, m(y0), m(-4900)] }]); fim();
  }
  return P;
}

export function passosMudas(it, id) {
  const sel = { origem: { op: 'lathe', id } };
  return [['lathe', { origemId: id, lados: 5, eixo: 'y', perfil: [[0, 0], [m(it.raio), 0], [0, m(it.alt)]], em: [m(it.x), m(it.y - 10), m(it.z)] }], ['parte', { nome: it.nome, sel }], ['material', { sel, usa: it.mat }], ['liso', { sel, angulo: 60 }]];
}

export const PALETA = { terra: '#76583F', madeira: '#966A4A', 'madeira-clara': '#C49A72', 'madeira-escura': '#634632', folha: '#4E7A47', 'folha-escura': '#3A5A38', carvao: '#2C2B2D', 'grama-clara': '#9DBB78', bege: '#D3C2A3', 'pedra-clara': '#CFCAC1', 'telha-escura': '#86453A', 'branco-quente': '#F5F2EB' };

const DESC = {
  1: ['horta simples: três canteiros de tábua e tijolo com mudas sobre placa de grama de 4 por 3 m', 'horta de 4 por 3 m com três canteiros simples no chão e mudas', 4000, 'pegada diferente de 4 por 3 m'],
  2: ['horta sob sombrite: estrutura quadrada de madeira coberta de tela preta, frente aberta, e quatro canteiros', 'horta de 6 por 4 m sob estrutura de madeira com tela preta de sombreamento e quatro canteiros', 6000, 'pegada diferente de 6 por 4 m'],
  3: ['horta em estufa curva com arcos escuros, plástico claro, porta na frente e quatro canteiros', 'estufa de 8 por 5 m com arcos, plástico opaco claro, porta aberta na frente e quatro canteiros', 8000, 'pegada diferente de 8 por 5 m'],
};

const CONTATOS = [
  [['canteiro', 'terra'], 'a terra preenche a moldura e sobe 20 mm acima da borda'],
  [['terra', 'mudas'], 'as mudas nascem na terra, com 10 mm de encaixe'],
  [['canteiro', 'chao'], 'o canteiro apoia na placa'],
  [['canteiro', 'mudas'], 'as mudas das pontas encostam nas tábuas'],
  [['chao', 'estrutura'], 'os postes apoiam na placa'],
  [['estrutura', 'sombrite'], 'a tela é fixada nos postes e nas vigas'],
  [['chao', 'sombrite'], 'a tela do fundo e da esquerda desce até a placa'],
  [['chao', 'arcos'], 'os arcos apoiam na placa'],
  [['arcos', 'plastico'], 'o plástico veste os arcos por dentro'],
  [['chao', 'plastico'], 'o fundo de plástico apoia na placa'],
  [['chao', 'porta'], 'batentes e folhas apoiam na placa'],
  [['canteiro', 'porta'], 'as folhas abertas encostam nos canteiros'],
  [['porta', 'terra'], 'as folhas abertas encostam na terra do canteiro'],
  [['arcos', 'porta'], 'a verga encosta no arco da frente'],
  [['plastico', 'porta'], 'o plástico encosta nas folhas'],
  [['estrutura', 'terra'], 'o poste encosta na terra'],
  [['estrutura', 'canteiro'], 'o poste encosta no canteiro'],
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
    it.forEach((i) => { if (i.tipo === 'muda') P.push(...passosMudas(i, ++id)); else if (['arco', 'plastico', 'fundo'].includes(i.tipo)) P.push(...passosEstufa(i, ++id, TAB)); });
    return P;
  };
  const usados = [...new Set(it.map((i) => i.mat))];
  const criterios = [criterio, 'planta fora do canteiro', 'cor fora da paleta v2', 'estrutura que esconde os canteiros da câmera do jogo'];
  const nomes = [...new Set(it.map((i) => i.nome))];
  return {
    meta: { nome: `jogo-horta-n${nivel}`, desc },
    PARAMS: TAB,
    MATERIAIS: Object.fromEntries(usados.map((u) => [u, { tipo: 'liso', cor: PALETA[u] }])),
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
