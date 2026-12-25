#!/usr/bin/env node
/* vestir.mjs — solta um pano sobre um móvel e mostra o resultado: as medidas na tela e a imagem de duas vistas, em segundos.
 *
 * O pedido é um `.json` com `movel`, `pano` e `nivel`, no formato de `procedural/familias/tecido/vestir.js`; os prontos estão em
 * `tools/fixtures/tecido/`. O desenho é em software, sem navegador nem Blender: serve para escolher os números do pano, e não substitui
 * a bancada nem a aprovação da pessoa. O `--json` grava a malha, em milímetro, ao lado da imagem.
 *
 *   npm run vestir -- <pedido.json | nome do pronto> [--nivel=simples|medio|detalhado] [--triangulos=<teto>] [--saida=<imagem.png>] [--json]
 *   npm run vestir -- <cena.glb> --pousado=<expressão>   acusa a parte com esse nome que está sem apoio embaixo
 *   npm run vestir -- --ajuda */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync, crc32 } from 'node:zlib';
import { lerGlb } from '../../modulos/exportador-gltf/src/index.js';
import { apoio } from '../../procedural/familias/tecido/apoio.js';
import { ANGULO_LISO } from '../../procedural/familias/tecido/composicoes.js';
import { ErroDaQueda, prepararApoio } from '../../procedural/familias/tecido/queda.js';
import { NIVEIS, vestir } from '../../procedural/familias/tecido/vestir.js';

const PRONTOS = fileURLToPath(new URL('../fixtures/tecido/', import.meta.url));
const nomesProntos = () => readdirSync(PRONTOS).filter((a) => a.endsWith('.json')).map((a) => a.slice(0, -5));
const ajuda = () => `vestir: solta um pano sobre um móvel, confere e desenha.

  npm run vestir -- <pedido.json | pronto> [--nivel=${Object.keys(NIVEIS).join('|')}] [--triangulos=<teto>] [--saida=<imagem.png>] [--json]
  npm run vestir -- <cena.glb> --pousado=<expressão com o nome das partes>

A segunda forma diz se cada parte solta fica em pé onde está, e para que lado tomba a que não fica.
Prontos: ${nomesProntos().join(', ')}. A imagem vai para tmp/vestir/ se --saida não vier. Sai com 1 quando o pano é recusado.`;

export function lerArgumentos(args) {
  const o = { alvo: null, json: false, ajuda: false };
  for (const a of args) {
    const m = a.match(/^--(nivel|triangulos|saida|pousado)=(.+)$/);
    if (m) o[m[1]] = m[1] === 'triangulos' ? Number(m[2]) : m[2];
    else if (a === '--json') o.json = true; else if (a === '--ajuda') o.ajuda = true;
    else if (a.startsWith('--') || o.alvo) throw new Error(`vestir: não entendi ${a}; veja npm run vestir -- --ajuda`);
    else o.alvo = a;
  }
  return o;
}

export function triangulosDoGlb(bytes) {
  const { json, bin } = lerGlb(bytes);
  const ler = (i) => {
    const a = json.accessors[i], v = json.bufferViews[a.bufferView], n = { SCALAR: 1, VEC3: 3 }[a.type];
    const dv = new DataView(bin.buffer, bin.byteOffset + (v.byteOffset ?? 0) + (a.byteOffset ?? 0));
    const t = { 5126: ['getFloat32', 4], 5125: ['getUint32', 4], 5123: ['getUint16', 2] }[a.componentType];
    if (v.byteStride && v.byteStride !== t[1] * n) throw new Error('acessor intercalado não é lido por esta medida');
    return Array.from({ length: a.count }, (_, r) => Array.from({ length: n }, (_, c) => dv[t[0]]((r * n + c) * t[1], true)));
  };
  const saida = [];
  const no = (i, base) => {
    const x = json.nodes[i];
    if (x.matrix || x.rotation || x.scale) throw new Error(`o nó ${x.name} tem giro, escala ou matriz, que esta medida não lê`);
    const t = (x.translation ?? [0, 0, 0]).map((c, k) => c + base[k]);
    if (x.mesh !== undefined) for (const p of json.meshes[x.mesh].primitives) {
      const V = ler(p.attributes.POSITION).map((q) => q.map((c, k) => c + t[k])), I = ler(p.indices).flat();
      const m = json.materials[p.material];
      for (let k = 0; k < I.length; k += 3) saida.push({ p: [V[I[k]], V[I[k + 1]], V[I[k + 2]]], parte: x.name, material: m.name, cor: m.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1] });
    }
    for (const f of x.children ?? []) no(f, t);
  };
  for (const r of json.scenes[0].nodes) no(r, [0, 0, 0]);
  return saida;
}

