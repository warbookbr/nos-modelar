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

/* ---- configurações do lote do jogador: módulo de 2 m para o chão, de 1 m para a cerca ---- */
const MOD = 2;
const INICIAL = { x: [-10, 2], z: [-6, 8] }; /* 12 por 14 m */
const MAXIMO = { x: [-10, 10], z: [-8, 8] }; /* 20 por 16 m, o lote da vizinha simples */
const FRENTE = 8;
const PORTAO_PED = -0.5; /* centro, em x: o caminho de pedra chega aqui */
const PORTAO_CARRO = -7.5; /* vão de 3 m: de -9 a -6 */
const CASA = { x: -4.5, z: -2.4 }; /* 1,85 m mais para a frente que antes (-4,25) */
const PORTA_X = CASA.x + 1.8;

/* origem do GLB do caminho (centro da caixa) de modo que ancora-porta caia na porta e ancora-portao no portão de pedestre */
const ancoraDoGlb = (nome, anc) => { const b = readFileSync(resolve(raiz, 'entregas/jogo', nome)); const j = JSON.parse(b.slice(20, 20 + b.readUInt32LE(12)).toString()); return j.nodes.find((n) => n.name === anc).translation; };
const aPorta = ancoraDoGlb('caminho-n1.glb', 'ancora-porta');
const CAMINHO = [r2(PORTA_X - aPorta[0]), r2(CASA.z + 2.79 + 0.06 - aPorta[2])]; /* a primeira pedra a 6 cm da porta */
/* distância do ponto (x, z) da cena ao eixo do caminho, em metro */
const distCaminho = (x, z) => { let d = 9; for (let zl = -TRACADO.comprimento / 2; zl <= TRACADO.comprimento / 2; zl += 50) d = Math.min(d, Math.hypot(x - CAMINHO[0] - aPorta[0] - (centroX(TRACADO, zl) - centroX(TRACADO, -TRACADO.comprimento / 2)) / 1000, z - CAMINHO[1] - aPorta[2] - (zl + TRACADO.comprimento / 2) / 1000)); return d; };
const BUSTOS = [[-1.2, 0.9], [-5.5, 0.9]];
const dentro = (c, x, z) => x >= c.x[0] && x <= c.x[1] && z >= c.z[0] && z <= c.z[1];
const itens = [];
const item = (o) => { itens.push({ ...o, rotY: o.rotY ?? 0, grupo: o.grupo ?? 'casa' }); return o.id; };
const por = (n, w = 2) => String(n).padStart(w, '0');

function placas(cfg, prefixo, filtro = () => true) {
  const out = [];
  for (let x = cfg.x[0] + MOD / 2, i = 0; x < cfg.x[1]; x += MOD, i++) for (let z = cfg.z[0] + MOD / 2, j = 0; z < cfg.z[1]; z += MOD, j++) {
    if (!filtro(x, z)) continue;
    const rot = [0, 90, 180, 270][(Math.round((x + 11) / MOD) * 7 + Math.round((z + 9) / MOD) * 13) % 4];
    out.push({ id: `${prefixo}-${por(Math.round((x + 11) / MOD))}-${por(Math.round((z + 9) / MOD))}`, peca: 'patio-placa.glb', pos: [x, 0, z], rotY: rot, tamanho: [MOD, 0.16, MOD], grupo: 'casa' });
  }
  return out;
}

