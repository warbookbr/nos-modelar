// Prancha e cena das peças do jogo na câmera do jogo (alta, 45° de elevação e 45° de azimute), com contorno de casca invertida.
// Uso: node rascunho-jogo/prancha.mjs <config.json> --saida=<png>
// config: { largura, altura, modo: "prancha" | "cena", colunas, titulo, contorno (m, padrão 0.02), fundo,
//           itens: [{ rotulo, glbs: [caminho...], pos: [x, y, z], rotY (graus) }] }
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
for (const it of cfg.itens) it.glbs = it.glbs.map((g) => '/arq' + resolve(baseCfg, g));

const nm = resolve(raiz, 'node_modules/three');
const tipos = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.html': 'text/html' };
const pagina = `<!doctype html><html><head><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>
<style>body{margin:0;font-family:DejaVu Sans,sans-serif;background:${cfg.fundo || '#EFE6D2'}}#r{position:absolute;inset:0;pointer-events:none}
.rot{position:absolute;font-size:15px;color:#2F2A2B;text-align:center;font-weight:bold}.sub{font-weight:normal;font-size:12px;color:#5a5150}
#t{position:absolute;left:16px;top:10px;font-size:20px;font-weight:bold;color:#2F2A2B}</style></head><body><canvas id="c"></canvas><div id="r"></div>
<script type="module">
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const cfg = ${JSON.stringify(cfg)};
const W = cfg.largura, H = cfg.altura;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.setClearColor(cfg.fundo || '#EFE6D2'); renderer.autoClear = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const loader = new GLTFLoader();
const esp = cfg.contorno ?? 0.02;
const dir = new THREE.Vector3(Math.cos(Math.PI/4)*Math.sin(Math.PI/4), Math.sin(Math.PI/4), Math.cos(Math.PI/4)*Math.cos(Math.PI/4)).normalize();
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
  obj.traverse((m) => { if (m.isMesh && !m.material.isMeshBasicMaterial) m.material = new THREE.MeshLambertMaterial({ color: m.material.color, flatShading: true, side: THREE.DoubleSide }); });
}
function luzes(cena) {
  cena.add(new THREE.HemisphereLight('#ffffff', '#b9a98a', 1.6));
  const d = new THREE.DirectionalLight('#fff4e0', 1.5); d.position.set(-3, 8, 5); cena.add(d);
}
async function carregar(it) {
  const g = new THREE.Group();
  for (const u of it.glbs) { const r = await loader.loadAsync(u); g.add(r.scene); }
  g.updateMatrixWorld(true); materiais(g); if (esp > 0) contorno(g);
  if (it.pos) g.position.fromArray(it.pos); if (it.rotY) g.rotation.y = it.rotY * Math.PI / 180;
  return g;
}
const rot = document.getElementById('r');
if (cfg.titulo) rot.insertAdjacentHTML('beforeend', '<div id="t">' + cfg.titulo + '</div>');
if (cfg.modo === 'cena') {
  const cena = new THREE.Scene(); luzes(cena);
  for (const it of cfg.itens) cena.add(await carregar(it));
  const alvo = new THREE.Vector3().fromArray(cfg.alvo || [0, 0, 0]);
  const cam = new THREE.PerspectiveCamera(cfg.fov || 30, W / H, 0.5, 500);
  cam.position.copy(alvo).addScaledVector(dir, cfg.distancia || 40); cam.lookAt(alvo);
  renderer.clear(); renderer.render(cena, cam);
} else {
  const n = cfg.itens.length, cols = cfg.colunas || Math.ceil(Math.sqrt(n)), linhas = Math.ceil(n / cols);
  const topo = cfg.titulo ? 40 : 0, cw = W / cols, ch = (H - topo) / linhas;
  const grupos = []; let maior = 0;
  for (const it of cfg.itens) {
    const g = await carregar(it); const cena = new THREE.Scene(); luzes(cena); cena.add(g);
    const box = new THREE.Box3().setFromObject(g); const esf = box.getBoundingSphere(new THREE.Sphere());
    maior = Math.max(maior, esf.radius); grupos.push({ it, cena, esf, box });
  }
  renderer.clear();
  grupos.forEach(({ it, cena, esf, box }, i) => {
    const cx = (i % cols) * cw, cy = topo + Math.floor(i / cols) * ch;
    const r = (cfg.escalaComum ? maior : esf.radius) * 1.15, asp = cw / (ch - 34);
    const cam = new THREE.OrthographicCamera(-r * Math.max(asp, 1), r * Math.max(asp, 1), r / Math.min(asp, 1), -r / Math.min(asp, 1), 0.01, 1000);
    cam.position.copy(esf.center).addScaledVector(dir, 100); cam.lookAt(esf.center);
    renderer.setViewport(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissor(cx, H - cy - ch + 34, cw, ch - 34); renderer.setScissorTest(true);
    renderer.render(cena, cam);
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