const chave = (p) => p.map((c) => Math.round(c * 1e5)).join(',');

/* os corpos: triângulos da mesma parte ligados por vértice de mesma posição (0,01 mm) */
export function corpos(tris) {
  const pai = new Map(), raiz = (a) => { while (pai.get(a) !== a) a = pai.get(a); return a; };
  const id = (t, p) => { const k = `${t.parte}|${chave(p)}`; if (!pai.has(k)) pai.set(k, k); return k; };
  for (const t of tris) { const [a, b, c] = t.p.map((p) => raiz(id(t, p))); pai.set(b, a); pai.set(raiz(c), raiz(a)); }
  const grupos = new Map();
  for (const t of tris) { const r = raiz(id(t, t.p[0])); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(t); }
  return [...grupos.values()];
}

/** Confere o apoio das partes soltas de um .glb: cada corpo cujo nome casa com `pousado`, contra todos os outros e o chão em y = 0. */
export function conferirPousados(bytes, pousado) {
  const malhas = corpos(triangulosDoGlb(bytes)).map((T) => ({ nome: T[0].parte, vertices: T.flatMap((t) => t.p.map((p) => p.map((c) => c * 1000))), faces: T.map((_, i) => [3 * i, 3 * i + 1, 3 * i + 2]) }));
  const chao = { vertices: [[-1e5, 0, -1e5], [1e5, 0, -1e5], [1e5, 0, 1e5], [-1e5, 0, 1e5]], faces: [[0, 2, 1], [0, 3, 2]] }; const nome = new RegExp(pousado);
  return malhas.filter((m) => nome.test(m.nome)).map((m) => ({ nome: m.nome, ...apoio(m, [...malhas.filter((o) => o !== m), chao]) }));
}

function dizerPousados(arquivo, pousado, dizer) {
  if (!pousado) { dizer('vestir: diga quais partes estão pousadas, por exemplo --pousado=toalha'); return 1; }
  const R = conferirPousados(readFileSync(arquivo), pousado); if (!R.length) { dizer(`vestir: nenhuma parte do arquivo casa com ${pousado}`); return 1; }
  const lado = ([x, z]) => [Math.abs(x) > 0.38 && (x > 0 ? '+x' : '-x'), Math.abs(z) > 0.38 && (z > 0 ? '+z' : '-z')].filter(Boolean).join(' e ');
  for (const r of R) dizer(r.emPe ? `${r.nome}: apoiada` : `SEM APOIO ${r.nome}: ${r.falta ? `tomba para ${lado(r.falta)}` : `não encosta em nada embaixo${Number.isFinite(r.folgaMm) ? `, está a ${r.folgaMm.toFixed(1)} mm` : ''}`}`);
  return R.every((r) => r.emPe) ? 0 : 1;
}

