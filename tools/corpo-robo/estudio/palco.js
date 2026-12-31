/* palco.js — a luz de estúdio do robô realista no navegador sem tela: o metal reflete um estúdio escuro com painéis de luz, uma luz principal faz sombra nas peças, o chão leva a sombra
   de contato calculada da própria malha uma luz de contorno separa a silhueta do fundo claro e a oclusão de tela escurece as frestas. Cada célula da folha é uma câmera sobre um grupo de malhas; a folha inteira sai num só canvas. */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { estudio } from './sala.js';

/* um cinza claro e neutro, acima do tom da prata, para a silhueta e as camadas lerem */
const FUNDO = '#e4e5e7';

const dados = JSON.parse(document.getElementById('dados').textContent);

/* a sombra de contato: cada amostra da superfície escurece o chão embaixo dela, tanto mais quanto mais baixa, num borrão que cresce com a altura */
function contato(malhas) {
  const N = 512, lado = 3, tela = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const camadas = [{ ate: 0.05, borrao: 4, peso: 1 }, { ate: 0.3, borrao: 14, peso: 0.65 }, { ate: 2, borrao: 34, peso: 0.4 }];
  const saida = tela(), tinta = saida.getContext('2d');
  camadas.forEach(({ ate, borrao, peso }, k) => {
    const c = tela(), t = c.getContext('2d');
    t.fillStyle = '#000000'; t.beginPath();
    let soltos = 0;
    for (const { v } of malhas) for (let i = 0; i < v.length; i += 9) {
      const y = (v[i + 1] + v[i + 4] + v[i + 7]) / 3;
      if (y > ate || y <= (camadas[k - 1]?.ate ?? -1)) continue;
      const px = (j) => [(v[i + j] / lado + 0.5) * N, (v[i + j + 2] / lado + 0.5) * N];
      const [a, b, d] = [px(0), px(3), px(6)], volta = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
      t.moveTo(...a); t.lineTo(...(volta > 0 ? b : d)); t.lineTo(...(volta > 0 ? d : b)); t.closePath();
      /* um caminho só com cem mil triângulos demora demais: vai em lotes */
      if (++soltos % 200 === 0) { t.fill(); t.beginPath(); }
    }
    t.fill();
    tinta.globalAlpha = peso; tinta.filter = `blur(${borrao}px)`; tinta.drawImage(c, 0, 0);
  });
  const mapa = new THREE.CanvasTexture(saida);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -0.0005;
  return chao;
}