/* cerca: módulos de 1 m, mourão na ponta -x; laterais girados 90 graus; cantos em cerca-canto */
function perimetro(cfg, prefixo, abertoNaFrente) {
  const out = [];
  const [x0, x1] = cfg.x; const [z0, z1] = cfg.z;
  const mod = (id, x, z, rotY) => out.push({ id, peca: 'cerca-n1.glb', pos: [x, 0, z], rotY, tamanho: [1.0, 0.75, 0.12], grupo: 'casa' });
  for (let x = x0 + 0.5; x < x1; x += 1) if (!abertoNaFrente(x)) mod(`${prefixo}-frente-${por(Math.round(x - x0 + 0.5))}`, x, z1, 0);
  for (let x = x0 + 0.5; x < x1; x += 1) mod(`${prefixo}-fundo-${por(Math.round(x - x0 + 0.5))}`, x, z0, 0);
  for (let z = z0 + 0.5; z < z1; z += 1) { mod(`${prefixo}-esquerda-${por(Math.round(z - z0 + 0.5))}`, x0, z, 90); mod(`${prefixo}-direita-${por(Math.round(z - z0 + 0.5))}`, x1, z, 90); }
  return out;
}
const cantos = (cfg, prefixo) => [[cfg.x[0], cfg.z[0]], [cfg.x[1], cfg.z[0]], [cfg.x[0], cfg.z[1]], [cfg.x[1], cfg.z[1]]].map(([x, z], k) => ({ id: `${prefixo}-canto-${k + 1}`, peca: 'cerca-canto-n1.glb', pos: [x, 0, z], rotY: 0, tamanho: [0.16, 0.85, 0.16], grupo: 'casa' }));
const vaoDosPortoes = (x) => Math.abs(x - PORTAO_PED) < 0.51 || Math.abs(x - PORTAO_CARRO) < 1.51;

/* ---- grama alta: espalhada por sorteio com semente fixa, longe de tudo que ocupa o chão ---- */
const gA = glb('grama-alta-a.glb'); const gB = glb('grama-alta-b.glb'); const gC = glb('grama-alta-c.glb');
const variantes = [['grama-alta-a.glb', gA], ['grama-alta-b.glb', gB], ['grama-alta-c.glb', gC]];
const reservas = [ /* [x0, x1, z0, z1] */
  [CASA.x - 3.9, CASA.x + 3.9, CASA.z - 3.2, CASA.z + 3.3], /* casa e beiral */
  [PORTAO_CARRO - 1.6, PORTAO_CARRO + 1.6, 1.8, 8.2], /* pátio do carro */
];
const ARVORE = [0.5, -4.6]; /* atrás e à direita da casa, a 0,5 m ou mais das cercas (x 2 e z -6) e do beiral (x -0,7), longe do carro e do caminho */
function gramaAlta(cfg, semente, quantos, prefixo, filtro) {
  const rnd = prng(semente); const out = []; const pts = [];
  for (let k = 0; k < 6000 && out.length < quantos; k++) {
    const x = cfg.x[0] + 0.7 + rnd() * (cfg.x[1] - cfg.x[0] - 1.4); const z = cfg.z[0] + 0.7 + rnd() * (cfg.z[1] - cfg.z[0] - 1.4);
    const v = Math.floor(rnd() * 3); const rot = Math.round(rnd() * 360);
    if (!filtro(x, z)) continue;
    if (distCaminho(x, z) < 1.0) continue;
    if (BUSTOS.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < 0.9)) continue;
    if (reservas.some(([a, b, c, d]) => x > a && x < b && z > c && z < d)) continue;
    if (Math.hypot(x - ARVORE[0], z - ARVORE[1]) < 1.4) continue;
    if (pts.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.7)) continue;
    pts.push([x, z]);
    out.push({ id: `${prefixo}-${por(out.length + 1, 3)}`, peca: variantes[v][0], pos: [r2(x), 0.04, r2(z)], rotY: rot, tamanho: variantes[v][1].tam, grupo: 'casa', nota: out.length === 0 ? 'tufos soltos para o minijogo de cortar grama; semente fixa' : undefined });
  }
  return out;
}