/* o móvel como sólido: o contorno do apoio extrudado na largura */
export function malhaDoMovel(movel) {
  const perfil = movel.perfil ?? [[-movel.comprimento / 2, movel.altura], [movel.comprimento / 2, movel.altura]]; const w = movel.largura / 2;
  const { contorno: P } = prepararApoio({ perfil, grosso: movel.grosso ?? 30, meiaLargura: w }); const n = P.length; const k = perfil.length;
  const vertices = [-w, w].flatMap((x) => P.map(([z, y]) => [x, y, z])); const faces = [];
  for (let i = 0; i < n; i += 1) { const s = (i + 1) % n; faces.push([i, s, n + s], [i, n + s, n + i]); }
  for (let i = 0; i + 1 < k; i += 1) for (const [a, b, c] of [[i, n - 1 - i, n - 2 - i], [i, n - 2 - i, i + 1]]) faces.push([a, b, c], [n + a, n + c, n + b]);
  return { vertices, faces };
}

/* a luz de cada canto de face, com a normal somada às das vizinhas que dobram até `ANGULO_LISO`: o sombreado que o .glb leva */
const LIMITE_DO_LISO = Math.cos(ANGULO_LISO * Math.PI / 180);
function luzDosCantos({ vertices: V, faces }) {
  const n = faces.map(([a, b, c]) => { const [p, q, r] = [V[a], V[b], V[c]]; const u = q.map((v, e) => v - p[e]); const w = r.map((v, e) => v - p[e]); return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; });
  const m = n.map((v) => Math.hypot(...v) || 1); const em = V.map(() => []); faces.forEach((f, i) => f.forEach((k) => em[k].push(i)));
  return faces.map((f, i) => f.map((k) => {
    const s = [0, 0, 0]; for (const j of em[k]) if ((n[i][0] * n[j][0] + n[i][1] * n[j][1] + n[i][2] * n[j][2]) / m[i] / m[j] > LIMITE_DO_LISO) for (let e = 0; e < 3; e += 1) s[e] += n[j][e];
    return 0.6 + 0.44 * Math.max(0, (-0.39 * s[0] + 0.74 * s[1] + 0.54 * s[2]) / (Math.hypot(...s) || 1));
  }));
}

/* desenha as malhas em câmera ortográfica, com luz de cima e da esquerda; devolve RGB de 8 bits */
function desenhar(malhas, { giro, queda, lado }) {
  const S = 2; const L = lado * S; const [cg, sg, cq, sq] = [Math.cos(giro), Math.sin(giro), Math.cos(queda), Math.sin(queda)];
  const ver = ([x, y, z]) => { const f = x * sg + z * cg; return [x * cg - z * sg, y * cq - f * sq, f * cq + y * sq]; };
  const V = malhas.map((m) => m.vertices.map(ver)); const lim = [0, 1].map((e) => [Math.min(...V.flat().map((p) => p[e])), Math.max(...V.flat().map((p) => p[e]))]);
  const k = 0.92 * L / Math.max(...lim.map(([a, b]) => b - a)); const cor = new Float64Array(L * L * 3).fill(232); const fundo = new Float64Array(L * L).fill(-Infinity);
  const luzes = malhas.map(luzDosCantos);
  malhas.forEach((m, i) => m.faces.forEach((f, indice) => {
    const [a, b, c] = f.map((q) => { const p = V[i][q]; return [(p[0] - (lim[0][0] + lim[0][1]) / 2) * k + L / 2, L / 2 - (p[1] - (lim[1][0] + lim[1][1]) / 2) * k, p[2]]; });
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (area >= -1e-9) return;
    const [la, lb, lc] = luzes[i][indice];
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(L - 1, Math.max(a[1], b[1], c[1])); y += 1) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(L - 1, Math.max(a[0], b[0], c[0])); x += 1) {
      const s = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / area; const t = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / area; if (s < 0 || t < 0 || s + t > 1) continue;
      const d = s * a[2] + t * b[2] + (1 - s - t) * c[2]; const o = y * L + x; if (d > fundo[o]) { fundo[o] = d; const luz = s * la + t * lb + (1 - s - t) * lc; for (let e = 0; e < 3; e += 1) cor[o * 3 + e] = Math.min(255, m.cor[e] * luz); }
    }
  }));
  const saida = Buffer.alloc(lado * lado * 3);
  for (let y = 0; y < lado; y += 1) for (let x = 0; x < lado; x += 1) for (let e = 0; e < 3; e += 1) saida[(y * lado + x) * 3 + e] = Math.round((cor[(2 * y * L + 2 * x) * 3 + e] + cor[(2 * y * L + 2 * x + 1) * 3 + e] + cor[((2 * y + 1) * L + 2 * x) * 3 + e] + cor[((2 * y + 1) * L + 2 * x + 1) * 3 + e]) / 4);
  return saida;
}

