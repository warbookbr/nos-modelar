// Gera o grupo "casa" (lote do jogador) e os carros das vizinhas em rascunho-jogo/cena-referencia.json, de forma determinística, e confere as sobreposições.
// Uso: node rascunho-jogo/gerar-cena.mjs   (reescreve o JSON; os grupos "vizinhos" e "rua" já existentes ficam como estão, só os carros das vizinhas são recolocados)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { TRACADO, centroX } from './caminho-base.js';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arq = resolve(raiz, 'rascunho-jogo/cena-referencia.json');
const cena = JSON.parse(readFileSync(arq, 'utf8'));
const r2 = (v) => Math.round(v * 1000) / 1000;

function glb(nome) {
  const b = readFileSync(resolve(raiz, 'entregas/jogo', nome)); const j = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString());
  const mn = [1e9, 1e9, 1e9]; const mx = [-1e9, -1e9, -1e9];
  for (const me of j.meshes) for (const p of me.primitives) { const a = j.accessors[p.attributes.POSITION]; for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], a.min[i]); mx[i] = Math.max(mx[i], a.max[i]); } }
  return { mn, mx, tam: mx.map((v, i) => r2(v - mn[i])) };
}

function prng(semente) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---- terreno do jogador em três níveis: módulo de 2 m para o chão, de 1 m para a cerca ---- */
const MOD = 2;
const NIVEIS = { n1: { x: [-10, 2], z: [-6, 8] }, n2: { x: [-10, 10], z: [-6, 8] }, n3: { x: [-10, 10], z: [-14, 8] } }; /* 12 por 14, 20 por 14 e 20 por 22 m */
const AREA_TOTAL = { x: [-10, 10], z: [-14, 8] };
const FRENTE = 8;
const PORTAO_PED = -0.5; /* centro, em x: o caminho de pedra chega aqui */
const PORTAO_CARRO = { n1: -7.5, n2: 7.5, n3: 7.5 }; /* vão de 3 m: de -9 a -6 no n1; de 6 a 9 do n2 em diante */
const CASA = { x: -4.5, z: -2.4 }; /* 1,85 m mais para a frente que antes (-4,25) */
const PORTA_X = CASA.x + 1.8;
const PLACA_N2 = [3.4, 0.03, 6.8]; /* terreno baldio da direita, a 1,2 m da calçada (z 8) */
const PLACA_N3 = [7.0, 0.03, -7.0]; /* terreno baldio de trás, a 1 m da cerca dos fundos (z -6), atrás da garagem, onde a câmera a vê inteira */
const GARAGEM = { x: 7.5, z: -2.0 }; /* 4 por 6 m: x 5,5 a 9,5, z -5 a 1, abre para +z */
const ARVORE = [3.85, 5.5]; /* tronco; a árvore do nível 2 (2,9 m de largura) fica a 0,55 m da entrada de carro (x 6 a 9) e a 1 m da cerca da frente */
const HORTA = { x: 5, z: -10 }; /* 5 por 3,5 m: x 2,5 a 7,5, z -11,75 a -8,25 */

/* âncoras do GLB (posição do nó na malha já centrada) */
const nosDoGlb = (nome) => { const b = readFileSync(resolve(raiz, 'entregas/jogo', nome)); return JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()).nodes; };
const ancoraDoGlb = (nome, anc) => nosDoGlb(nome).find((n) => n.name === anc).translation;
const aPorta = ancoraDoGlb('caminho-n1.glb', 'ancora-porta');
const CAMINHO = [r2(PORTA_X - aPorta[0]), r2(CASA.z + 2.79 + 0.06 - aPorta[2])]; /* a primeira pedra a 6 cm da porta */
/* peça com âncora própria que cai sobre uma âncora de outra peça (as duas dadas no mesmo ponto do mundo) */
const aCasa = ancoraDoGlb('casa-jogador-n2.glb', 'ancora-expansao');
const casaAncMundo = [CASA.x + aCasa[0], aCasa[1], CASA.z + aCasa[2]]; /* x -1,125; z -3,6: o vão da parede da direita, onde entram a tampa e a ala (as duas alinhadas ao mundo, giro 0) */
const sobreAncora = (glbNome, anc) => { const a = ancoraDoGlb(glbNome, anc); return [r2(casaAncMundo[0] - a[0]), r2(casaAncMundo[1] - a[1]), r2(casaAncMundo[2] - a[2])]; };
const posTampa = (cn, parte) => sobreAncora(`casa-jogador-tampa-${parte}-n${cn}.glb`, 'ancora-expansao');
const posAla = (cn) => sobreAncora(`ala-n${cn}.glb`, 'ancora-casa');
const rotDoGlb = (nome, anc) => nosDoGlb(nome).find((n) => n.name === anc).extras?.rotY ?? 0;
/* peça posta por uma âncora de outra peça (posição de mundo e giro); a posição de mundo da peça-mãe vem de `mae` */
const porAncora = (maeGlb, maePos, anc) => { const a = ancoraDoGlb(maeGlb, anc); return { pos: [r2(maePos[0] + a[0]), r2(maePos[1] + a[1]), r2(maePos[2] + a[2])], rotY: rotDoGlb(maeGlb, anc) }; };
const alaBox = (cn) => { const { mn, mx } = glb(`ala-n${cn}.glb`); const p = posAla(cn); return [p[0] + mn[0], p[0] + mx[0], p[2] + mn[2], p[2] + mx[2]]; };
const posTronco = (glbNome) => { const a = ancoraDoGlb(glbNome, 'ancora-tronco'); return [r2(ARVORE[0] - a[0]), 0.04, r2(ARVORE[1] - a[2])]; };
/* distância do ponto (x, z) da cena ao eixo do caminho, em metro */
const distCaminho = (x, z) => { let d = 9; for (let zl = -TRACADO.comprimento / 2; zl <= TRACADO.comprimento / 2; zl += 50) d = Math.min(d, Math.hypot(x - CAMINHO[0] - aPorta[0] - (centroX(TRACADO, zl) - centroX(TRACADO, -TRACADO.comprimento / 2)) / 1000, z - CAMINHO[1] - aPorta[2] - (zl + TRACADO.comprimento / 2) / 1000)); return d; };
const BUSTOS = [[-1.2, 0.9], [-5.5, 0.9]];
const dentro = (c, x, z) => x >= c.x[0] && x <= c.x[1] && z >= c.z[0] && z <= c.z[1];
const por = (n, w = 2) => String(n).padStart(w, '0');
const fmt = (v) => String(v).replace('-', 'm').replace('.', 'p');
const rotPlaca = (x, z) => [0, 90, 180, 270][((Math.round((x + 11) / MOD) * 7 + Math.round((z + 9) / MOD) * 13) % 4 + 4) % 4];

