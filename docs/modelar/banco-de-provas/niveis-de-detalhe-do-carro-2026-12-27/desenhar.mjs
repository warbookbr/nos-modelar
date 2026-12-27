/* desenhar.mjs — as duas imagens dos três níveis: a mesma câmera, a mesma luz e as mesmas cores em cada linha.
   `node desenhar.mjs` grava as duas; `node desenhar.mjs <pasta> <vista> <nível>` grava uma vista ampliada, para conferência. */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { lancarChromium } from '../../../../tools/modelar/navegador.mjs';
import { MATERIAIS } from '../../../../procedural/pecas/carro-lowpoly-base/receita.js';
import { carroNoNivel } from './carro.mjs';
import { malha } from './solidos.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(AQUI, '..', '..', '..', '..');
/* as cores da receita, e as poucas que as peças novas pedem */
const CORES = { ...Object.fromEntries(Object.entries(MATERIAIS).map(([k, v]) => [k, v.cor])), placa: '#c9c8c0', espelho: '#a9b6bd', seta: '#c07a2c', vidroTransparente: '#7d929b', tampaDaLuz: '#dfe6e8' };
const OPACO = { vidroTransparente: 0.3, tampaDaLuz: 0.12 };
export const NIVEIS = [1, 2, 3];
const TITULOS = { 1: 'Nível 1: o de hoje', 2: 'Nível 2: detalhado', 3: 'Nível 3: muito detalhado' };

/* olho e alvo em mm; `meia` é a meia altura do quadro na câmera sem perspectiva */
const VISTAS = {
  'De frente': { olho: [4300, 2300, 6200], alvo: [0, 600, 60], campo: 21, l: 760, a: 440 },
  'De trás': { olho: [4300, 2300, -6200], alvo: [0, 600, -100], campo: 21, l: 760, a: 440 },
  'De lado': { olho: [9000, 700, 0], alvo: [0, 700, -60], meia: 560, sem: true, l: 760, a: 320 },
  Frente: { olho: [1500, 1150, 4600], alvo: [140, 700, 1700], campo: 26, l: 760, a: 480 },
  Traseira: { olho: [1500, 1300, -4800], alvo: [140, 700, -1800], campo: 26, l: 760, a: 480 },
  Roda: { olho: [2600, 560, 2100], alvo: [760, 370, 1271], campo: 26, l: 760, a: 480 },
  'Retrovisor e maçaneta': { olho: [3000, 1500, -900], alvo: [760, 850, 230], campo: 32, l: 760, a: 480 },
  'Por dentro, pela janela': { olho: [2300, 1750, -500], alvo: [100, 850, 100], campo: 32, l: 760, a: 480 },
  'Por dentro, sem o teto': { olho: [1500, 2900, -1500], alvo: [0, 620, 0], campo: 32, l: 760, a: 480, corte: 1200, soNo: 3 },
};

const carros = Object.fromEntries(NIVEIS.map((n) => {
  const pecas = carroNoNivel(n).corpos.map(({ nome, grupo, m }) => ({ nome, grupo, ...malha(m, grupo === 'lataria' ? 0.6 : 0) }));
  return [n, { pecas, triangulos: pecas.reduce((t, p) => t + p.triangulos.length, 0) }];
}));
const milhar = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