/** A imagem PNG de duas vistas lado a lado: de cima, em três quartos, e quase de lado. */
export function imagemDoPano(pano, movel, lado = 640, camaras = [{ giro: -0.6, queda: 0.5 }, { giro: -1.3, queda: 0.17 }]) {
  const malhas = [{ ...movel, cor: [170, 132, 92] }, { ...pano, cor: [112, 178, 160] }];
  const vistas = camaras.map((v) => desenhar(malhas, { ...v, lado }));
  const linhas = Buffer.alloc(lado * (1 + lado * 6)); for (let y = 0; y < lado; y += 1) vistas.forEach((v, i) => v.copy(linhas, y * (1 + lado * 6) + 1 + i * lado * 3, y * lado * 3, (y + 1) * lado * 3));
  const bloco = (tipo, dados) => { const t = Buffer.concat([Buffer.from(tipo, 'latin1'), dados]); const n = Buffer.alloc(4); n.writeUInt32BE(dados.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(t)); return Buffer.concat([n, t, c]); };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(lado * 2, 0); cab.writeUInt32BE(lado, 4); cab.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(linhas)), bloco('IEND', Buffer.alloc(0))]);
}

export function principal(args, dizer = console.log) {
  const o = lerArgumentos(args); if (o.ajuda || !o.alvo) { dizer(ajuda()); return o.ajuda ? 0 : 1; }
  const pronto = join(PRONTOS, `${o.alvo}.json`); const arquivo = existsSync(pronto) ? pronto : o.alvo;
  if (!existsSync(arquivo)) { dizer(`vestir: não achei ${o.alvo}; passe um .json ou um dos prontos: ${nomesProntos().join(', ')}`); return 1; }
  if (/\.glb$/i.test(arquivo)) return dizerPousados(arquivo, o.pousado, dizer);
  const pedido = JSON.parse(readFileSync(arquivo, 'utf8')); if (o.nivel) { pedido.nivel = o.nivel; delete pedido.triangulos; } if (o.triangulos !== undefined) pedido.triangulos = o.triangulos;
  let r; try { r = vestir(pedido); } catch (erro) { if (!(erro instanceof ErroDaQueda)) throw erro; dizer(`RECUSADO: ${erro.message}`); return 1; }
  const m = r.medidas; const saida = resolve(o.saida ?? join('tmp', 'vestir', `${arquivo.split(/[\\/]/).pop().replace(/\.json$/, '')}-${pedido.nivel ?? 'medio'}.png`));
  mkdirSync(dirname(saida), { recursive: true }); writeFileSync(saida, imagemDoPano(r, malhaDoMovel(pedido.movel)));
  if (o.json) writeFileSync(saida.replace(/(\.png)?$/, '.json'), JSON.stringify({ vertices: r.vertices, faces: r.faces }));
  dizer(`${m.triangulos} triângulos, ${r.vertices.length} vértices; esticou ${(100 * m.esticamento).toFixed(1)}%, entra ${m.dentroMm.toFixed(1)} mm no móvel, ${m.atravessadas} cruzamentos, parado a ${m.repousoMmPorS.toFixed(1)} mm/s`);
  for (const a of r.ajustes) dizer(`ajuste: ${a}`);
  dizer(`imagem: ${saida}`); return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = principal(process.argv.slice(2)); } catch (erro) { console.error(erro.message); process.exitCode = 1; }
}