/* pegadas do chão que a casa e a garagem cobrem: placas de chão inteiras sob elas não entram (o piso delas fecha o chão) */
const PEGADAS = [(() => { const { mn, mx } = glb('casa-jogador-n1.glb'); return [CASA.x + mn[0], CASA.x + mx[0], CASA.z + mn[2], CASA.z + mx[2], 'casa']; })(),
  (() => { const { mn, mx } = glb('garagem-n1.glb'); return [GARAGEM.x + mn[0], GARAGEM.x + mx[0], GARAGEM.z + mn[2], GARAGEM.z + mx[2], 'garagem']; })()];
const inteiraSob = (x, z) => PEGADAS.some(([a, b, c, d]) => x - MOD / 2 >= a - 1e-6 && x + MOD / 2 <= b + 1e-6 && z - MOD / 2 >= c - 1e-6 && z + MOD / 2 <= d + 1e-6);
/* o tufo da placa (x 0,36 a 0,72, z -0,67 a -0,29 no referencial dela, 160 mm de altura) passa do piso da casa e da garagem: nunca pode cair dentro da pegada de uma construção, nem da ala */
const TUFO = [0.36, 0.72, -0.67, -0.29];
const tufoDaPlaca = (x, z, rot) => { const c = Math.cos(rot * Math.PI / 180); const s = Math.sin(rot * Math.PI / 180); const q = [[TUFO[0], TUFO[2]], [TUFO[1], TUFO[2]], [TUFO[0], TUFO[3]], [TUFO[1], TUFO[3]]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); return [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))]; };
const cruzaPlano = (A, B) => A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3];
const CONSTRUCOES_PLANO = () => [...PEGADAS.map((p) => p.slice(0, 4)), alaBox(1)];
const tufoLivre = (x, z, rot) => !CONSTRUCOES_PLANO().some((b) => cruzaPlano(tufoDaPlaca(x, z, rot), b));
function placas(cfg, prefixo, filtro = () => true) {
  const out = [];
  for (let x = cfg.x[0] + MOD / 2; x < cfg.x[1]; x += MOD) for (let z = cfg.z[0] + MOD / 2; z < cfg.z[1]; z += MOD) {
    if (!filtro(x, z)) continue;
    const r0 = rotPlaca(x, z); const rot = [0, 90, 180, 270].map((k) => (r0 + k) % 360).find((r) => tufoLivre(x, z, r)); /* gira a placa até o tufo cair fora das construções; se nenhum giro serve, entra a placa lisa, sem tufo */
    out.push({ id: `${prefixo}-${por(Math.round((x + 11) / MOD))}-${por(Math.round((z + 15) / MOD))}`, peca: rot === undefined ? 'patio-placa-lisa.glb' : 'patio-placa.glb', pos: [x, 0, z], rotY: rot ?? r0, tamanho: [MOD, rot === undefined ? 0.06 : 0.16, MOD], grupo: 'casa' });
  }
  return out;
}

/* cerca: módulos de 1 m, mourão na ponta -x; laterais girados 90 graus; cantos em cerca-canto. O id vem da posição, para o mesmo módulo ter o mesmo id em todos os níveis */
function perimetro(cfg, aberto) {
  const out = [];
  const [x0, x1] = cfg.x; const [z0, z1] = cfg.z;
  const mod = (id, x, z, rotY) => out.push({ id, peca: 'cerca-n1.glb', pos: [x, 0, z], rotY, tamanho: [1.0, 0.75, 0.12], grupo: 'casa' });
  for (let x = x0 + 0.5; x < x1; x += 1) if (!aberto(x)) mod(`cerca-frente-${fmt(x)}`, x, z1, 0);
  for (let x = x0 + 0.5; x < x1; x += 1) mod(`cerca-fundo-${fmt(x)}-z${fmt(z0)}`, x, z0, 0);
  for (let z = z0 + 0.5; z < z1; z += 1) { mod(`cerca-esquerda-${fmt(z)}`, x0, z, 90); mod(`cerca-direita-x${fmt(x1)}-${fmt(z)}`, x1, z, 90); }
  return out;
}
const cantos = (cfg) => [[cfg.x[0], cfg.z[0]], [cfg.x[1], cfg.z[0]], [cfg.x[0], cfg.z[1]], [cfg.x[1], cfg.z[1]]].map(([x, z]) => ({ id: `cerca-canto-${fmt(x)}-${fmt(z)}`, peca: 'cerca-canto-n1.glb', pos: [x, 0, z], rotY: 0, tamanho: [0.16, 0.85, 0.16], grupo: 'casa' }));
const vaoDosPortoes = (n) => (x) => Math.abs(x - PORTAO_PED) < 0.51 || Math.abs(x - PORTAO_CARRO[n]) < 1.51;

/* ---- grama alta: espalhada por sorteio com semente fixa, longe de tudo que ocupa o chão ---- */
const gA = glb('grama-alta-a.glb'); const gB = glb('grama-alta-b.glb'); const gC = glb('grama-alta-c.glb');
const variantes = [['grama-alta-a.glb', gA], ['grama-alta-b.glb', gB], ['grama-alta-c.glb', gC]];
const ALA_ZONA = (() => { const b = alaBox(1); return [b[0] - 0.3, b[1] + 0.3, b[2] - 0.3, b[3] + 0.3]; })(); /* a ala de expansão (x -1,0 a 4,3 com o beiral, z -4,95 a -0,15) mais folga: nada de mato nem de objeto ali */
const reservasBase = [ /* [x0, x1, z0, z1] */
  [CASA.x - 3.9, CASA.x + 3.9, CASA.z - 3.2, CASA.z + 3.3], /* casa e beiral */
  [PORTAO_CARRO.n1 - 1.6, PORTAO_CARRO.n1 + 1.6, 1.8, 8.2], /* pátio do carro do n1 */
  ALA_ZONA,
];
const reservasFuturas = [ /* o que os níveis 2 e 3 põem no chão */
  [GARAGEM.x - 2.5, GARAGEM.x + 2.5, GARAGEM.z - 3.5, GARAGEM.z + 3.5], /* garagem */
  [5.5, 9.5, 0.5, 8.3], /* entrada de carro */
  [ARVORE[0] - 2.0, ARVORE[0] + 2.0, ARVORE[1] - 2.0, ARVORE[1] + 2.0], /* árvore */
  [HORTA.x - 3.0, HORTA.x + 3.0, HORTA.z - 2.25, HORTA.z + 2.25], /* horta */
];
function gramaAlta(cfg, semente, quantos, prefixo, filtro, reservas, pts = []) {
  const rnd = prng(semente); const out = [];
  for (let k = 0; k < 9000 && out.length < quantos; k++) {
    const x = cfg.x[0] + 0.7 + rnd() * (cfg.x[1] - cfg.x[0] - 1.4); const z = cfg.z[0] + 0.7 + rnd() * (cfg.z[1] - cfg.z[0] - 1.4);
    const v = Math.floor(rnd() * 3); const rot = Math.round(rnd() * 360);
    if (!filtro(x, z)) continue;
    if (distCaminho(x, z) < 1.0) continue;
    if (BUSTOS.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.9)) continue;
    if (reservas.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
    if (pts.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.7)) continue;
    pts.push([x, z]);
    out.push({ id: `${prefixo}-${por(out.length + 1, 3)}`, peca: variantes[v][0], pos: [r2(x), 0.04, r2(z)], rotY: rot, tamanho: variantes[v][1].tam, grupo: 'casa' });
  }
  return out;
}