/* ---- itens da cena n1: lote inicial ---- */
placas(INICIAL, 'placa').forEach(item);
perimetro(INICIAL, 'cerca', vaoDosPortoes).forEach(item);
cantos(INICIAL, 'cerca').forEach(item);
item({ id: 'portao', peca: 'portao-n1.glb', pos: [PORTAO_PED, 0, FRENTE], tamanho: [1.0, 0.92, 0.14], nota: 'portão de pedestre; dobradiça em x = -1,0; o caminho de pedra chega aqui' });
item({ id: 'portao-carro', peca: 'portao-carro-n1.glb', pos: [PORTAO_CARRO, 0, FRENTE], tamanho: [3.0, 0.92, 0.14], nota: 'portão de carro de 3 m; dobradiça em x = -9,0; o carro fica no pátio, atrás dele' });
item({ id: 'casa', peca: 'casa-jogador.glb', pos: [CASA.x, 0, CASA.z], tamanho: [7.08, 2.7, 5.58], nota: '1,85 m mais perto da rua que na versão anterior; porta na frente (+z), centro em x = -2,7; banheiro no canto de trás à esquerda; os móveis entram pelas âncoras da casa' });
item({ id: 'fachada', peca: 'casa-jogador-fachada.glb', pos: [CASA.x, 0.6, CASA.z + 0.125], tamanho: [7.0, 2.1, 5.25], nota: 'parte de cima das paredes da frente e da direita; o jogo liga junto com o telhado e esconde quando olha para dentro' });
item({ id: 'telhado', peca: 'casa-jogador-telhado.glb', pos: [CASA.x, 2.7, CASA.z], tamanho: [7.6, 1.49, 6.1], nota: 'mesmo x e z da casa, apoiado em y = 2,7 (ancora-telhado da casa); o jogo esconde quando olha para dentro' });
item({ id: 'caminho', peca: 'caminho-n1.glb', pos: [CAMINHO[0], 0, CAMINHO[1]], tamanho: [2.92, 0.15, 7.24], nota: 'caminho de pedra n1 (caminho-n1/n2/n3.glb, mesmo traçado): sai da porta (x = -2,7, z = 0,4), segue reto e faz uma curva suave de 2,2 m para +x até o portão de pedestre (x = -0,5, z = 8)' });
item({ id: 'arbusto-1', peca: 'arbusto.glb', pos: [-1.2, 0, 0.9], tamanho: [0.9, 0.7, 0.9] });
item({ id: 'arbusto-2', peca: 'arbusto.glb', pos: [-5.5, 0, 0.9], tamanho: [0.9, 0.7, 0.9] });
item({ id: 'arvore-seca', peca: 'arvore-seca.glb', pos: [ARVORE[0], 0.04, ARVORE[1]], tamanho: [1.66, 2.44, 1.46], nota: 'árvore seca do terreno n1, sem folhas, escala 0,6; substitui a árvore viva e os canteiros do n1' });
item({ id: 'carro', peca: 'carro-n1.glb', pos: [PORTAO_CARRO, 0.04, 4.5], tamanho: [1.84, 1.51, 4.11], nota: 'no pátio, atrás do portão de carro, com 1,4 m de folga até o portão e 2 m até a casa; frente para +z' });
/* terreno baldio: placas de terra na área que o lote ocupará ao crescer, sem cerca; saem no lote máximo */
const rndBaldio = prng(20261212);
const baldio = placas(MAXIMO, 'baldio', (x, z) => !dentro(INICIAL, x, z)).map((b, k) => ({ ...b, peca: rndBaldio() < 0.5 ? 'terreno-baldio-a.glb' : 'terreno-baldio-b.glb', rotY: [0, 90, 180, 270][Math.floor(rndBaldio() * 4)], tamanho: [MOD, 0.14, MOD], nota: k === 0 ? 'terreno baldio: placas de terra de 2 por 2 m sem cerca, na área que o lote ocupa ao crescer; somem no lote máximo (modulos_removidos)' : undefined }));
baldio.forEach(item);
gramaAlta(INICIAL, 20261210, 150, 'grama-alta', () => true).forEach((g) => item(g));