window.desenhar = () => {
  const render = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.05;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap;
  const sala = new THREE.PMREMGenerator(render).fromScene(estudio(), 0.02).texture;
  const emMateriais = (lista) => Object.fromEntries(Object.entries(lista).map(([n, m]) => [n, new THREE.MeshStandardMaterial({
    color: m.cor, metalness: m.metal, roughness: m.aspereza, emissive: m.luz ? m.cor : '#000000', emissiveIntensity: m.luz })]));
  /* o grupo que declara os próprios materiais (montagem anterior) usa os dele */
  const comuns = emMateriais(dados.materiais), proprios = Object.fromEntries(Object.entries(dados.materiaisDoGrupo ?? {}).map(([g, l]) => [g, emMateriais(l)]));
  const folha = document.createElement('canvas');
  folha.width = dados.largura; folha.height = dados.altura;
  const tinta = folha.getContext('2d');
  /* a folha nasce branca: linha mais curta que as outras não deixa área preta */
  tinta.fillStyle = '#ffffff'; tinta.fillRect(0, 0, folha.width, folha.height);
  tinta.fillStyle = '#000000';
  for (const c of dados.celulas) tinta.fillRect(c.x - 3, c.y - 3, c.w + 6, c.h + 6);
  const grupos = new Map();
  const grupoDe = (nome) => {
    if (grupos.has(nome)) return grupos.get(nome);
    const cena = new THREE.Scene();
    /* a silhueta é o mesmo grupo em preto chapado sobre branco */
    const preta = dados.silhuetas?.includes(nome) ? new THREE.MeshBasicMaterial({ color: '#000000' }) : null;
    cena.background = new THREE.Color(preta ? '#ffffff' : FUNDO); cena.environment = sala; cena.environmentIntensity = 1.05;
    const caixa = new THREE.Box3();
    for (const { material, v, n } of dados.grupos[nome]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      const malha = new THREE.Mesh(g, preta ?? (proprios[nome] ?? comuns)[material]); malha.castShadow = true; malha.receiveShadow = true;
      cena.add(malha); caixa.expandByObject(malha);
    }
    const sol = new THREE.DirectionalLight('#fff4e6', 0.95);
    const meio = caixa.getCenter(new THREE.Vector3()), raio = caixa.getSize(new THREE.Vector3()).length() / 2;
    sol.position.copy(meio).add(new THREE.Vector3(-0.5, 1.2, 0.9).normalize().multiplyScalar(raio * 3)); sol.target.position.copy(meio);
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0002; sol.shadow.normalBias = raio * 0.004; sol.shadow.radius = 6;
    Object.assign(sol.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: raio, far: raio * 6 });
    cena.add(sol, sol.target);
    /* o contorno: uma luz de trás, posta a cada célula do lado oposto ao sol em relação à câmera */
    const contorno = new THREE.DirectionalLight('#eef4ff', 2.2);
    contorno.target.position.copy(meio); cena.add(contorno, contorno.target);
    cena.userData = { contorno, meio };
    if (!preta) cena.add(contato(dados.grupos[nome]));
    grupos.set(nome, cena);
    return cena;
  };
  for (const c of dados.celulas) {
    /* a célula sem grupo é o rótulo da linha */
    if (c.letra) {
      tinta.fillStyle = '#ffffff'; tinta.fillRect(c.x, c.y, c.w, c.h);
      tinta.fillStyle = '#000000'; tinta.font = 'bold 56px sans-serif'; tinta.fillText(c.letra, c.x + 15, c.y + c.h / 2 + 20);
      continue;
    }
    const cena = grupoDe(c.grupo), camera = new THREE.PerspectiveCamera(1, c.w / c.h, 4, 11);
    const distancia = 7, alvo = new THREE.Vector3(...c.alvo);
    camera.fov = (2 * Math.atan(c.meiaAltura / distancia) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.position.set(Math.sin(c.rumo) * Math.cos(c.cima), Math.sin(c.cima), Math.cos(c.rumo) * Math.cos(c.cima)).multiplyScalar(distancia).add(alvo);
    camera.lookAt(alvo);
    const { contorno, meio } = cena.userData;
    contorno.position.set(Math.sin(c.rumo + 2.5), 0.55, Math.cos(c.rumo + 2.5)).multiplyScalar(4).add(meio);
    /* desenhada no dobro e reduzida: a fresta fina e a borda chanfrada saem sem serrilhado nem chuvisco da oclusão */
    const [W, H] = [c.w * 2, c.h * 2];
    render.setSize(W, H);
    const passos = new EffectComposer(render, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
    passos.addPass(new RenderPass(cena, camera));
    const oclusao = new GTAOPass(cena, camera, W, H);
    oclusao.updateGtaoMaterial({ radius: 0.045, distanceExponent: 1.4, thickness: 0.05, scale: 1.7, samples: 24 });
    if (!dados.silhuetas?.includes(c.grupo)) passos.addPass(oclusao);
    passos.addPass(new OutputPass());
    passos.render();
    tinta.imageSmoothingQuality = 'high';
    tinta.drawImage(render.domElement, c.x, c.y, c.w, c.h);
    if (c.titulo) { tinta.fillStyle = '#1b1d21'; tinta.font = '18px sans-serif'; tinta.fillText(c.titulo, c.x + 8, c.y + 22); }
    oclusao.dispose(); passos.dispose();
  }
  return folha.toDataURL('image/png');
};