/* terreno baldio: placas de terra na área que o lote ocupará ao crescer, sem cerca; uma lista fixa sorteada uma vez, e cada nível fica com as que sobram fora do seu lote */
const rndBaldio = prng(20261212);
const baldioTodos = placas(AREA_TOTAL, 'baldio', (x, z) => !dentro(NIVEIS.n1, x, z)).map((b) => ({ ...b, peca: rndBaldio() < 0.5 ? 'terreno-baldio-a.glb' : 'terreno-baldio-b.glb', rotY: [0, 90, 180, 270][Math.floor(rndBaldio() * 4)], tamanho: [MOD, 0.14, MOD] }));
const PTS = []; /* pontos de grama já ocupados, para os tufos novos não colarem nos antigos */
const tufos1 = gramaAlta(NIVEIS.n1, 20261210, 150, 'grama-alta', () => true, reservasBase, PTS);
const tufos2 = [
  ...gramaAlta({ x: [-9.4, -5.6], z: [1.4, 8] }, 20261213, 9, 'grama-alta-2a', () => true, [], PTS), /* onde ficava o carro do n1 */
  ...gramaAlta({ x: [2, 10], z: [-6, 8] }, 20261211, 45, 'grama-alta-2b', () => true, [...reservasBase.slice(2), ...reservasFuturas], PTS),
];
const tufos3 = gramaAlta({ x: [-10, 10], z: [-14, -6] }, 20261214, 45, 'grama-alta-3', () => true, [...reservasBase.slice(2), ...reservasFuturas], PTS);