/* ---- configuração máxima: o que se soma e o que sai ---- */
const extrasPlacas = placas(MAXIMO, 'placa', (x, z) => !dentro(INICIAL, x, z));
const extrasCerca = perimetro(MAXIMO, 'cercaM', vaoDosPortoes).filter((m) => !(m.pos[2] === FRENTE && m.pos[0] < INICIAL.x[1]) && !(m.id.includes('-fundo-') && false));
const novosCantos = cantos(MAXIMO, 'cerca').filter((c) => !itens.some((i) => i.id === c.id && i.pos[0] === c.pos[0] && i.pos[2] === c.pos[2]));
const idsIniciais = new Set(itens.map((i) => i.id));
/* o que a expansão tira: cerca do lado direito e do fundo do lote inicial (agora interior) e os cantos que deixam de ser canto */
const cercaInicial = itens.filter((i) => i.peca === 'cerca-n1.glb' || i.peca === 'cerca-canto-n1.glb');
const mantidas = new Set([...perimetro(MAXIMO, 'cercaM', vaoDosPortoes), ...cantos(MAXIMO, 'cerca')].map((m) => `${m.peca}@${m.pos[0]},${m.pos[2]},${m.rotY}`));
const removidos = [...baldio.map((b) => b.id), ...cercaInicial.filter((i) => !mantidas.has(`${i.peca}@${i.pos[0]},${i.pos[2]},${i.rotY}`)).map((i) => i.id)];
const modulosExtras = [
  ...extrasPlacas,
  ...[...extrasCerca, ...cantos(MAXIMO, 'cerca')].filter((m) => !cercaInicial.some((i) => i.peca === m.peca && i.pos[0] === m.pos[0] && i.pos[2] === m.pos[2] && i.rotY === m.rotY)).map((m) => ({ ...m, id: m.id.replace('cerca-canto', 'cercaM-canto') })),
  ...gramaAlta(MAXIMO, 20261211, 150, 'grama-alta-M', (x, z) => !dentro(INICIAL, x, z)),
];

/* ---- carros das vizinhas chiques: dentro da garagem aberta de cada lote ---- */
const sem = cena.itens.filter((i) => i.grupo !== 'casa' && !i.id.startsWith('carro-vizinho'));
const carrosViz = [
  { id: 'carro-vizinho-1', peca: 'carro-vizinho-1.glb', pos: [26.3, 0.14, -8.5], rotY: 0, tamanho: [1.92, 1.4, 4.1], nota: 'dentro da garagem aberta da vizinha chique 1 (garagem local x 3,3 a 7,3 e z -8,2 a -2,5; piscina em x -2,3 a 2,7)', grupo: 'vizinhos' },
  { id: 'carro-vizinho-2', peca: 'carro-vizinho-2.glb', pos: [-26.75, 0.14, -8.6], rotY: 0, tamanho: [1.94, 1.52, 4.4], nota: 'dentro da garagem aberta da vizinha chique 2 (garagem local x -8,2 a -3,0 e z -8,7 a -3,0; piscina em x 4,6 a 9,6)', grupo: 'vizinhos' },
];

cena.itens = [...itens, ...sem, ...carrosViz].sort((a, b) => (a.grupo === b.grupo ? 0 : 0));
cena.lotes.jogador = {
  centro: [0, 0, 0], tamanho: [20, 16], tamanho_maximo: [20, 16],
  inicial: { x: INICIAL.x, z: INICIAL.z, tamanho: [12, 14], modulo_chao: MOD, modulo_cerca: 1 },
  maximo: { x: MAXIMO.x, z: MAXIMO.z, tamanho: [20, 16], modulos_extras: modulosExtras, modulos_removidos: removidos,
    nota: 'o lote cresce de 12 por 14 m (42 placas de 2 m) até 20 por 16 m, o tamanho do lote da vizinha simples (80 placas); modulos_extras se somam à cena inicial e modulos_removidos saem dela (cerca que passa a ficar no interior)' },
};
cena.lotes['vizinha-chique-1'].garagem = { x: [24.3, 28.3], z: [-11.2, -5.5], nota: 'interior da garagem aberta, em coordenadas da cena' };
cena.lotes['vizinha-chique-2'].garagem = { x: [-29.2, -24.0], z: [-11.7, -6.0], nota: 'interior da garagem aberta, em coordenadas da cena' };
cena.descricao = cena.descricao.replace(/ Todas as casas/, ' O lote do jogador é modular: a cena mostra a configuração inicial (12 por 14 m, em lotes.jogador.inicial) e lotes.jogador.maximo lista os módulos que o levam a 20 por 16 m. Todas as casas');
cena.terreno_n1 = 'sem horta (sem canteiros), árvore seca e muita grama alta em tufos soltos (grama-alta-a, b e c) para o minijogo de cortar grama; o n2 volta com canteiros e árvore viva';
writeFileSync(arq, JSON.stringify(cena, null, 1) + '\n');

