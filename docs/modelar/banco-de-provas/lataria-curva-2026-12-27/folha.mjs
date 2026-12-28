/* folha.mjs — a página que desenha as folhas da lataria curva: a mesma luz, o mesmo chão, a mesma pintura e a mesma câmera em toda versão.
   A luz é um estúdio de painéis claros, porque a chapa curva só se lê pelo reflexo; a pintura brilhante é só da imagem. A malha entra com
   a normal de cada vértice, ou sem ela, e aí cada face sai plana. `abrir(cores)` devolve { carregar, desenhar, montar, fechar }. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { lancarChromium } from '../../../../tools/modelar/navegador.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const pagina = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#fff;font:19px sans-serif;color:#222;width:max-content}
#q{display:grid;grid-template-columns:repeat(var(--c),auto);gap:10px;padding:18px}h1{font-size:32px;margin:18px 18px 0}h2{font-size:25px;margin:4px 0 0}h2 span{font-weight:400;color:#555;font-size:20px}
figure{margin:0}figcaption{font-size:18px;color:#444;padding:4px 2px 0}img{display:block;border:1px solid #ddd}</style><h1></h1><div id="q"></div>
<script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module">
import * as T from 'three';
/* sem a suavização do desenhista: nele a face quase de perfil vaza pela chapa que a tapa, e a dobradiça aparecia na porta como um risco claro. A imagem
   sai no dobro do tamanho e encolhe */
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setPixelRatio(1);
r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;
/* o estúdio: céu claro, horizonte escuro para a chapa ter contraste, e duas fileiras de painéis de luz ao comprido */
const estudio=new T.Scene();
estudio.add(new T.Mesh(new T.SphereGeometry(100,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;void main(){float y=normalize(d).y;vec3 c=y>0.?mix(vec3(.78,.80,.83),vec3(.55,.60,.68),smoothstep(.0,.55,y)):mix(vec3(.20,.195,.19),vec3(.34,.33,.32),smoothstep(-.02,-.6,y));gl_FragColor=vec4(c,1.);}'})));
const painel=(l,c,x,y,z,k)=>{const m=new T.Mesh(new T.PlaneGeometry(l,c),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);estudio.add(m);};
painel(16,90,0,60,0,3.6);painel(10,90,52,34,0,3.2);painel(10,90,-52,34,0,3.2);painel(60,9,0,34,62,1.5);painel(60,9,0,34,-62,1.5);
const amb=new T.PMREMGenerator(r).fromScene(estudio,0.006,0.1,300).texture;
const zebra=()=>new T.ShaderMaterial({side:T.FrontSide,vertexShader:'varying vec3 n,p;void main(){n=normalize(normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 n,p;uniform vec3 olho;uniform float plano;void main(){vec3 m=normalize(n);vec3 v=normalize(p-cameraPosition);if(plano>.5){m=normalize(cross(dFdx(p),dFdy(p)));}vec3 q=reflect(v,m);float a=atan(q.y,abs(q.x)+.0001)+.35*q.z;float s=sin(a*22.);float w=fwidth(a*22.)*.9;float t=smoothstep(-w,w,s);gl_FragColor=vec4(vec3(mix(.06,.96,t)),1.);}',uniforms:{plano:{value:0}}});
const guardadas={};
const b64=(s,Tipo)=>{const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Tipo(u.buffer);};
window.carregar=(nome,grupos)=>{guardadas[nome]=grupos.map(g=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(b64(g.pos,Float32Array),3));if(g.nor)q.setAttribute('normal',new T.BufferAttribute(b64(g.nor,Float32Array),3));else q.computeVertexNormals();return{material:g.material,plano:!g.nor,g:q};});};
const BRILHO={lataria:[.22,1.15],vidro:[.08,1],farol:[.18,1],lanterna:[.2,1],pneu:[.85,.6],aro:[.32,1.1],espelho:[.05,1.3],bolsao:[1,.25],borracha:[.6,.6],paraChoque:[.55,.8],grade:[.5,.8]};
/* a lente é transparente como na bancada: mistura simples, sem escrever profundidade nem lançar sombra */
const LENTE={vidroClaro:.16,lenteClara:.1,lenteFume:.36,lenteVermelha:.6,lenteAmbar:.6};Object.assign(BRILHO,{vidroClaro:[.04,1.3],couro:[.62,.8],plastico:[.7,.7],comando:[.55,.8],mostrador:[.5,.8],forro:[.85,.7],carpete:[1,.5],lenteClara:[.03,1.4],lenteFume:[.05,1.2],lenteVermelha:[.08,1.2],lenteAmbar:[.08,1.2],refletor:[.3,1.25],projetor:[.03,1.5],mascara:[.42,.8],luzDia:[.35,1],luzVermelha:[.3,1],ambar:[.3,1]});
const METAL={aro:.75,espelho:1,refletor:.6};
window.desenhar=(nome,v,cores)=>{
  const cena=new T.Scene();cena.background=new T.Color('#e4e7ea');cena.environment=amb;cena.environmentIntensity=.8;
  const s=Math.sign(v.olho[2])||1;
  const sol=new T.DirectionalLight('#fff',1.7);sol.position.set(3200,6500,s*3600);sol.castShadow=true;sol.shadow.mapSize.set(4096,4096);
  Object.assign(sol.shadow.camera,{left:-3400,right:3400,top:3400,bottom:-3400,near:100,far:14000});sol.shadow.normalBias=6;sol.shadow.bias=-0.0006;sol.shadow.radius=5;cena.add(sol);
  const chao=new T.Mesh(new T.PlaneGeometry(60000,60000),new T.ShadowMaterial({opacity:.3}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao);
  for(const{material,plano,g}of guardadas[nome]){let m;if(v.zebra&&material==='lataria'){m=zebra();m.uniforms.plano.value=plano?1:0;}else{const[ro,en]=BRILHO[material]??[.5,.9];m=new T.MeshStandardMaterial({color:v.zebra?'#3a3d42':cores[material],roughness:ro,metalness:METAL[material]??0,flatShading:plano,envMapIntensity:en});if(LENTE[material]&&!v.zebra)Object.assign(m,{transparent:true,opacity:LENTE[material],depthWrite:false});}
    const o=new T.Mesh(g,m);o.castShadow=!m.transparent;o.receiveShadow=!v.zebra;cena.add(o);}
  const f=v.l/v.a;const c=v.sem?new T.OrthographicCamera(-v.meia*f*1.7,v.meia*f*1.7,v.meia*1.7,-v.meia*1.7,10,30000):new T.PerspectiveCamera(v.campo,f,50,30000);
  c.position.set(...v.olho);c.lookAt(...v.alvo);r.setSize(2*v.l,2*v.a);r.render(cena,c);const t=document.createElement('canvas');[t.width,t.height]=[v.l,v.a];const x=t.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(r.domElement,0,0,v.l,v.a);return t.toDataURL('image/png');};
window.pronto=true;
</script>`;

/** Os grupos de uma peça por material, prontos para a página: posição e normal por canto de triângulo. */
export function empacotar(malhas) {
  const por = {};
  for (const m of malhas) m.triangulos.forEach((t, i) => {
    const g = (por[`${m.materiais[i]}|${m.normais ? 1 : 0}`] ??= { pos: [], nor: [] });
    t.forEach((v, k) => { g.pos.push(...m.vertices[v]); if (m.normais) g.nor.push(...m.normais[3 * i + k]); });
  });
  const b64 = (l) => Buffer.from(Float32Array.from(l).buffer).toString('base64');
  return Object.entries(por).map(([c, g]) => ({ material: c.split('|')[0], pos: b64(g.pos), nor: g.nor.length ? b64(g.nor) : null }));
}

export async function abrir(cores) {
  const navegador = await lancarChromium(chromium);
  const aba = await navegador.newPage({ viewport: { width: 2400, height: 1200 } });
  aba.on('pageerror', (e) => { throw e; });
  aba.on('console', (m) => { if (m.type() === 'error') console.error(m.text().slice(0, 600)); });
  await aba.route('http://ensaio/**', (rota) => {
    const { pathname } = new URL(rota.request().url());
    if (pathname === '/') return rota.fulfill({ contentType: 'text/html', body: pagina });
    if (!pathname.startsWith('/three/')) return rota.fulfill({ status: 404, body: '' });
    return rota.fulfill({ contentType: 'text/javascript', body: readFileSync(path.join(REPO, 'node_modules', pathname)) });
  });
  await aba.goto('http://ensaio/');
  await aba.waitForFunction('window.pronto');
  const carregar = (nome, malhas) => aba.evaluate(([n, g]) => window.carregar(n, g), [nome, empacotar(malhas)]);
  const desenhar = (nome, vista) => aba.evaluate(([n, w, c]) => window.desenhar(n, w, c), [nome, vista, cores]);
  /* `letra` é o tamanho das letras da folha, para a que a pessoa olha de longe */
  async function montar(arquivo, titulo, colunas, imagens, letra = 0) {
    await aba.evaluate(([t, cs, ls, letra]) => {
      document.querySelector('h1').textContent = t;
      const q = document.querySelector('#q');
      q.innerHTML = '';
      q.style.setProperty('--c', cs.length ?? cs);
      for (const { nome, nota } of cs.length ? cs : []) { const h = document.createElement('h2'); h.innerHTML = `${nome} <span>${nota}</span>`; q.append(h); }
      for (const { url, legenda } of ls) { const f = document.createElement('figure'); f.innerHTML = `<img src="${url}"><figcaption>${legenda}</figcaption>`; q.append(f); }
      if (letra) for (const [quais, vezes] of [['h1', 1], ['h2', 1.2], ['figcaption', 0.75]]) for (const x of document.querySelectorAll(quais)) x.style.fontSize = `${letra * vezes}px`;
    }, [titulo, colunas, imagens, letra]);
    await aba.waitForFunction(() => [...document.images].every((i) => i.complete));
    const largura = await aba.evaluate(() => Math.ceil(Math.max(...[...document.querySelectorAll('#q img')].map((e) => e.getBoundingClientRect().right))) + 18);
    await aba.setViewportSize({ width: largura, height: 1200 });
    await aba.screenshot({ path: arquivo, fullPage: true });
  }
  return { carregar, desenhar, montar, fechar: () => navegador.close() };
}