/* ---- os itens do terreno em cada nível (lista completa de cada um; a diferença vira modulos_extras e modulos_removidos) ---- */
function nivel(n) {
  const cfg = NIVEIS[n]; const out = []; const cn = n === 'n3' ? 2 : 1; /* a casa n1 nas cenas n1 e n2, a n2 na n3 */ const add = (o) => out.push({ rotY: 0, grupo: 'casa', ...o });
  placas(cfg, 'placa', (x, z) => !inteiraSob(x, z)).forEach(add);
  perimetro(cfg, vaoDosPortoes(n)).forEach(add);
  cantos(cfg).forEach(add);
  add({ id: 'portao', peca: 'portao-n1.glb', pos: [PORTAO_PED, 0, FRENTE], tamanho: [1.0, 0.92, 0.14], nota: 'portão de pedestre; dobradiça em x = -1,0; o caminho de pedra chega aqui' });
  add({ id: 'portao-carro', peca: 'portao-carro-n1.glb', pos: [PORTAO_CARRO[n], 0, FRENTE], tamanho: [3.0, 0.92, 0.14], nota: n === 'n1' ? 'portão de carro de 3 m; dobradiça em x = -9,0; o carro fica no pátio, atrás dele' : 'portão de carro de 3 m, de x = 6 a 9, em frente à entrada reta da garagem; o do n1 (x -9 a -6) virou cerca' });
  add({ id: 'casa', peca: `casa-jogador-n${cn}.glb`, pos: [CASA.x, 0, CASA.z], tamanho: [7.08, 2.7, 5.58], nota: 'porta na frente (+z), centro em x = -2,7; banheiro no canto de trás à esquerda; vão de 1 m na parede da direita (z -3,6) para a porta da ala de expansão; os móveis, a porta e as janelas entram pelas âncoras da casa' });
  add({ id: 'casa-tampa-baixa', peca: `casa-jogador-tampa-baixa-n${cn}.glb`, pos: posTampa(cn, 'baixa'), tamanho: [0.29, 0.6, 1.0], nota: 'parte baixa (y 0 a 0,6) da tampa do vão da parede da direita, até o topo da mureta como o corpo da casa; sempre visível; posta pela ancora-expansao da casa (giro 0); sai quando a ala entra' });
  add({ id: 'casa-tampa-alta', peca: `casa-jogador-tampa-alta-n${cn}.glb`, pos: posTampa(cn, 'alta'), tamanho: [0.252, 1.6, 1.0], nota: 'parte alta (y 0,6 a 2,2) da tampa, como a fachada da casa: o jogo esconde junto com a fachada e o telhado no corte de casa de bonecas; posta pela ancora-expansao da casa (giro 0); sai quando a ala entra' });
  /* porta, janelas e móveis do nível da casa, postos pelas âncoras dela, com o giro da âncora */
  const casaGlb = `casa-jogador-n${cn}.glb`; const casaPos = [CASA.x, 0, CASA.z];
  const poe = (id, peca, anc, mae = casaGlb, maePos = casaPos) => { const q = porAncora(mae, maePos, anc); add({ id, peca, pos: q.pos, rotY: q.rotY, tamanho: glb(peca).tam }); };
  poe('porta-entrada', `porta-n${cn}.glb`, 'ancora-porta-entrada'); /* o vão da divisória do banheiro fica sem folha (ancora-porta-banheiro só marca o vão e a faixa de passagem) */
  poe('janela-1', `janela-n${cn}.glb`, 'ancora-janela-1'); poe('janela-2', `janela-pequena-n${cn}.glb`, 'ancora-janela-2');
  poe('janela-3', `janela-n${cn}.glb`, 'ancora-janela-3', `casa-jogador-fachada-n${cn}.glb`, [CASA.x, 0.6, CASA.z + 0.125]);
  for (const [mov, anc] of [['cama', 'cama'], ['mesa', 'mesa'], ['fogao', 'fogao'], ['geladeira', 'geladeira'], ['tv', 'tv'], ['cozinha', 'cozinha'], ['banheiro', 'banheiro'], ['sofa', 'sofa']]) poe(`movel-${mov}`, `${mov}-n${cn}.glb`, `ancora-${anc}`);
  poe('movel-micro-ondas', 'micro-ondas.glb', 'ancora-micro-ondas'); /* peça única nos três níveis, em cima do tampo da bancada da cozinha */
  add({ id: 'fachada', peca: `casa-jogador-fachada-n${cn}.glb`, pos: [CASA.x, 0.6, CASA.z + 0.125], tamanho: [7.0, 2.1, 5.25], nota: 'parte de cima das paredes da frente e da direita; o jogo liga junto com o telhado e esconde quando olha para dentro' });
  add({ id: 'telhado', peca: `casa-jogador-telhado-n${cn}.glb`, pos: [CASA.x, 2.7, CASA.z], tamanho: [7.6, 1.49, 6.1], nota: 'mesmo x e z da casa, apoiado em y = 2,7 (ancora-telhado da casa); o jogo esconde quando olha para dentro' });
  add({ id: 'caminho', peca: 'caminho-n1.glb', pos: [CAMINHO[0], 0, CAMINHO[1]], tamanho: [2.92, 0.15, 7.24], nota: 'caminho de pedra (caminho-n1/n2/n3.glb, mesmo traçado): sai da porta (x = -2,7, z = 0,4), segue reto e faz uma curva suave de 2,2 m para +x até o portão de pedestre (x = -0,5, z = 8)' });
  add({ id: 'arbusto-1', peca: 'arbusto.glb', pos: [-1.2, 0, 0.9], tamanho: [0.9, 0.7, 0.9] });
  add({ id: 'arbusto-2', peca: 'arbusto.glb', pos: [-5.5, 0, 0.9], tamanho: [0.9, 0.7, 0.9] });
  baldioTodos.filter((b) => !dentro(cfg, b.pos[0], b.pos[2])).forEach(add);
  tufos1.forEach(add);
  /* placa "À VENDA" na área da próxima expansão: o jogo usa a placa como ponto de toque que abre a compra da expansão; virada para a câmera (rotY 45, câmera a 45° de azimute); a do n1 sai no n2 e a do n2 sai no n3 */
  if (n === 'n1') add({ id: 'placa-a-venda-expansao-n2', peca: 'placa-a-venda.glb', pos: PLACA_N2, rotY: 45, tamanho: glb('placa-a-venda.glb').tam, nota: 'ponto de toque que abre a compra da expansão n2 (terreno da direita, x 2 a 10); perto da calçada, sobre o terreno baldio, virada para a câmera; sai no n2' });
  if (n === 'n2') add({ id: 'placa-a-venda-expansao-n3', peca: 'placa-a-venda.glb', pos: PLACA_N3, rotY: 45, tamanho: glb('placa-a-venda.glb').tam, nota: 'ponto de toque que abre a compra da expansão n3 (terreno de trás, z -14 a -6); perto da cerca dos fundos, sobre o terreno baldio, virada para a câmera; sai no n3' });
  if (n === 'n1') {
    add({ id: 'carro', peca: 'carro-n1.glb', pos: [PORTAO_CARRO.n1, 0.04, 4.5], tamanho: [1.84, 1.51, 4.11], nota: 'no pátio, atrás do portão de carro, com 1,4 m de folga até o portão e 2 m até a casa; frente para +z' });
  } else {
    tufos2.forEach(add);
    const niv = n === 'n2' ? 1 : 2;
    add({ id: 'garagem', peca: `garagem-n${niv}.glb`, pos: [GARAGEM.x, 0, GARAGEM.z], tamanho: [4.0, niv === 1 ? 3.2 : 3.4, 6.0], nota: `garagem de 4 por 6 m (x 5,5 a 9,5, z -5 a 1) encostada na cerca da direita, abre para +z; ${n === 'n2' ? 'cobertura em pilares (garagem-n1)' : 'garagem de alvenaria aberta (garagem-n2)'}` });
    for (let k = 0; k < 7; k++) add({ id: `entrada-${k + 1}`, peca: 'entrada-carro.glb', pos: [GARAGEM.x, 0, 1.5 + k], tamanho: [3.0, 0.07, 1.0], nota: k === 0 ? 'entrada de carro reta, 7 módulos de 3 por 1 m, da garagem (z = 1) ao portão de carro (z = 8)' : undefined });
    add({ id: 'carro', peca: 'carro-n1.glb', pos: [GARAGEM.x, 0.08, GARAGEM.z], tamanho: [1.84, 1.51, 4.11], nota: 'dentro da garagem, frente para +z' });
    add({ id: 'arvore', peca: `arvore-n${niv}.glb`, pos: posTronco(`arvore-n${niv}.glb`), tamanho: niv === 1 ? [0.96, 1.52, 0.96] : [2.9, 4.5, 2.84], nota: `tronco em (${ARVORE[0]}; ${ARVORE[1]}), à esquerda da entrada de carro; ${n === 'n2' ? 'muda (arvore-n1)' : 'a árvore do jogo (arvore-n2)'}` });
  }
  if (n === 'n3') {
    tufos3.forEach(add);
    add({ id: 'horta', peca: 'horta-n2.glb', pos: [HORTA.x, 0, HORTA.z + 1.75], tamanho: [5.0, 2.27, 3.5], nota: 'horta de 5 por 3,5 m sob tela de sombreamento (x 2,5 a 7,5, z -11,75 a -8,25), origem no centro da borda da frente, horta-n2' });
  }
  return out;
}

/* ---- diferença entre níveis: extras e removidos; ids únicos no conjunto todo ---- */
const chave = (i) => `${i.peca}|${i.pos.join(',')}|${i.rotY}`;
const L = { n1: nivel('n1'), n2: nivel('n2'), n3: nivel('n3') };
const usados = new Map();
for (const n of ['n1', 'n2', 'n3']) for (const i of L[n]) {
  const c = chave(i);
  if (usados.has(i.id) && usados.get(i.id) !== c) i.id = `${i.id}-${n}`;
  usados.set(i.id, c);
}
const dif = (a, b) => { const ka = new Set(a.map(chave)); const kb = new Set(b.map(chave)); return { modulos_extras: b.filter((i) => !ka.has(chave(i))), modulos_removidos: a.filter((i) => !kb.has(chave(i))).map((i) => i.id) }; };
const d2 = dif(L.n1, L.n2); const d3 = dif(L.n2, L.n3);