/* ---- conferência de sobreposição no plano (caixas alinhadas) ---- */
const g = {};
const caixa = (i) => { g[i.peca] ??= glb(i.peca); const { mn, mx } = g[i.peca]; const c = Math.cos(i.rotY * Math.PI / 180); const s = Math.sin(i.rotY * Math.PI / 180);
  const cant = [[mn[0], mn[2]], [mx[0], mn[2]], [mn[0], mx[2]], [mx[0], mx[2]]].map(([x, z]) => [i.pos[0] + x * c + z * s, i.pos[2] - x * s + z * c]);
  return [Math.min(...cant.map((p) => p[0])), Math.max(...cant.map((p) => p[0])), Math.min(...cant.map((p) => p[1])), Math.max(...cant.map((p) => p[1])), i.pos[1] + mn[1], i.pos[1] + mx[1]]; };
const ignora = (i) => i.peca === 'patio-placa.glb' || i.peca.startsWith('terreno-baldio') || i.peca === 'cerca-n1.glb' || i.peca === 'cerca-canto-n1.glb' || i.peca.startsWith('portao') || i.peca === 'casa-jogador-fachada.glb' || i.peca === 'casa-jogador-telhado.glb' || i.grupo === 'rua';
const alvo = cena.itens.filter((i) => !ignora(i) && !i.peca.startsWith('grama-alta') && i.peca !== 'caminho-n1.glb' && !i.peca.startsWith('vizinha-chique'));
const achados = [];
for (let a = 0; a < alvo.length; a++) for (let b = a + 1; b < alvo.length; b++) {
  const A = caixa(alvo[a]); const B = caixa(alvo[b]);
  if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) achados.push(`${alvo[a].id} x ${alvo[b].id}`);
}
/* cercas e portões contra casa, carro, árvore, arbustos, caminho */
const solidos = cena.itens.filter((i) => i.grupo === 'casa' && ['casa-jogador.glb', 'carro-n1.glb', 'arvore-seca.glb', 'arbusto.glb'].includes(i.peca));
const limites = cena.itens.filter((i) => i.peca === 'cerca-n1.glb' || i.peca === 'cerca-canto-n1.glb' || i.peca.startsWith('portao'));
for (const s of solidos) for (const l of limites) { const A = caixa(s); const B = caixa(l); if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) achados.push(`${s.id} x ${l.id}`); }
/* telhado e fachada contra cerca */
for (const s of cena.itens.filter((i) => i.peca === 'casa-jogador-telhado.glb')) for (const l of limites) { const A = caixa(s); const B = caixa(l); if (A[0] < B[1] && B[0] < A[1] && A[2] < B[3] && B[2] < A[3]) achados.push(`${s.id} x ${l.id}`); }
/* carros contra as piscinas (em coordenadas da cena) e dentro da garagem */
const piscinas = [['vizinha-chique-1', [18.7, 23.7, -1.0, 6.0]], ['vizinha-chique-2', [-16.4, -11.4, -1.7, 5.3]]];
for (const c of cena.itens.filter((i) => i.peca.startsWith('carro'))) for (const [n, p] of piscinas) { const A = caixa(c); if (A[0] < p[1] && p[0] < A[1] && A[2] < p[3] && p[2] < A[3]) achados.push(`${c.id} SOBRE A PISCINA de ${n}`); }
for (const [id, lote] of [['carro-vizinho-1', 'vizinha-chique-1'], ['carro-vizinho-2', 'vizinha-chique-2']]) { const A = caixa(cena.itens.find((i) => i.id === id)); const ga = cena.lotes[lote].garagem; if (!(A[0] >= ga.x[0] && A[1] <= ga.x[1] && A[2] >= ga.z[0] && A[3] <= ga.z[1])) achados.push(`${id} fora da garagem`); }
for (const i of cena.itens.filter((i) => i.peca === 'arbusto.glb' || i.peca === 'arvore-seca.glb' || i.peca === 'carro-n1.glb')) { const d = distCaminho(i.pos[0], i.pos[2]); if (d < 1.2) achados.push(`${i.id} a ${d.toFixed(2)} m do eixo do caminho`); }
/* tronco da árvore (círculo de 0,3 m) contra as caixas de carro, casa e cerca, e distância ao caminho */
const arv = cena.itens.find((i) => i.id === 'arvore-seca');
for (const o of cena.itens.filter((i) => ['carro-n1.glb', 'casa-jogador.glb', 'cerca-n1.glb', 'cerca-canto-n1.glb'].includes(i.peca) || i.peca.startsWith('portao'))) {
  const B = caixa(o); const dx = Math.max(B[0] - arv.pos[0], 0, arv.pos[0] - B[1]); const dz = Math.max(B[2] - arv.pos[2], 0, arv.pos[2] - B[3]);
  if (Math.hypot(dx, dz) < 0.3 + 0.2) achados.push(`tronco da árvore a ${Math.hypot(dx, dz).toFixed(2)} m de ${o.id}`);
}
/* a árvore (caixa inteira, com os galhos) fica dentro do lote, a 0,5 m ou mais de qualquer cerca */
{ const A = caixa(arv); for (const c of cena.itens.filter((i) => i.peca === 'cerca-n1.glb' || i.peca === 'cerca-canto-n1.glb')) { const B = caixa(c); const d = Math.hypot(Math.max(B[0] - A[1], 0, A[0] - B[1]), Math.max(B[2] - A[3], 0, A[2] - B[3])); if (d < 0.5) achados.push(`árvore seca a ${d.toFixed(2)} m de ${c.id} (mínimo 0,5 m)`); } }
/* sobreposição na tela da câmera do jogo (olhando para -x -z, elevação de 45 graus): árvore contra carro, casa e portões */
const fw = [-0.5, -Math.SQRT1_2, -0.5]; const dr = [1 / Math.SQRT2, 0, -1 / Math.SQRT2];
const up = [-fw[1] * dr[2] + fw[2] * dr[1], fw[0] * dr[2] - fw[2] * dr[0], -fw[0] * dr[1] + fw[1] * dr[0]];
const tela = (i) => { const B = caixa(i); const xs = []; const ys = []; for (const x of [B[0], B[1]]) for (const z of [B[2], B[3]]) for (const y of [B[4], B[5]]) { xs.push(x * dr[0] + y * dr[1] + z * dr[2]); ys.push(x * up[0] + y * up[1] + z * up[2]); } return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; };
const TA = tela(arv);
for (const o of cena.itens.filter((i) => ['carro-n1.glb', 'casa-jogador.glb'].includes(i.peca) || i.peca.startsWith('portao'))) { /* o telhado fica de fora: a caixa projetada do beiral é grossa demais para esta conferência */
  const T2 = tela(o);
  const prof = (q) => q.pos[0] * 0.5 + q.pos[2] * 0.5; /* maior = mais perto da câmera */
  const ov = Math.max(0, Math.min(TA[1], T2[1]) - Math.max(TA[0], T2[0])) * Math.max(0, Math.min(TA[3], T2[3]) - Math.max(TA[2], T2[2]));
  const frac = ov / ((TA[1] - TA[0]) * (TA[3] - TA[2])); /* parte da caixa da árvore na tela que cai sobre o outro item */
  if ((o.peca.startsWith('carro') && ov > 0) || (frac > 0.25 && prof(arv) > prof(o))) achados.push(`árvore seca na frente de ${o.id} na tela (${(frac * 100).toFixed(0)} % da caixa dela), ou encostada no carro`);
}
/* portão de carro: na linha da calçada, voltado para a rua e à frente do carro */
const pc = cena.itens.find((i) => i.id === 'portao-carro'); const car = cena.itens.find((i) => i.id === 'carro');
if (pc.pos[2] !== cena.lotes.rua.calcada[0]) achados.push('portão de carro fora da linha da calçada');
if (!(caixa(car)[3] < pc.pos[2] && caixa(car)[0] >= pc.pos[0] - 1.5 && caixa(car)[1] <= pc.pos[0] + 1.5)) achados.push('carro não está atrás do portão de carro');
console.log(`itens: ${cena.itens.length}; extras do máximo: ${modulosExtras.length}; removidos: ${removidos.length}`);
console.log(achados.length ? 'sobreposições:\n' + achados.join('\n') : 'nenhuma sobreposição');
