/* palco.js — a luz de estúdio do robô realista no navegador sem tela: o metal reflete uma sala clara, uma luz principal faz sombra, o chão recebe a sombra e a oclusão de tela
   escurece os contatos. Cada célula da folha é uma câmera sobre um grupo de malhas; a folha inteira sai num só canvas. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const dados = JSON.parse(document.getElementById('dados').textContent);

window.desenhar = () => {
  const render = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap;
  const sala = new THREE.PMREMGenerator(render).fromScene(new RoomEnvironment(), 0.03).texture;
  const materiais = Object.fromEntries(Object.entries(dados.materiais).map(([n, m]) => [n, new THREE.MeshStandardMaterial({
    color: m.cor, metalness: m.metal, roughness: m.aspereza, emissive: m.luz ? m.cor : '#000000', emissiveIntensity: m.luz })]));
  const folha = document.createElement('canvas');
  folha.width = dados.largura; folha.height = dados.altura;
  const tinta = folha.getContext('2d');
  const grupos = new Map();
  const grupoDe = (nome) => {
    if (grupos.has(nome)) return grupos.get(nome);
    const cena = new THREE.Scene();
    /* a silhueta é o mesmo grupo em preto chapado sobre branco */
    const preta = dados.silhuetas?.includes(nome) ? new THREE.MeshBasicMaterial({ color: '#000000' }) : null;
    cena.background = new THREE.Color(preta ? '#ffffff' : '#8f8d87'); cena.environment = sala; cena.environmentIntensity = 0.75;
    const caixa = new THREE.Box3();
    for (const { material, v, n } of dados.grupos[nome]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
      const malha = new THREE.Mesh(g, preta ?? materiais[material]); malha.castShadow = true; malha.receiveShadow = true;
      cena.add(malha); caixa.expandByObject(malha);
    }
    const sol = new THREE.DirectionalLight('#fff4e6', 1.35);
    const meio = caixa.getCenter(new THREE.Vector3()), raio = caixa.getSize(new THREE.Vector3()).length() / 2;
    sol.position.copy(meio).add(new THREE.Vector3(-0.6, 1.1, 0.8).normalize().multiplyScalar(raio * 3)); sol.target.position.copy(meio);
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0002; sol.shadow.normalBias = raio * 0.004; sol.shadow.radius = 4;
    Object.assign(sol.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: raio, far: raio * 6 });
    cena.add(sol, sol.target);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.28 }));
    chao.rotation.x = -Math.PI / 2; chao.position.y = -0.0005; chao.receiveShadow = true; if (!preta) cena.add(chao);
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
    const cena = grupoDe(c.grupo), camera = new THREE.PerspectiveCamera(1, c.w / c.h, 0.2, 40);
    const distancia = 7, alvo = new THREE.Vector3(...c.alvo);
    camera.fov = (2 * Math.atan(c.meiaAltura / distancia) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.position.set(Math.sin(c.rumo) * Math.cos(c.cima), Math.sin(c.cima), Math.cos(c.rumo) * Math.cos(c.cima)).multiplyScalar(distancia).add(alvo);
    camera.lookAt(alvo);
    render.setSize(c.w, c.h);
    const passos = new EffectComposer(render, new THREE.WebGLRenderTarget(c.w, c.h, { samples: 4, type: THREE.HalfFloatType }));
    passos.addPass(new RenderPass(cena, camera));
    const oclusao = new GTAOPass(cena, camera, c.w, c.h);
    oclusao.updateGtaoMaterial({ radius: 0.035, distanceExponent: 1.5, thickness: 0.05, scale: 1.2, samples: 16 });
    if (!dados.silhuetas?.includes(c.grupo)) passos.addPass(oclusao);
    passos.addPass(new OutputPass());
    passos.render();
    tinta.drawImage(render.domElement, c.x, c.y);
    if (c.titulo) { tinta.fillStyle = '#1b1d21'; tinta.font = '18px sans-serif'; tinta.fillText(c.titulo, c.x + 8, c.y + 22); }
    oclusao.dispose(); passos.dispose();
  }
  return folha.toDataURL('image/png');
};