/* ---- carros das vizinhas chiques: dentro da garagem aberta de cada lote ---- */
const sem = cena.itens.filter((i) => i.grupo !== 'casa' && !i.id.startsWith('carro-vizinho'));
const carrosViz = [
  { id: 'carro-vizinho-1', peca: 'carro-vizinho-1.glb', pos: [26.3, 0.14, -8.5], rotY: 0, tamanho: [1.92, 1.4, 4.1], nota: 'dentro da garagem aberta da vizinha chique 1 (garagem local x 3,3 a 7,3 e z -8,2 a -2,5; piscina em x -2,3 a 2,7)', grupo: 'vizinhos' },
  { id: 'carro-vizinho-2', peca: 'carro-vizinho-2.glb', pos: [-26.75, 0.14, -8.6], rotY: 0, tamanho: [1.94, 1.52, 4.4], nota: 'dentro da garagem aberta da vizinha chique 2 (garagem local x -8,2 a -3,0 e z -8,7 a -3,0; piscina em x 4,6 a 9,6)', grupo: 'vizinhos' },
];
cena.itens = [...L.n1, ...sem, ...carrosViz];
const nomeNivel = { n1: 'terreno pequeno: 12 por 14 m, cerca com portão de pedestre e portão de carro, pátio com o carro, terra batida ao redor (baldio), sem árvore', n2: 'o terreno cresce para o lado: 20 por 14 m; garagem (garagem-n1) com entrada de carro reta até um portão novo (x 6 a 9), o portão antigo vira cerca e o pátio vira grama; muda de árvore (arvore-n1)', n3: 'o terreno cresce para o fundo: 20 por 22 m, alinhado ao fundo das vizinhas chiques; horta (horta-n2) no fundo à direita, garagem de alvenaria (garagem-n2), árvore (arvore-n2) e espaço livre atrás da casa para a expansão (cômodo de 3,5 por 4,5 m)' };
/* a ala e as peças dela, postas pelas âncoras (o nível da casa da cena: 1 nas cenas n1 e n2, 2 na n3) */
function itensAla(cn) {
  const g = `ala-n${cn}.glb`; const p = posAla(cn); const o = [{ id: 'ala', peca: g, pos: p, rotY: 0, tamanho: glb(g).tam, grupo: 'casa' }];
  const poeA = (id, peca, anc) => { const q = porAncora(g, p, anc); o.push({ id, peca, pos: q.pos, rotY: q.rotY, tamanho: glb(peca).tam, grupo: 'casa' }); };
  poeA('ala-janela-1', `janela-n${cn}.glb`, 'ancora-janela-1'); poeA('ala-janela-2', `janela-n${cn}.glb`, 'ancora-janela-2'); poeA('ala-janela-3', `janela-n${cn}.glb`, 'ancora-janela-3'); poeA('ala-porta-ligacao', `porta-n${cn}.glb`, 'ancora-porta-ligacao');
  return o;
}
cena.lotes.jogador = {
  centro: [0, 0, 0], tamanho: [20, 14], tamanho_maximo: [20, 22],
  nota: 'três níveis de terreno; a cena mostra o n1; n2 se soma ao n1 e n3 se soma ao n2 (modulos_extras entram, modulos_removidos saem)',
  n1: { x: NIVEIS.n1.x, z: NIVEIS.n1.z, tamanho: [12, 14], modulo_chao: MOD, modulo_cerca: 1, nota: nomeNivel.n1 },
  n2: { x: NIVEIS.n2.x, z: NIVEIS.n2.z, tamanho: [20, 14], modulos_extras: d2.modulos_extras, modulos_removidos: d2.modulos_removidos, nota: nomeNivel.n2 },
  n3: { x: NIVEIS.n3.x, z: NIVEIS.n3.z, tamanho: [20, 22], itens: L.n3, modulos_extras: d3.modulos_extras, modulos_removidos: d3.modulos_removidos, nota: nomeNivel.n3 },
  expansao: {
    nota: 'a ala de expansão (sala e quarto, 5,0 por 4,5 m) entra a partir do terreno n2, no vão da parede da direita da casa, no lugar da tampa (casa-tampa-baixa e casa-tampa-alta); a cena de expansão mostra a ala, com a porta de ligação e as três janelas postas pelas âncoras dela',
    x: [r2(alaBox(1)[0]), r2(alaBox(1)[1])], z: [r2(alaBox(1)[2]), r2(alaBox(1)[3])], passagem_ate_a_garagem_m: r2(GARAGEM.x - 2 - alaBox(1)[1]), mundo_da_ancora: casaAncMundo.map(r2),
    n1: itensAla(1), n2: itensAla(2),
  },
};
cena.lotes['vizinha-chique-1'].garagem = { x: [24.3, 28.3], z: [-11.2, -5.5], nota: 'interior da garagem aberta, em coordenadas da cena' };
cena.lotes['vizinha-chique-2'].garagem = { x: [-29.2, -24.0], z: [-11.7, -6.0], nota: 'interior da garagem aberta, em coordenadas da cena' };
cena.descricao = cena.descricao.replace(/ O lote do jogador é modular:.*?Todas as casas/, ' Todas as casas').replace(/ O terreno do jogador tem três níveis:.*?Todas as casas/, ' Todas as casas').replace(/ Todas as casas/, ' O terreno do jogador tem três níveis: a cena mostra o n1 (12 por 14 m) e lotes.jogador.n2 (20 por 14 m) e lotes.jogador.n3 (20 por 22 m) listam os módulos que se somam e saem de um nível para o seguinte. Todas as casas');
cena.terreno_n1 = 'sem horta, sem árvore, terra batida ao redor e muita grama alta em tufos soltos (grama-alta-a, b e c) para o minijogo de cortar grama; árvore e horta entram nos níveis 2 e 3';
writeFileSync(arq, JSON.stringify(cena, null, 1) + '\n');

/* ---- conferência de cada nível: sobreposições no plano e na tela ---- */
const g = {};
const caixa = (i) => { g[i.peca] ??= glb(i.peca); const { mn, mx } = g[i.peca]; const c = Math.cos(i.rotY * Math.PI / 180); const s = Math.sin(i.rotY * Math.PI / 180);
  const cant = [[mn[0], mn[2]], [mx[0], mn[2]], [mn[0], mx[2]], [mx[0], mx[2]]].map(([x, z]) => [i.pos[0] + x * c + z * s, i.pos[2] - x * s + z * c]);
  return [Math.min(...cant.map((p) => p[0])), Math.max(...cant.map((p) => p[0])), Math.min(...cant.map((p) => p[1])), Math.max(...cant.map((p) => p[1])), i.pos[1] + mn[1], i.pos[1] + mx[1]]; };
