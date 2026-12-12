// Prancha e cena das peças do jogo na câmera do jogo (alta, 45° de elevação e 45° de azimute), com sombreamento suave como no jogo
// (normais recalculadas na carga, MeshStandardMaterial com a aspereza do GLB, ambiente de estúdio e sombra macia); contorno opcional.
// Uso: node rascunho-jogo/prancha.mjs <config.json> --saida=<png>
// config: { largura, altura, modo: "prancha" | "cena", colunas, titulo, contorno (m, padrão 0), fundo,
//           itens: [{ rotulo, sub?, vista?: "lateral" | "frontal" | "topo", glbs: [caminho | { arq, pos, rotY }...], pos: [x, y, z], rotY (graus) }] }
// vista "topo": câmera ortográfica de cima, com -z para o alto da imagem; com escalaComum o enquadramento é o mesmo para todos os itens (cabe a maior pegada).
// Na prancha cada item ocupa uma célula com enquadramento próprio e escala comum (a da maior peça) quando "escalaComum" é true.
import http from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const cfgPath = args.find((a) => !a.startsWith('--'));
const saida = (args.find((a) => a.startsWith('--saida=')) || '').slice(8);
if (!cfgPath || !saida) { console.error('uso: node rascunho-jogo/prancha.mjs <config.json> --saida=<png>'); process.exit(2); }
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const baseCfg = dirname(resolve(cfgPath));
for (const it of cfg.itens) it.glbs = it.glbs.map((g) => (typeof g === 'string' ? { arq: '/arq' + resolve(baseCfg, g) } : { ...g, arq: '/arq' + resolve(baseCfg, g.arq) }));

