/* folha.mjs — a página que desenha as folhas deste ensaio: a mesma luz, o mesmo chão e as mesmas cores em toda vista, com three num navegador
   sem tela. `abrir(cores, opaco)` devolve { desenhar, montar, fechar }. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { lancarChromium } from '../../../../tools/modelar/navegador.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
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

/** Abre a página. `desenhar(pecas, vista)` devolve a imagem em endereço de dados; `montar(arquivo, titulo, colunas, linhas)`, a folha, com os
    títulos de coluna em `{ nome, nota }`, ou só o número de colunas, e as linhas em listas de `{ url, legenda }`. */
export async function abrir(cores, opaco = {}) {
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
  const desenhar = (pecas, vista) => aba.evaluate(([p, w, c, o]) => window.desenhar(p, w, c, o), [pecas, vista, cores, opaco]);
  async function montar(arquivo, titulo, colunas, linhas) {
    await aba.evaluate(([t, cs, ls]) => {
      document.querySelector('h1').textContent = t;
      const q = document.querySelector('#q');
      q.innerHTML = '';
      q.style.setProperty('--c', cs.length ?? cs);
      for (const { nome, nota } of cs.length ? cs : []) { const h = document.createElement('h2'); h.innerHTML = `${nome} <span>${nota}</span>`; q.append(h); }
      for (const { url, legenda, vazia } of ls.flat()) { const f = document.createElement('figure'); f.innerHTML = vazia ? `<div style="width:${vazia.l}px;height:${vazia.a}px;border:1px solid #ddd;background:#e9ebee;display:grid;place-items:center;color:#555">${legenda}</div>` : `<img src="${url}"><figcaption>${legenda}</figcaption>`; q.append(f); }
    }, [titulo, colunas, linhas]);
    await aba.waitForFunction(() => [...document.images].every((i) => i.complete));
    const largura = await aba.evaluate(() => Math.ceil(Math.max(...[...document.querySelectorAll('#q img, #q div')].map((e) => e.getBoundingClientRect().right))) + 18);
    await aba.setViewportSize({ width: largura, height: 1200 });
    await aba.screenshot({ path: arquivo, fullPage: true });
  }
  return { desenhar, montar, fechar: () => navegador.close() };
}
