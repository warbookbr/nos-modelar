#!/usr/bin/env node
/* prancha-de-revisao.mjs — a prancha de revisão de peças exportadas em GLB, com câmera e escala declaradas e a configuração gravada ao lado da imagem.
 *
 * POR QUE ELA EXISTE. A pessoa aprova a forma olhando uma prancha, e o comando que a gerou se perdia: o ângulo, o campo de visão e a
 * escala ficavam só no título ou em nenhum lugar, e refazer a mesma imagem custava tentativas. Aqui a câmera é campo obrigatório da
 * configuração, a prancha recusa a configuração que não a declara (dizendo o campo), e ao lado de cada PNG sai `<saida>.prancha.json`,
 * a configuração resolvida com os padrões preenchidos, que basta para refazer a mesma imagem.
 *
 * O QUE ELA LÊ. O GLB exportado, que é o que o destino vê, e não a receita. Cada item é uma célula com um ou mais GLBs (caminhos
 * relativos ao arquivo de configuração), desenhada numa câmera ortográfica com a direção da elevação e do azimute declarados, ou de
 * uma vista fixa (`topo`, `lateral`, `frontal`). Com `escala: "comum"` toda célula usa o raio da maior peça, de modo que o tamanho
 * relativo entre as peças se lê na imagem; com `"propria"`, cada peça enche a sua célula.
 *
 * A LUZ E O MATERIAL. Ambiente de estúdio, luz hemisférica, uma direcional com sombra macia sobre um chão que só recebe sombra, e
 * MeshStandardMaterial com a cor, a aspereza e o metal do GLB. A transparência segue a regra do plano do material com transparência:
 * o material com `alphaMode` BLEND e opacidade abaixo de 1 mantém a opacidade, não escreve profundidade e não projeta sombra.
 *
 * O MODO CENA fica fora: as vistas de montagem de `capturar-montagem.mjs` já desenham peças posicionadas (plano das vistas de revisão,
 * fatia 1).
 *
 * A COMPARAÇÃO. `--comparar=<png>` mede, contra outra imagem do mesmo tamanho, a fração de pixels cuja maior diferença de canal fica
 * dentro de `--tolerancia` níveis (padrão 2), e a maior diferença.
 *
 * Uso: npm run prancha:revisao -- <config.json> --saida=<png> [--comparar=<png>] [--tolerancia=2]
 * Sem npm: node tools/modelar/prancha-de-revisao.mjs <mesmos argumentos>. */
import http from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { lancarChromium } from './navegador.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const CAMPOS_DA_CAMERA = Object.freeze(['elevacao', 'azimute', 'campoDeVisao', 'distancia']);
export const ESCALAS = Object.freeze(['comum', 'propria']);
export const VISTAS_FIXAS = Object.freeze(['topo', 'lateral', 'frontal']);
export const PADROES = Object.freeze({ largura: 1200, altura: 600, fundo: '#F1ECE2', titulo: '' });
export const TOLERANCIA_PADRAO = 2;
const AJUDA = 'Uso: npm run prancha:revisao -- <config.json> --saida=<png> [--comparar=<png>] [--tolerancia=2]\n'
  + '  config: { largura, altura, fundo, titulo, colunas, escala: "comum"|"propria",\n'
  + '            camera: { elevacao, azimute, campoDeVisao, distancia } (graus, graus, graus, m),\n'
  + '            itens: [{ rotulo, sub?, vista?: "topo"|"lateral"|"frontal", glbs: [caminho relativo ao config] }] }\n'
  + '  Ao lado da imagem sai <saida>.prancha.json, a configuração resolvida que refaz a mesma imagem.\n';

export class ErroDaPrancha extends Error {
  constructor(mensagem) { super(mensagem); this.name = 'ErroDaPrancha'; }
}

const conserto = 'Conserte o arquivo de configuração e rode de novo: npm run prancha:revisao -- <config.json> --saida=<png>';