const nm = resolve(raiz, 'node_modules/three');
const tipos = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.html': 'text/html' };
const pagina = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<style>body{margin:0;font-family:DejaVu Sans,sans-serif;background:${cfg.fundo || '#F1ECE2'}}#r{position:absolute;inset:0;pointer-events:none}
.rot{position:absolute;font-size:15px;color:#2F2A2B;text-align:center;font-weight:bold}.sub{font-weight:normal;font-size:12px;color:#5a5150}
#t{position:absolute;left:16px;top:10px;font-size:20px;font-weight:bold;color:#2F2A2B}</style></head><body><canvas id="c"></canvas><div id="r"></div>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const cfg = ${JSON.stringify(cfg)};
const W = cfg.largura, H = cfg.altura;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.setClearColor(cfg.fundo || '#F1ECE2'); renderer.autoClear = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const loader = new GLTFLoader();
const esp = cfg.contorno ?? 0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const pmrem = new THREE.PMREMGenerator(renderer); const amb = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const az = (cfg.azimute ?? 45) * Math.PI / 180; /* 45 é a câmera do jogo; outro valor só para olhar por trás */
const dir = new THREE.Vector3(Math.cos(Math.PI/4)*Math.sin(az), Math.sin(Math.PI/4), Math.cos(Math.PI/4)*Math.cos(az)).normalize();
function contorno(obj) {
  const cascas = [];
  obj.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
    g = mergeVertices(g, 1e-4); g.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ color: '#2F2A2B', side: THREE.BackSide });
    mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * ' + esp.toFixed(4) + ';'); };
    const c = new THREE.Mesh(g, mat); c.matrixAutoUpdate = false; c.matrix.copy(m.matrix); cascas.push([m.parent, c]);
  });
  for (const [p, c] of cascas) p.add(c);
}
function materiais(obj) {
  obj.traverse((m) => {
    if (!m.isMesh || m.material.isMeshBasicMaterial) return;
    if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
    const o = m.material;
    const alfa = o.transparent && o.opacity < 1; /* respeita o alphaMode BLEND do GLB: opacidade do baseColorFactor, sem escrever profundidade e sem sombra */
    m.material = new THREE.MeshStandardMaterial({ color: o.color, roughness: o.roughness ?? 0.55, metalness: o.metalness ?? 0, side: THREE.DoubleSide, transparent: !!alfa, opacity: alfa ? o.opacity : 1, depthWrite: !alfa });
    if (alfa) m.renderOrder = 10;
    m.castShadow = !alfa; m.receiveShadow = true;
  });
}
function luzes(cena, raio = 5, centro = new THREE.Vector3()) {
  cena.environment = amb; cena.environmentIntensity = 0.6;
  cena.add(new THREE.HemisphereLight('#ffffff', '#cfc6b4', 0.5));
  const d = new THREE.DirectionalLight('#fff6ea', 2.2);
  d.position.copy(centro).add(new THREE.Vector3(-0.8, 2.0, 0.6).multiplyScalar(raio * 2)); d.target.position.copy(centro); cena.add(d.target);
  d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 6; d.shadow.bias = -0.0005; d.shadow.normalBias = 0.02;
  const c = d.shadow.camera; c.left = c.bottom = -raio * 3; c.right = c.top = raio * 3; c.near = 0.1; c.far = raio * 10; cena.add(d);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(raio * 6, raio * 6), new THREE.ShadowMaterial({ opacity: 0.22 }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(centro.x, 0.001, centro.z); chao.receiveShadow = true; cena.add(chao);
}
async function carregar(it) {
  const g = new THREE.Group();
  for (const u of it.glbs) { const r = await loader.loadAsync(u.arq); if (u.pos) r.scene.position.fromArray(u.pos); if (u.rotY) r.scene.rotation.y = u.rotY * Math.PI / 180; g.add(r.scene); }
  g.updateMatrixWorld(true); materiais(g); if (esp > 0) contorno(g);
  if (it.pos) g.position.fromArray(it.pos); if (it.rotY) g.rotation.y = it.rotY * Math.PI / 180;
  return g;
}
const rot = document.getElementById('r');
if (cfg.titulo) rot.insertAdjacentHTML('beforeend', '<div id="t">' + cfg.titulo + '</div>');
if (cfg.modo === 'cena') {
  const cena = new THREE.Scene();
  for (const it of cfg.itens) cena.add(await carregar(it));
  const bc = new THREE.Box3().setFromObject(cena), sc = bc.getBoundingSphere(new THREE.Sphere()); luzes(cena, sc.radius, sc.center);
  const alvo = new THREE.Vector3().fromArray(cfg.alvo || [0, 0, 0]);
  const cam = new THREE.PerspectiveCamera(cfg.fov || 30, W / H, 0.5, 500);
  cam.position.copy(alvo).addScaledVector(dir, cfg.distancia || 40); cam.lookAt(alvo);
  renderer.clear(); renderer.render(cena, cam);
} else {
  const n = cfg.itens.length, cols = cfg.colunas || Math.ceil(Math.sqrt(n)), linhas = Math.ceil(n / cols);
  const topo = cfg.titulo ? 40 : 0, cw = W / cols, ch = (H - topo) / linhas;
  const grupos = []; let maior = 0, maiorX = 0, maiorZ = 0;
  for (const it of cfg.itens) {
    const g = await carregar(it); const cena = new THREE.Scene(); cena.add(g);
    const box = new THREE.Box3().setFromObject(g); const esf = box.getBoundingSphere(new THREE.Sphere()); luzes(cena, esf.radius, esf.center);
    maior = Math.max(maior, esf.radius); grupos.push({ it, cena, esf, box });
    maiorX = Math.max(maiorX, (box.max.x - box.min.x) / 2); maiorZ = Math.max(maiorZ, (box.max.z - box.min.z) / 2);
  }
  renderer.clear();
  grupos.forEach(({ it, cena, esf, box }, i) => {
    const cx = (i % cols) * cw, cy = topo + Math.floor(i / cols) * ch;
    const r = (cfg.escalaComum ? maior : esf.radius) * 1.15, asp = cw / (ch - 34);
    let cam = new THREE.OrthographicCamera(-r * Math.max(asp, 1), r * Math.max(asp, 1), r / Math.min(asp, 1), -r / Math.min(asp, 1), 0.01, 1000);
    if (it.vista === 'topo') { /* meia largura que cabe a maior pegada (de todos os itens, com escalaComum) nos dois sentidos da célula */
      const ex = cfg.escalaComum ? maiorX : (box.max.x - box.min.x) / 2, ez = cfg.escalaComum ? maiorZ : (box.max.z - box.min.z) / 2;
      const hw = Math.max(ex * 1.1, ez * 1.1 * asp);
      cam = new THREE.OrthographicCamera(-hw, hw, hw / asp, -hw / asp, 0.01, 1000); cam.up.set(0, 0, -1);
    }
    const dv = it.vista === 'topo' ? new THREE.Vector3(0, 1, 0) : it.vista === 'lateral' ? new THREE.Vector3(-1, 0, 0) : it.vista === 'frontal' ? new THREE.Vector3(0, 0, 1) : dir;
    cam.position.copy(esf.center).addScaledVector(dv, 100); cam.lookAt(esf.center); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    renderer.setViewport(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissor(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissorTest(true);
    renderer.render(cena, cam);
    if (it.linhas) {
      const vh = ch - 34, vx = cx, vy = cy;
      let svg = '<svg style="position:absolute;left:0;top:0" width="' + W + '" height="' + H + '">';
      for (const l of it.linhas) {
        const pts = l.pts.map(([a, b]) => { const v = (it.vista === 'frontal' ? new THREE.Vector3(a / 1000, b / 1000, 0) : new THREE.Vector3(0, b / 1000, a / 1000)).project(cam); return [vx + (v.x + 1) / 2 * cw, vy + (1 - v.y) / 2 * vh].map((n) => n.toFixed(1)).join(','); });
        svg += '<polyline fill="none" stroke="' + (l.cor || '#d02020') + '" stroke-width="1.5" points="' + pts.join(' ') + '"/>';
      }
      rot.insertAdjacentHTML('beforeend', svg + '</svg>');
    }
    const s = box.getSize(new THREE.Vector3());
    rot.insertAdjacentHTML('beforeend', '<div class="rot" style="left:' + cx + 'px;top:' + (cy + ch - 34) + 'px;width:' + cw + 'px">' + it.rotulo +
      '<div class="sub">' + (it.sub || (s.x.toFixed(2) + ' × ' + s.z.toFixed(2) + ' × ' + s.y.toFixed(2) + ' m')) + '</div></div>');
  });
}
window.pronto = true;
</script></body></html>`;

const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  let f = null;
  if (u === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(pagina); }
  if (u.startsWith('/three/')) f = resolve(nm, u.slice(7));
  else if (u.startsWith('/arq/')) f = u.slice(4);
  try { const b = readFileSync(f); res.writeHead(200, { 'content-type': tipos[extname(f)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((ok) => srv.listen(0, ok));
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await nav.newPage({ viewport: { width: cfg.largura, height: cfg.altura } });
pg.on('pageerror', (e) => console.error('erro na página:', e.message));
pg.on('console', (m) => { if (m.type() === 'error') console.error(m.text()); });
await pg.goto(`http://localhost:${srv.address().port}/`);
await pg.waitForFunction('window.pronto === true', null, { timeout: 120000 });
writeFileSync(saida, await pg.screenshot());
await nav.close(); srv.close();
console.log('gravado', saida);