const pagina = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#fff;font:16px sans-serif;color:#222;width:max-content}
#q{display:grid;grid-template-columns:repeat(var(--c),auto);gap:10px;padding:18px}h1{font-size:26px;margin:18px 18px 0}h2{font-size:21px;margin:4px 0 0}h2 span{font-weight:400;color:#555}
figure{margin:0}figcaption{font-size:16px;color:#444;padding:4px 2px 0}img{display:block;border:1px solid #ddd}</style><h1></h1><div id="q"></div>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module">
import * as T from 'three';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setPixelRatio(1);
window.desenhar=(pecas,v,cores,opaco)=>{
  const cena=new T.Scene();cena.background=new T.Color('#e9ebee');
  cena.add(new T.HemisphereLight('#ffffff','#8d8a86',1.9));
  const s=Math.sign(v.olho[2])||1;
  const sol=new T.DirectionalLight('#fff',2.6);sol.position.set(3200,6000,s*3600);sol.castShadow=true;sol.shadow.mapSize.set(4096,4096);
  Object.assign(sol.shadow.camera,{left:-3200,right:3200,top:3200,bottom:-3200,near:100,far:14000});sol.shadow.normalBias=3;sol.shadow.bias=-0.0004;cena.add(sol);
  const chao=new T.Mesh(new T.PlaneGeometry(60000,60000),new T.ShadowMaterial({opacity:0.22}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao);
  const corte=v.corte?[new T.Plane(new T.Vector3(0,-1,0),v.corte)]:[];r.localClippingEnabled=true;
  for(const p of pecas){const por={};p.triangulos.forEach((t,i)=>{(por[p.materiais[i]]??=[]).push(...t.flatMap(k=>p.vertices[k]));});
    for(const[mat,pos]of Object.entries(por)){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
      const o=opaco[mat];const m=new T.Mesh(g,new T.MeshStandardMaterial({color:cores[mat],roughness:0.85,metalness:0,flatShading:true,clippingPlanes:corte,side:corte.length?T.DoubleSide:T.FrontSide,...(o?{transparent:true,opacity:o,depthWrite:false}:{})}));
      m.castShadow=!o;m.receiveShadow=!o;cena.add(m);}}
  const f=v.l/v.a;const c=v.sem?new T.OrthographicCamera(-v.meia*f*1.7,v.meia*f*1.7,v.meia*1.7,-v.meia*1.7,10,30000):new T.PerspectiveCamera(v.campo,f,50,30000);
  c.position.set(...v.olho);c.lookAt(...v.alvo);r.setSize(v.l,v.a);r.render(cena,c);return r.domElement.toDataURL('image/png');};
window.pronto=true;
</script>`;

const navegador = await lancarChromium(chromium);
const aba = await navegador.newPage({ viewport: { width: 2400, height: 1200 } });
aba.on('pageerror', (e) => { throw e; });
await aba.route('http://ensaio/**', (rota) => {
  const { pathname } = new URL(rota.request().url());
  if (pathname === '/') return rota.fulfill({ contentType: 'text/html', body: pagina });
  if (!pathname.startsWith('/three/')) return rota.fulfill({ status: 404, body: '' });
  return rota.fulfill({ contentType: 'text/javascript', body: readFileSync(path.join(REPO, 'node_modules', pathname)) });
});
await aba.goto('http://ensaio/');
await aba.waitForFunction('window.pronto');
const uma = (nivel, nome, v = {}) => aba.evaluate(([p, w, c, o]) => window.desenhar(p, w, c, o), [carros[nivel].pecas, { ...VISTAS[nome], ...v }, CORES, OPACO]);

async function folha(arquivo, titulo, linhas) {
  await aba.evaluate(([t, c]) => { document.querySelector('h1').textContent = t; const q = document.querySelector('#q'); q.innerHTML = ''; q.style.setProperty('--c', c); }, [titulo, NIVEIS.length]);
  await aba.evaluate((ts) => { for (const [a, b] of ts) { const h = document.createElement('h2'); h.innerHTML = `${a} <span>(${b} triângulos)</span>`; document.querySelector('#q').append(h); } }, NIVEIS.map((n) => [TITULOS[n], milhar(carros[n].triangulos)]));
  for (const nome of linhas) for (const n of NIVEIS) {
    if ((VISTAS[nome].soNo ?? n) !== n) {
      await aba.evaluate(([w, h]) => { const f = document.createElement('figure'); f.innerHTML = `<div style="width:${w}px;height:${h}px;border:1px solid #ddd;background:#e9ebee;display:grid;place-items:center;color:#555">Vidro escuro, sem interior</div>`; document.querySelector('#q').append(f); }, [VISTAS[nome].l, VISTAS[nome].a]);
      continue;
    }
    const url = await uma(n, nome);
    await aba.evaluate(([u, t]) => { const f = document.createElement('figure'); f.innerHTML = `<img src="${u}"><figcaption>${t}</figcaption>`; document.querySelector('#q').append(f); }, [url, nome]);
  }
  await aba.waitForFunction(() => [...document.images].every((i) => i.complete));
  await aba.screenshot({ path: arquivo, fullPage: true });
}

const [pasta, vista, nivel] = process.argv.slice(2);
if (pasta) {
  for (const n of nivel ? [Number(nivel)] : NIVEIS) for (const nome of vista && vista !== 'todas' ? [vista] : Object.keys(VISTAS)) {
    const v = VISTAS[nome];
    writeFileSync(path.join(pasta, `${nome.replace(/[^\p{L}]+/gu, '-')}-${n}.png`), Buffer.from((await uma(n, nome, { l: v.l * 2, a: v.a * 2 })).split(',')[1], 'base64'));
  }
} else {
  await folha(path.join(AQUI, 'tres-niveis.png'), 'O mesmo sedã em três níveis de detalhe', ['De frente', 'De trás', 'De lado']);
  await folha(path.join(AQUI, 'tres-niveis-de-perto.png'), 'Os três níveis de perto', ['Frente', 'Traseira', 'Roda', 'Retrovisor e maçaneta', 'Por dentro, pela janela', 'Por dentro, sem o teto']);
}
await navegador.close();