const EPS = 1e-6; /* encostar não é cruzar: o sofá de 2,4 m do n3 ocupa exatamente o trecho entre a faixa do vão da ala e a da porta */
const cruza = (A, B) => A[0] < B[1] - EPS && B[0] < A[1] - EPS && A[2] < B[3] - EPS && B[2] < A[3] - EPS;
const dist2 = (A, B) => Math.hypot(Math.max(B[0] - A[1], 0, A[0] - B[1]), Math.max(B[2] - A[3], 0, A[2] - B[3]));
const ehArvore = (i) => i.peca.startsWith('arvore-n');
const ehCerca = (i) => i.peca === 'cerca-n1.glb' || i.peca === 'cerca-canto-n1.glb';
const ehPortao = (i) => i.peca.startsWith('portao');
const ehCasa = (i) => /^casa-jogador-n\d\.glb$/.test(i.peca); const ehFachada = (i) => /^casa-jogador-fachada-n\d\.glb$/.test(i.peca); const ehTelhado = (i) => /^casa-jogador-telhado-n\d\.glb$/.test(i.peca);
/* altura do topo do piso de cada peça de chão (m); duas peças de chão que se sobrepõem no plano e têm o topo a menos de 5 mm uma da outra brigam (z-fighting) */
const topoDoPiso = (i) => (i.peca.startsWith('patio-placa') ? 0.05 : i.peca === 'entrada-carro.glb' ? 0.07 : i.peca.startsWith('garagem-n') ? 0.08 : i.peca.startsWith('horta-n') ? 0.06 : i.peca.startsWith('terreno-baldio') ? 0.04 : ehCasa(i) ? 0.1 : null);
const ehSolido = (i) => ['carro-n1.glb', 'arbusto.glb'].includes(i.peca) || ehCasa(i) || ehArvore(i) || i.peca.startsWith('garagem') || i.peca.startsWith('horta');
const fw = [-0.5, -Math.SQRT1_2, -0.5]; const dr = [1 / Math.SQRT2, 0, -1 / Math.SQRT2];
const up = [-fw[1] * dr[2] + fw[2] * dr[1], fw[0] * dr[2] - fw[2] * dr[0], -fw[0] * dr[1] + fw[1] * dr[0]];
const tela = (i) => { const B = caixa(i); const xs = []; const ys = []; for (const x of [B[0], B[1]]) for (const z of [B[2], B[3]]) for (const y of [B[4], B[5]]) { xs.push(x * dr[0] + y * dr[1] + z * dr[2]); ys.push(x * up[0] + y * up[1] + z * up[2]); } return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
const piscinas = [['vizinha-chique-1', [18.7, 23.7, -1.0, 6.0]], ['vizinha-chique-2', [-16.4, -11.4, -1.7, 5.3]]];
const lotesVizinhos = [[11, 31, -14, 8], [-31, -11, -14, 8]]; /* x0, x1, z0, z1 dos lotes das vizinhas chiques */
const ehMovel = (i) => /^(cama|mesa|fogao|geladeira|tv|cozinha|banheiro|sofa|porta|janela|janela-pequena)-n\d\.glb$/.test(i.peca) || i.peca === 'micro-ondas.glb';
const ehMicro = (i) => i.peca === 'micro-ondas.glb'; const ehCozinha = (i) => /^cozinha-n\d\.glb$/.test(i.peca);
const ehMovelGrande = (i) => ehMovel(i) && !/^(porta|janela|janela-pequena)-/.test(i.peca);
function conferir(n, lista) {
  const achados = []; const falha = (t) => achados.push(`[${n}] ${t}`);
  const todos = [...lista, ...sem, ...carrosViz];
  /* dois pisos coplanares sobrepostos */
  const pisos = lista.filter((i) => topoDoPiso(i) !== null);
  for (let a = 0; a < pisos.length; a++) for (let b = a + 1; b < pisos.length; b++) {
    const A = caixa(pisos[a]); const B = caixa(pisos[b]);
    const ov = Math.max(0, Math.min(A[1], B[1]) - Math.max(A[0], B[0])) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[2], B[2]));
    if (ov > 1e-4 && Math.abs(topoDoPiso(pisos[a]) - topoDoPiso(pisos[b])) < 0.005) falha(`pisos coplanares: ${pisos[a].id} e ${pisos[b].id} (topo ${topoDoPiso(pisos[a])} m, ${ov.toFixed(2)} m2 em comum)`);
  }
  const ign = (i) => i.peca.startsWith('patio-placa') || i.peca.startsWith('terreno-baldio') || ehCerca(i) || ehPortao(i) || ehFachada(i) || ehTelhado(i) || /^casa-jogador-tampa-(baixa|alta)-n\d\.glb$/.test(i.peca) || ehMovel(i) || i.grupo === 'rua' || i.peca.startsWith('grama-alta') || i.peca === 'caminho-n1.glb' || i.peca.startsWith('vizinha-chique') || i.peca === 'entrada-carro.glb';
  const alvo = todos.filter((i) => !ign(i));
  for (let a = 0; a < alvo.length; a++) for (let b = a + 1; b < alvo.length; b++) if (!([alvo[a], alvo[b]].some((q) => q.peca.startsWith('garagem')) && [alvo[a], alvo[b]].some((q) => q.peca === 'carro-n1.glb')) && cruza(caixa(alvo[a]), caixa(alvo[b]))) falha(`${alvo[a].id} x ${alvo[b].id}`);
  const limites = lista.filter((i) => ehCerca(i) || ehPortao(i));
  for (const s of lista.filter((i) => ehSolido(i) || ehTelhado(i))) for (const l of limites) if (cruza(caixa(s), caixa(l))) falha(`${s.id} x ${l.id}`);
  for (const c of todos.filter((i) => i.peca.startsWith('carro'))) for (const [nome, p] of piscinas) if (cruza(caixa(c), p)) falha(`${c.id} SOBRE A PISCINA de ${nome}`);
  for (const [id, lote] of [['carro-vizinho-1', 'vizinha-chique-1'], ['carro-vizinho-2', 'vizinha-chique-2']]) { const A = caixa(carrosViz.find((i) => i.id === id)); const ga = cena.lotes[lote].garagem; if (!(A[0] >= ga.x[0] && A[1] <= ga.x[1] && A[2] >= ga.z[0] && A[3] <= ga.z[1])) falha(`${id} fora da garagem`); }
  for (const i of lista.filter((i) => i.peca === 'arbusto.glb' || ehArvore(i) || i.peca === 'carro-n1.glb' || i.peca.startsWith('garagem') || i.peca.startsWith('horta'))) { const d = i.peca === 'arbusto.glb' || i.peca === 'carro-n1.glb' || ehArvore(i) ? distCaminho(i.pos[0], i.pos[2]) : 9; if (d < 1.2) falha(`${i.id} a ${d.toFixed(2)} m do eixo do caminho`); }
  /* tudo do lote do jogador fica fora dos lotes das vizinhas chiques */
  for (const i of lista.filter((i) => !ign(i) || i.peca.startsWith('terreno-baldio') || ehCerca(i) || ehPortao(i) || i.peca.startsWith('patio-placa'))) { const B = caixa(i); for (const [a, b, c, d] of lotesVizinhos) if (cruza(B, [a, b, c, d])) falha(`${i.id} entra no lote de uma vizinha chique`); }
  /* a árvore: tronco (círculo de 0,3 m) a 0,5 m ou mais de carro, casa, cerca, portão, garagem e entrada; a caixa inteira a 0,5 m ou mais das cercas, da garagem e da entrada */
  for (const arv of lista.filter(ehArvore)) {
    const [tx, , tz] = [arv.pos[0] + ancoraDoGlb(arv.peca, 'ancora-tronco')[0], 0, arv.pos[2] + ancoraDoGlb(arv.peca, 'ancora-tronco')[2]];
    const A = caixa(arv);
    for (const o of lista.filter((i) => ['carro-n1.glb', 'entrada-carro.glb'].includes(i.peca) || ehCasa(i) || ehCerca(i) || ehPortao(i) || i.peca.startsWith('garagem'))) {
      const B = caixa(o); const d = Math.hypot(Math.max(B[0] - tx, 0, tx - B[1]), Math.max(B[2] - tz, 0, tz - B[3]));
      if (d < 0.3 + 0.2) falha(`tronco da árvore a ${d.toFixed(2)} m de ${o.id}`);
    }
    for (const o of lista.filter((i) => ehCerca(i) || i.peca === 'entrada-carro.glb' || i.peca.startsWith('garagem'))) { const d = dist2(A, caixa(o)); if (d < 0.5) falha(`árvore a ${d.toFixed(2)} m de ${o.id} (mínimo 0,5 m)`); }
    /* tela da câmera do jogo: a árvore não cobre carro, casa, garagem nem portão (mais de 25 % da caixa dela, estando mais perto da câmera) */
    const TA = tela(arv); const prof = (q) => q.pos[0] * 0.5 + q.pos[2] * 0.5;
    for (const o of lista.filter((i) => ['carro-n1.glb'].includes(i.peca) || ehCasa(i) || ehPortao(i) || i.peca.startsWith('garagem'))) {
      const T2 = tela(o); const ov = Math.max(0, Math.min(TA[1], T2[1]) - Math.max(TA[0], T2[0])) * Math.max(0, Math.min(TA[3], T2[3]) - Math.max(TA[2], T2[2]));
      const frac = ov / ((TA[1] - TA[0]) * (TA[3] - TA[2]));
      if ((o.peca.startsWith('carro') && ov > 0) || (frac > 0.25 && prof(arv) > prof(o))) falha(`árvore na frente de ${o.id} na tela (${(frac * 100).toFixed(0)} % da caixa dela)`);
    }
  }
  /* portão de carro na linha da calçada; o carro atrás dele (n1) ou dentro da garagem, no eixo do portão (n2 e n3) */
  const pc = lista.find((i) => i.peca === 'portao-carro-n1.glb'); const car = lista.find((i) => i.peca === 'carro-n1.glb');
  if (pc.pos[2] !== cena.lotes.rua.calcada[0]) falha('portão de carro fora da linha da calçada');
  const C = caixa(car);
  if (!(C[3] < pc.pos[2] && C[0] >= pc.pos[0] - 1.5 && C[1] <= pc.pos[0] + 1.5)) falha('carro não está atrás do portão de carro');
  const gar = lista.find((i) => i.peca.startsWith('garagem')); if (gar) { const G = caixa(gar); if (!(C[0] >= G[0] && C[1] <= G[1] && C[2] >= G[2] && C[3] <= G[3])) falha('carro fora da garagem'); }
  /* entrada: de ponta a ponta entre a garagem e o portão */
  const ent = lista.filter((i) => i.peca === 'entrada-carro.glb'); if (ent.length) { const zs = ent.map((e) => caixa(e)); const z0 = Math.min(...zs.map((b) => b[2])); const z1 = Math.max(...zs.map((b) => b[3])); const G = caixa(gar); if (Math.abs(z0 - G[3]) > 0.02 || Math.abs(z1 - pc.pos[2]) > 0.01) falha(`entrada vai de z ${z0} a ${z1}, e a garagem acaba em ${G[3]} e o portão fica em ${pc.pos[2]}`); }
  /* a ala de expansão (n2 e n3; no n1 o lote termina em x = 2): nada do lote ocupa o espaço dela, e sobra 1 m ou mais de passagem até a garagem */
  const AB = alaBox(n === 'n3' ? 2 : 1); const cenaAla = [AB[0], AB[1], AB[2], AB[3]];
  if (n !== 'n1') {
    for (const i of lista.filter((i) => !ehCasa(i) && !/^casa-jogador-tampa-(baixa|alta)-n\d\.glb$/.test(i.peca) && !ehFachada(i) && !i.peca.startsWith('patio-placa') && !i.peca.startsWith('terreno-baldio') && !ehTelhado(i) && !ehMovel(i))) if (cruza(cenaAla, caixa(i))) falha(`${i.id} dentro do espaço da ala de expansão`);
    const gar = lista.find((i) => i.peca.startsWith('garagem')); const G = caixa(gar); const passagem = G[0] - AB[1];
    if (passagem < 1) falha(`passagem até a garagem de ${passagem.toFixed(2)} m (mínimo 1 m)`);
  }
  /* mato e placa de grama dentro da pegada de uma construção: tufo que cruza a pegada reprova (casa, ala, garagem, vizinhas); placa de chão inteira sob a casa ou a garagem também */
  const construcoes = [...lista, ...sem].filter((i) => ehCasa(i) || i.peca.startsWith('garagem') || i.peca.startsWith('vizinha-chique') || i.peca === 'vizinha-simples.glb');
  for (const t of lista.filter((i) => i.peca.startsWith('grama-alta'))) {
    const T = caixa(t);
    for (const c of construcoes) if (cruza(T, caixa(c))) falha(`tufo ${t.id} dentro da pegada de ${c.id}`);
    if (cruza(T, cenaAla)) falha(`tufo ${t.id} dentro da pegada da ala`);
  }
  for (const p of lista.filter((i) => i.peca.startsWith('patio-placa'))) { if (p.peca === 'patio-placa.glb' && !tufoLivre(p.pos[0], p.pos[2], p.rotY)) falha(`tufo da placa ${p.id} dentro da pegada de uma construção`); const P = caixa(p); for (const [a, b, c, d, nome] of PEGADAS) if (P[0] >= a - 1e-6 && P[1] <= b + 1e-6 && P[2] >= c - 1e-6 && P[3] <= d + 1e-6) falha(`placa ${p.id} inteira dentro da pegada da ${nome}`); }
  /* móveis: dentro da casa e sem se tocar (porta e janela não contam) */
  const casaB = caixa(lista.find(ehCasa)); const moveis = lista.filter(ehMovelGrande);
  for (const mv of moveis) { const B = caixa(mv); if (!(B[0] >= casaB[0] && B[1] <= casaB[1] && B[2] >= casaB[2] && B[3] <= casaB[3])) falha(`${mv.id} fora da casa`); }
  for (let a = 0; a < moveis.length; a++) for (let b = a + 1; b < moveis.length; b++) if (cruza(caixa(moveis[a]), caixa(moveis[b])) && !(([moveis[a], moveis[b]].some(ehMicro)) && [moveis[a], moveis[b]].some(ehCozinha))) falha(`móveis se tocam: ${moveis[a].id} e ${moveis[b].id}`);
  /* micro-ondas: o contato com a bancada da cozinha é o único esperado; a base assenta no tampo (1,02 m acima do piso da cozinha), a pegada fica dentro da cozinha e a caixa em 3D não cruza janela, fogão nem geladeira */
  const micro = lista.find(ehMicro); const coz = lista.find(ehCozinha);
  if (micro && coz) {
    const M = caixa(micro); const Z = caixa(coz); const baseY = micro.pos[1] + glb(micro.peca).mn[1]; const topoY = micro.pos[1] + glb(micro.peca).mx[1];
    if (Math.abs(baseY - (coz.pos[1] + 1.02)) > 0.005) falha(`micro-ondas com a base em y ${baseY.toFixed(3)}, e o tampo da cozinha está em ${(coz.pos[1] + 1.02).toFixed(3)}`);
    if (!(M[0] >= Z[0] && M[1] <= Z[1] && M[2] >= Z[2] && M[3] <= Z[3])) falha('micro-ondas fora do tampo da cozinha');
    for (const o of lista.filter((i) => /^(janela|janela-pequena|fogao|geladeira)-n\d\.glb$/.test(i.peca))) { const O = caixa(o); const g2 = glb(o.peca); if (cruza(M, O) && baseY < o.pos[1] + g2.mx[1] && topoY > o.pos[1] + g2.mn[1]) falha(`micro-ondas cruza ${o.id} em 3D`); }
  }
  falhasDeFaixa(lista, casaB).forEach(falha);
  return achados;
}
/* faixas de passagem de 0,8 m de profundidade: porta de entrada e vão da ala (do lado de dentro da parede) e vão do banheiro (do lado de fora, na sala); largura de 1 m, a do vão. Nenhum móvel grande pode entrar numa faixa. */
const PROF_FAIXA = 0.8; const LARG_FAIXA = 1.0; const PAREDE = 0.25;
function faixasDaCasa(casa) {
  const a = (nome) => { const t = ancoraDoGlb(casa.peca, nome); return [casa.pos[0] + t[0], casa.pos[2] + t[2]]; };
  const [ex, ez] = a('ancora-porta-entrada'); const [px, pz] = a('ancora-expansao'); const [bx, bz] = a('ancora-porta-banheiro');
  const h = LARG_FAIXA / 2; /* ancora-porta-entrada está no plano do meio da mureta da frente: a face de dentro fica 0,125 m para dentro */
  return [
    { nome: 'porta de entrada', caixa: [ex - h, ex + h, ez - PAREDE / 2 - PROF_FAIXA, ez - PAREDE / 2] },
    { nome: 'vão da ala', caixa: [px - PAREDE / 2 - PROF_FAIXA, px - PAREDE / 2, pz - h, pz + h] },
    { nome: 'vão do banheiro', caixa: [bx - h, bx + h, bz + 0.05, bz + 0.05 + PROF_FAIXA] },
  ];
}
function falhasDeFaixa(lista, casa) {
  const out = [];
  const moveis = lista.filter(ehMovelGrande);
  for (const f of faixasDaCasa(lista.find(ehCasa))) for (const mv of moveis) { const B = caixa(mv); if (cruza(B, f.caixa)) out.push(`${mv.id} na faixa de passagem de 0,8 m da ${f.nome}`); }
  return out;
}
const todosAchados = [...conferir('n1', L.n1), ...conferir('n2', L.n2), ...conferir('n3', L.n3)];
console.log(`itens n1: ${L.n1.length}, n2: ${L.n2.length} (+${d2.modulos_extras.length} -${d2.modulos_removidos.length}), n3: ${L.n3.length} (+${d3.modulos_extras.length} -${d3.modulos_removidos.length}); ala em x ${alaBox(1)[0].toFixed(2)}..${alaBox(1)[1].toFixed(2)}, z ${alaBox(1)[2].toFixed(2)}..${alaBox(1)[3].toFixed(2)}`);
/* caso proposital: um móvel posto no meio de cada faixa tem de ser reprovado; se a conferência não o acusar, ela mesma está quebrada */
{ const casa = L.n1.find(ehCasa); const fx = faixasDaCasa(casa); const prop = { rotY: 0, grupo: 'casa', peca: 'geladeira-n1.glb' };
  fx.forEach((f, k) => { const g = glb(prop.peca); const cx = (f.caixa[0] + f.caixa[1]) / 2; const cz = (f.caixa[2] + f.caixa[3]) / 2;
    const ach = falhasDeFaixa([casa, { ...prop, id: `movel-proposital-${k}`, pos: [cx, 0, cz] }], casa).filter((t) => t.includes(f.nome));
    if (ach.length !== 1) todosAchados.push(`AUTOTESTE: o móvel proposital no centro da faixa da ${f.nome} não foi reprovado`); });
  console.log('autoteste das faixas de passagem: ' + fx.map((f) => f.nome).join(', ') + ' acusam o móvel proposital'); }
console.log(todosAchados.length ? 'sobreposições:\n' + todosAchados.join('\n') : 'nenhuma sobreposição');