/** Confere a configuração e devolve a resolvida, com os padrões preenchidos; recusa dizendo o campo, o recebido e o esperado. */
export function resolverConfiguracao(cfg) {
  if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) throw new ErroDaPrancha(`a configuração precisa ser um objeto JSON; recebido ${JSON.stringify(cfg)}. ${conserto}`);
  if (!cfg.camera || typeof cfg.camera !== 'object') {
    throw new ErroDaPrancha(`falta o campo "camera"; esperado { ${CAMPOS_DA_CAMERA.join(', ')} }, em números. ${conserto}`);
  }
  for (const campo of CAMPOS_DA_CAMERA) {
    if (!Number.isFinite(cfg.camera[campo])) throw new ErroDaPrancha(`falta o campo "camera.${campo}" ou não é número; recebido ${JSON.stringify(cfg.camera[campo])}. ${conserto}`);
  }
  if (!(cfg.camera.distancia > 0)) throw new ErroDaPrancha(`"camera.distancia" precisa ser positiva; recebido ${cfg.camera.distancia}. ${conserto}`);
  if (!(cfg.camera.campoDeVisao > 0 && cfg.camera.campoDeVisao < 180)) throw new ErroDaPrancha(`"camera.campoDeVisao" precisa ficar entre 0 e 180 graus; recebido ${cfg.camera.campoDeVisao}. ${conserto}`);
  if (!ESCALAS.includes(cfg.escala)) throw new ErroDaPrancha(`falta o campo "escala" ou é inválido; recebido ${JSON.stringify(cfg.escala)}, esperado ${ESCALAS.join(' ou ')}. ${conserto}`);
  if (!Array.isArray(cfg.itens) || cfg.itens.length === 0) throw new ErroDaPrancha(`falta o campo "itens", com ao menos um item; recebido ${JSON.stringify(cfg.itens)}. ${conserto}`);
  const itens = cfg.itens.map((it, i) => {
    if (!Array.isArray(it?.glbs) || it.glbs.length === 0 || it.glbs.some((g) => typeof g !== 'string' || !g)) throw new ErroDaPrancha(`"itens[${i}].glbs" precisa ser uma lista de caminhos; recebido ${JSON.stringify(it?.glbs)}. ${conserto}`);
    if (it.vista !== undefined && !VISTAS_FIXAS.includes(it.vista)) throw new ErroDaPrancha(`"itens[${i}].vista" é ${JSON.stringify(it.vista)}; esperado ${VISTAS_FIXAS.join(', ')} ou nada. ${conserto}`);
    return { rotulo: String(it.rotulo ?? ''), ...(it.sub !== undefined ? { sub: String(it.sub) } : {}), ...(it.vista ? { vista: it.vista } : {}), glbs: [...it.glbs] };
  });
  const largura = cfg.largura ?? PADROES.largura; const altura = cfg.altura ?? PADROES.altura;
  for (const [nome, v] of [['largura', largura], ['altura', altura]]) if (!Number.isInteger(v) || v < 16 || v > 8192) throw new ErroDaPrancha(`"${nome}" precisa ser inteiro entre 16 e 8192; recebido ${v}. ${conserto}`);
  return {
    largura, altura, fundo: cfg.fundo ?? PADROES.fundo, titulo: cfg.titulo ?? PADROES.titulo,
    colunas: cfg.colunas ?? Math.ceil(Math.sqrt(itens.length)), escala: cfg.escala,
    camera: Object.fromEntries(CAMPOS_DA_CAMERA.map((c) => [c, cfg.camera[c]])), itens,
  };
}

/** A direção do alvo para a câmera, pela elevação e pelo azimute em graus (azimute 0 olha de +z, 90 de +x). */
export function direcaoDaCamera({ elevacao, azimute }) {
  const el = (elevacao * Math.PI) / 180; const az = (azimute * Math.PI) / 180;
  return [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
}

/** Compara dois PNG do mesmo tamanho: a fração de pixels com a maior diferença de canal (RGB) até `tolerancia`, e a maior diferença. */
export function compararImagens(a, b, tolerancia = TOLERANCIA_PADRAO) {
  const ia = PNG.sync.read(Buffer.from(a)); const ib = PNG.sync.read(Buffer.from(b));
  if (ia.width !== ib.width || ia.height !== ib.height) throw new ErroDaPrancha(`as imagens têm tamanhos diferentes: ${ia.width}x${ia.height} e ${ib.width}x${ib.height}.`);
  let dentro = 0; let maior = 0; const n = ia.width * ia.height;
  for (let p = 0; p < n * 4; p += 4) {
    const d = Math.max(Math.abs(ia.data[p] - ib.data[p]), Math.abs(ia.data[p + 1] - ib.data[p + 1]), Math.abs(ia.data[p + 2] - ib.data[p + 2]));
    if (d <= tolerancia) dentro += 1; if (d > maior) maior = d;
  }
  return { pixels: n, fracaoDentro: dentro / n, maiorDiferenca: maior, tolerancia };
}

/* A página: o mesmo desenho para toda configuração; a configuração entra como dado. */
function pagina(cfg, urls) {
  return `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<style>body{margin:0;font-family:DejaVu Sans,sans-serif;background:${cfg.fundo}}#r{position:absolute;inset:0;pointer-events:none}
.rot{position:absolute;font-size:15px;color:#2F2A2B;text-align:center;font-weight:bold}.sub{font-weight:normal;font-size:12px;color:#5a5150}
#t{position:absolute;left:16px;top:10px;font-size:20px;font-weight:bold;color:#2F2A2B}</style></head><body><canvas id="c"></canvas><div id="r"></div>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const cfg = ${JSON.stringify(cfg)}; const urls = ${JSON.stringify(urls)};
const W = cfg.largura, H = cfg.altura;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.setClearColor(cfg.fundo); renderer.autoClear = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const pmrem = new THREE.PMREMGenerator(renderer); const amb = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const loader = new GLTFLoader();
const el = cfg.camera.elevacao * Math.PI / 180, az = cfg.camera.azimute * Math.PI / 180;
const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
function materiais(obj) {
  obj.traverse((m) => {
    if (!m.isMesh) return;
    if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
    const o = m.material;
    const alfa = o.transparent && o.opacity < 1; /* a regra do material com transparência: opacidade mantida, sem profundidade, sem sombra */
    m.material = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.roughness ?? 0.55, metalness: o.metalness ?? 0, side: THREE.DoubleSide, transparent: !!alfa, opacity: alfa ? o.opacity : 1, depthWrite: !alfa });
    if (alfa) m.renderOrder = 10;
    m.castShadow = !alfa; m.receiveShadow = true;
  });
}
function luzes(cena, raio, centro) {
  cena.environment = amb; cena.environmentIntensity = 0.6;
  cena.add(new THREE.HemisphereLight('#ffffff', '#cfc6b4', 0.5));
  const d = new THREE.DirectionalLight('#fff6ea', 2.2);
  d.position.copy(centro).add(new THREE.Vector3(-0.8, 2.0, 0.6).multiplyScalar(raio * 2)); d.target.position.copy(centro); cena.add(d.target);
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 6; d.shadow.bias = -0.0005; d.shadow.normalBias = 0.02;
  const c = d.shadow.camera; c.left = c.bottom = -raio * 3; c.right = c.top = raio * 3; c.near = 0.1; c.far = raio * 10; cena.add(d);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(raio * 6, raio * 6), new THREE.ShadowMaterial({ opacity: 0.22 }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(centro.x, 0.001, centro.z); chao.receiveShadow = true; cena.add(chao);
}
const rot = document.getElementById('r');
if (cfg.titulo) { const t = document.createElement('div'); t.id = 't'; t.textContent = cfg.titulo; rot.appendChild(t); }
const n = cfg.itens.length, cols = cfg.colunas, linhas = Math.ceil(n / cols);
const topo = cfg.titulo ? 40 : 0, cw = W / cols, ch = (H - topo) / linhas;
const grupos = []; let maior = 0, maiorX = 0, maiorZ = 0;
for (let i = 0; i < n; i++) {
  const g = new THREE.Group();
  for (const u of urls[i]) g.add((await loader.loadAsync(u)).scene);
  g.updateMatrixWorld(true); materiais(g);
  const cena = new THREE.Scene(); cena.add(g);
  const box = new THREE.Box3().setFromObject(g); const esf = box.getBoundingSphere(new THREE.Sphere()); luzes(cena, esf.radius, esf.center);
  maior = Math.max(maior, esf.radius); grupos.push({ it: cfg.itens[i], cena, esf, box });
  maiorX = Math.max(maiorX, (box.max.x - box.min.x) / 2); maiorZ = Math.max(maiorZ, (box.max.z - box.min.z) / 2);
}
const comum = cfg.escala === 'comum';
renderer.clear();
grupos.forEach(({ it, cena, esf, box }, i) => {
  const cx = (i % cols) * cw, cy = topo + Math.floor(i / cols) * ch;
  const r = (comum ? maior : esf.radius) * 1.15, asp = cw / (ch - 34);
  let cam = new THREE.OrthographicCamera(-r * Math.max(asp, 1), r * Math.max(asp, 1), r / Math.min(asp, 1), -r / Math.min(asp, 1), 0.01, cfg.camera.distancia * 10);
  if (it.vista === 'topo') {
    const ex = comum ? maiorX : (box.max.x - box.min.x) / 2, ez = comum ? maiorZ : (box.max.z - box.min.z) / 2;
    const hw = Math.max(ex * 1.1, ez * 1.1 * asp);
    cam = new THREE.OrthographicCamera(-hw, hw, hw / asp, -hw / asp, 0.01, cfg.camera.distancia * 10); cam.up.set(0, 0, -1);
  }
  const dv = it.vista === 'topo' ? new THREE.Vector3(0, 1, 0) : it.vista === 'lateral' ? new THREE.Vector3(-1, 0, 0) : it.vista === 'frontal' ? new THREE.Vector3(0, 0, 1) : dir;
  cam.position.copy(esf.center).addScaledVector(dv, cfg.camera.distancia); cam.lookAt(esf.center); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  renderer.setViewport(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissor(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissorTest(true);
  renderer.render(cena, cam);
  const s = box.getSize(new THREE.Vector3());
  const d = document.createElement('div'); d.className = 'rot'; d.style.cssText = 'left:' + cx + 'px;top:' + (cy + ch - 34) + 'px;width:' + cw + 'px';
  d.textContent = it.rotulo; const sb = document.createElement('div'); sb.className = 'sub';
  sb.textContent = it.sub ?? (s.x.toFixed(2) + ' × ' + s.z.toFixed(2) + ' × ' + s.y.toFixed(2) + ' m'); d.appendChild(sb); rot.appendChild(d);
});
window.pronto = true;
</script></body></html>`;
}

const TIPOS = { '.js': 'text/javascript', '.glb': 'model/gltf-binary' };

/** Desenha a prancha da configuração (objeto cru ou resolvido) e devolve `{ png, configuracao }`; `base` é a pasta dos caminhos dos GLBs. */
export async function desenharPrancha(cfgCru, { base }) {
  const cfg = resolverConfiguracao(cfgCru);
  const arquivos = []; const urls = cfg.itens.map((it) => it.glbs.map((g) => { arquivos.push(resolve(base, g)); return `/arq/${arquivos.length - 1}.glb`; }));
  for (const a of arquivos) { try { readFileSync(a, { flag: 'r' }); } catch { throw new ErroDaPrancha(`o GLB ${a} não existe; os caminhos de "glbs" são relativos ao arquivo de configuração. ${conserto}`); } }
  const html = pagina(cfg, urls); const three = resolve(REPO, 'node_modules/three');
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(html); }
    let f = null;
    if (u.startsWith('/three/')) f = resolve(three, u.slice(7));
    else { const m = /^\/arq\/(\d+)\.glb$/.exec(u); if (m) f = arquivos[Number(m[1])]; }
    if (!f || (u.startsWith('/three/') && relative(three, f).startsWith('..'))) { res.writeHead(404); return res.end(); }
    try { const b = readFileSync(f); res.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream' }); res.end(b); } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const { chromium } = await import('playwright');
  const nav = await lancarChromium(chromium);
  const erros = [];
  try {
    const pg = await nav.newPage({ viewport: { width: cfg.largura, height: cfg.altura } });
    pg.on('pageerror', (e) => erros.push(e.message));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForFunction('window.pronto === true', null, { timeout: 120000 }).catch((e) => { throw new ErroDaPrancha(`a página não terminou: ${erros.join('; ') || e.message}`); });
    return { png: await pg.screenshot(), configuracao: cfg };
  } finally { await nav.close(); srv.close(); }
}

/** A configuração gravada ao lado da imagem: a resolvida, com os caminhos dos GLBs relativos à pasta da imagem. */
export function configuracaoGravada(cfg, base, pastaDaSaida) {
  return { ...cfg, itens: cfg.itens.map((it) => ({ ...it, glbs: it.glbs.map((g) => relative(pastaDaSaida, resolve(base, g)).split('\\').join('/')) })) };
}

function opcoes(argv) {
  const o = { posicionais: [] };
  for (const a of argv) {
    if (a === '--ajuda' || a === '-h' || a === '--help') o.ajuda = true;
    else if (a.startsWith('--')) { const i = a.indexOf('='); if (i < 0) throw new ErroDaPrancha(`opção ${a} sem valor; use --nome=valor.\n${AJUDA}`); o[a.slice(2, i)] = a.slice(i + 1); }
    else o.posicionais.push(a);
  }
  return o;
}

export async function principal(argv = process.argv.slice(2)) {
  const o = opcoes(argv);
  if (o.ajuda) { process.stdout.write(AJUDA); return 0; }
  const [arquivo] = o.posicionais;
  if (!arquivo || !o.saida) throw new ErroDaPrancha(`faltam o arquivo de configuração e --saida=<png>; recebido ${JSON.stringify(argv)}.\n${AJUDA}`);
  const base = dirname(resolve(arquivo));
  let cru; try { cru = JSON.parse(readFileSync(arquivo, 'utf8')); } catch (e) { throw new ErroDaPrancha(`não li ${arquivo} como JSON: ${e.message}`); }
  const saida = resolve(o.saida);
  const { png, configuracao } = await desenharPrancha(cru, { base });
  writeFileSync(saida, png);
  const gravada = configuracaoGravada(configuracao, base, dirname(saida));
  writeFileSync(`${saida.replace(/\.png$/i, '')}.prancha.json`, `${JSON.stringify(gravada, null, 1)}\n`);
  process.stdout.write(`gravado ${saida} e ${saida.replace(/\.png$/i, '')}.prancha.json\n`);
  if (o.comparar) {
    const tol = o.tolerancia === undefined ? TOLERANCIA_PADRAO : Number(o.tolerancia);
    const r = compararImagens(png, readFileSync(o.comparar), tol);
    process.stdout.write(`${JSON.stringify(r)}\n`);
  }
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  principal().then((c) => process.exit(c), (e) => { process.stderr.write(`${e instanceof ErroDaPrancha ? '' : (e.stack ?? '')}${e.message}\n`); process.exit(e instanceof ErroDaPrancha ? 2 : 1); });
}
