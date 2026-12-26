/* palco.js — a página que toca o `.glb` do corpo, com os movimentos dele e as poses extremas. A malha, os pesos e os clipes vêm do arquivo exportado: a pessoa vê o que
 * vai ao jogo. `window.fotografar` desenha a folha de quadros que `tools/corpo/corpo.mjs imagens` grava. */
import {
  AmbientLight, AnimationMixer, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, LineBasicMaterial, LineSegments, LoopOnce,
  Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShadowMaterial, SkeletonHelper, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const $ = (id) => document.getElementById(id);
const DADOS = JSON.parse($('dados').textContent);
const QUADRO = 1 / 30, PAUSA_NO_FIM = 0.9, META_DO_CHAO = 6;
const PARTES = { quadril: 'bacia', lombar: 'cintura', torax: 'peito', pescoco: 'pescoço', cabeca: 'cabeça', ombro: 'ombro', 'meio-braco': 'ombro', braco: 'braço', antebraco: 'antebraço', mao: 'mão', coxa: 'coxa', canela: 'canela', pe: 'pé' };
const VISTAS = { frente: ['frente', 0, 0.08], lado: ['lado', -Math.PI / 2, 0.08], tres: ['três quartos', -Math.PI / 4, 0.22], costas: ['costas', Math.PI * 0.85, 0.15] };
/* de onde a câmera olha: o corpo inteiro, o rosto de perto, ou a distância do jogo em metros */
const OLHARES = [['corpo inteiro', null], ['rosto de perto', 'rosto'], ['a 1 m', 1], ['a 4 m', 4], ['a 15 m', 15]];
const CAMPO = 28, CAMPO_DO_JOGO = 60, LINHAS_DO_JOGO = 1080, MEIO_ROSTO = 0.17;
const lado = (osso) => (osso.endsWith('.E') ? ', lado esquerdo dele' : osso.endsWith('.D') ? ', lado direito dele' : '');
const parte = (osso) => (PARTES[osso.replace(/\.[ED]$/, '')] ?? osso) + lado(osso);
const segundos = (t) => `${t.toFixed(2).replace('.', ',')} s`;
/* a pose extrema é um item de uma variante só, sem tempo */
const ITENS = [...DADOS.grupos, ...DADOS.poses.map((p) => ({ id: p.id, titulo: p.titulo, vista: p.vista, variantes: [{ letra: 'A', diz: p.titulo, versao: 'pose', postura: p.postura, clipe: p.id, duracao: 1, repete: false, velocidade: 0 }] }))];
const ehPose = (item) => Boolean(item.variantes[0].postura);

const estado = {
  corpo: (DADOS.corpos.find((c) => c.id === 'zumbi') ?? DADOS.corpos[0]).id, item: ITENS[0], qual: 'todas', tocando: true, velocidade: 1, posicao: 0, voltas: 0, fim: 0, ossos: false, marcando: false,
  rumo: VISTAS.tres[1], altura: VISTAS.tres[2], zoom: 1, olhar: null, rascunho: null, escolhas: {}, marcas: [], geral: '',
};
const GUARDADO = `corpo:${DADOS.corpos.map((c) => c.versao).join('')}`.slice(0, 120);
try { Object.assign(estado, JSON.parse(localStorage.getItem(GUARDADO) ?? '{}')); } catch { /* sem armazenamento, as respostas valem até fechar */ }
const guardar = () => { try { localStorage.setItem(GUARDADO, JSON.stringify({ escolhas: estado.escolhas, marcas: estado.marcas, geral: estado.geral })); } catch { /* idem */ } };
const chaveDoItem = () => `${estado.corpo}/${estado.item.id}`;

/* ---- o desenho ---- */
const palco = $('palco'), tela = palco.querySelector('canvas');
const desenhista = new WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: true });
desenhista.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
desenhista.shadowMap.enabled = true;
desenhista.shadowMap.type = PCFShadowMap;
desenhista.setScissorTest(true);
const camera = new PerspectiveCamera(CAMPO, 1, 0.1, 60);

const arquivos = new Map();
async function abrirCorpo(id) {
  if (!arquivos.has(id)) {
    const texto = atob(DADOS.corpos.find((c) => c.id === id).glb), bytes = new Uint8Array(texto.length);
    for (let i = 0; i < texto.length; i++) bytes[i] = texto.charCodeAt(i);
    arquivos.set(id, await new GLTFLoader().parseAsync(bytes.buffer, ''));
  }
  return arquivos.get(id);
}

function montarCena(gltf, variante) {
  const cena = new Scene();
  cena.background = new Color(0xe6eaef);
  cena.add(new HemisphereLight(0xffffff, 0x8a93a0, 1.5), new AmbientLight(0xffffff, 0.25));
  const sol = new DirectionalLight(0xffffff, 2.4);
  sol.position.set(-2.5, 5, 3); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 });
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.normalBias = 0.02;
  cena.add(sol);
  const sombra = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.22 }));
  sombra.rotation.x = -Math.PI / 2; sombra.receiveShadow = true; cena.add(sombra);
  const riscos = new Group();
  for (const [passo, cor] of [[0.5, 0xc3cad3], [1, 0x8f99a6]]) {
    const v = [];
    for (let z = -META_DO_CHAO; z <= META_DO_CHAO + 1e-6; z += passo) v.push(-1.5, -0.002, z, 1.5, -0.002, z);
    if (passo === 1) for (const x of [-1.5, 1.5]) v.push(x, -0.002, -META_DO_CHAO, x, -0.002, META_DO_CHAO);
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(v, 3));
    riscos.add(new LineSegments(g, new LineBasicMaterial({ color: cor })));
  }
  cena.add(riscos);
  const corpo = clone(gltf.scene), malhas = [], ossos = new Map();
  corpo.traverse((o) => {
    if (o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; malhas.push(o); }
    if (o.isBone) ossos.set(o.userData.name ?? o.name, o);
  });
  cena.add(corpo);
  const mixer = new AnimationMixer(corpo);
  if (variante.postura) for (const [n, q] of Object.entries(variante.postura)) ossos.get(n).quaternion.set(...q);
  else { const acao = mixer.clipAction(gltf.animations.find((a) => a.name === variante.clipe)); if (!variante.repete) { acao.setLoop(LoopOnce); acao.clampWhenFinished = true; } acao.play(); }
  const palitos = new SkeletonHelper(corpo);
  palitos.material.depthTest = false; palitos.renderOrder = 2; palitos.visible = false; cena.add(palitos);
  const alfinete = new Mesh(new SphereGeometry(0.018, 16, 12), new MeshBasicMaterial({ color: 0xd4003a, depthTest: false, transparent: true }));
  alfinete.renderOrder = 3; alfinete.visible = false; cena.add(alfinete);
  const c = { cena, corpo, mixer, malhas, ossos, riscos, palitos, alfinete, variante, t: 0 };
  // o espaço que o corpo ocupa no clipe inteiro, para a câmera não ter de andar
  const caixa = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]], p = new Vector3();
  for (let k = 0; k <= (variante.postura ? 0 : 24); k++) {
    porNoTempo(c, (variante.duracao * k) / 24);
    for (const o of ossos.values()) { o.getWorldPosition(p).toArray().forEach((x, e) => { caixa[0][e] = Math.min(caixa[0][e], x); caixa[1][e] = Math.max(caixa[1][e], x); }); }
  }
  return Object.assign(c, { caixa });
}
function porNoTempo(c, t) {
  if (!c.variante.postura) { const a = c.mixer._actions[0]; a.paused = false; a.enabled = true; a.time = Math.min(t, c.variante.duracao * (1 - 1e-6)); c.mixer.update(0); }
  c.corpo.updateMatrixWorld(true); c.t = t;
}

let cenas = [];
const visiveis = () => cenas.filter((c) => estado.qual === 'todas' || c.variante.letra === estado.qual);
const repete = () => estado.item.variantes[0].repete;
function duracaoComum() { const l = visiveis().map((c) => c.variante.duracao); return repete() ? l.reduce((a, b) => a + b, 0) / l.length : Math.max(...l); }
const instanteDe = (c) => (repete() ? estado.posicao * c.variante.duracao : Math.min(estado.posicao * duracaoComum(), c.variante.duracao));

function atualizar(c) {
  const t = instanteDe(c);
  porNoTempo(c, t);
  c.riscos.position.z = -(((estado.voltas * c.variante.duracao + t) * c.variante.velocidade) % 1);
  c.palitos.visible = estado.ossos;
  const r = estado.rascunho ?? estado.marcas.find((x) => x.id === estado.vendo);
  c.alfinete.visible = Boolean(r && r.chave === chaveDoItem() && r.letra === c.variante.letra && Math.abs(r.instante - t) < 0.02);
  if (c.alfinete.visible) c.alfinete.position.copy(c.ossos.get(r.nomeDoOsso).localToWorld(new Vector3(...r.noOsso)));
}

/* o meio do rosto, que anda com o osso da cabeça */
const doRosto = (c) => c.ossos.get('cabeca').localToWorld(new Vector3(0, 0.08, 0.05));
function porCamera(proporcao, caixas, cena, linhas) {
  const min = [0, 1, 2].map((e) => Math.min(...caixas.map((b) => b[0][e]))), max = [0, 1, 2].map((e) => Math.max(...caixas.map((b) => b[1][e])));
  const meio = min.map((x, e) => (x + max[e]) / 2), alto = Math.max(1.95, max[1] + 0.25);
  const s = Math.abs(Math.sin(estado.rumo)), co = Math.abs(Math.cos(estado.rumo));
  const largo = Math.hypot((max[0] - min[0] + 0.3) * co, (max[2] - min[2] + 0.3) * s);
  /* na distância do jogo, cada ponto da imagem vale o mesmo que numa tela de 1080 linhas com 60 graus de campo */
  const noJogo = typeof estado.olhar === 'number'; camera.fov = noJogo ? (Math.atan(Math.tan((CAMPO_DO_JOGO * Math.PI) / 360) * Math.min(1, linhas / LINHAS_DO_JOGO)) * 360) / Math.PI : CAMPO;
  const abre = Math.tan((camera.fov * Math.PI) / 360);
  let longe = (Math.max(alto * 0.56, (largo * 0.54) / proporcao) / abre + (max[2] - min[2]) * 0.3 * co) / estado.zoom;
  const alvo = new Vector3(meio[0], alto * 0.47, meio[2]);
  if (estado.foco) alvo.set(...estado.foco);
  else if (estado.olhar === 'rosto') { alvo.copy(doRosto(cena)); longe = MEIO_ROSTO / abre / Math.min(1, proporcao) / estado.zoom; }
  else if (noJogo) { const r = doRosto(cena); alvo.set(r.x, estado.olhar > 2 ? 0.95 : r.y - 0.05, r.z); longe = estado.olhar; }
  camera.aspect = proporcao;
  camera.position.set(alvo.x + longe * Math.sin(estado.rumo) * Math.cos(estado.altura), alvo.y + longe * Math.sin(estado.altura), alvo.z + longe * Math.cos(estado.rumo) * Math.cos(estado.altura));
  camera.lookAt(alvo); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
const caixasDasCenas = () => cenas.map((c) => c.caixa);

function desenhar() {
  const w = palco.clientWidth, h = palco.clientHeight, l = visiveis(), cada = w / l.length;
  if (!l.length) return;
  const tamanho = desenhista.getSize(new Vector2());
  if (tamanho.x !== w || tamanho.y !== h) desenhista.setSize(w, h, false);
  l.forEach((c, i) => {
    atualizar(c); porCamera(cada / h, caixasDasCenas(), c, h);
    desenhista.setViewport(i * cada, 0, cada, h); desenhista.setScissor(i * cada + (i ? 1 : 0), 0, cada - (i ? 1 : 0), h);
    desenhista.render(c.cena, camera);
  });
  $('tempo').value = Math.round(estado.posicao * 1000);
  $('relogio').textContent = segundos(estado.posicao * duracaoComum());
}

let antes = null, fotografando = false;
function andar(agora) {
  const dt = antes === null ? 0 : Math.min(0.1, (agora - antes) / 1000);
  antes = agora;
  if (cenas.length && !fotografando) {
    if (estado.tocando && !ehPose(estado.item)) {
      const passo = (dt * estado.velocidade) / duracaoComum();
      if (repete()) { estado.posicao += passo; while (estado.posicao >= 1) { estado.posicao -= 1; estado.voltas += 1; } }
      else if (estado.posicao >= 1) { estado.fim += dt; if (estado.fim > PAUSA_NO_FIM) { estado.posicao = 0; estado.fim = 0; } }
      else estado.posicao = Math.min(1, estado.posicao + passo);
    }
    desenhar();
  }
  requestAnimationFrame(andar);
}

/* ---- os botões ---- */
function botao(texto, ligado, fazer) {
  const b = document.createElement('button');
  b.textContent = texto; b.setAttribute('aria-pressed', String(ligado)); b.onclick = fazer;
  return b;
}
const refazer = (id, botoes) => { const n = $(id); [...n.querySelectorAll('button')].forEach((b) => b.remove()); n.append(...botoes); };
const parar = () => { estado.tocando = false; mostrarTocar(); };
function mostrarTocar() { $('tocar').textContent = estado.tocando ? 'Parar' : 'Tocar'; $('tocar').setAttribute('aria-pressed', String(estado.tocando)); }

let pedido = 0;
async function escolher(item, corpo = estado.corpo) {
  const vez = ++pedido, gltf = await abrirCorpo(corpo);
  if (vez !== pedido) return;
  estado.foco = null; $('piores').value = '';
  if (item !== estado.item) Object.assign(estado, { qual: 'todas', posicao: 0, voltas: 0, fim: 0 });
  if (item !== estado.item && item.vista) Object.assign(estado, { rumo: VISTAS[item.vista][1], altura: VISTAS[item.vista][2], zoom: 1 });
  Object.assign(estado, { item, corpo, vendo: null });
  soltarRascunho();
  const velhas = cenas;
  cenas = item.variantes.map((v) => montarCena(gltf, v));
  for (const c of velhas) { c.mixer.stopAllAction(); c.cena.traverse((o) => { if (!o.isSkinnedMesh) { o.geometry?.dispose(); o.material?.dispose?.(); } }); }
  mostrar();
}

function mostrar() {
  const g = estado.item, varias = g.variantes.length > 1, respondido = (x) => (estado.escolhas[`${estado.corpo}/${x.id}`] ? '✓ ' : '');
  refazer('corpos', DADOS.corpos.map((c) => botao(c.titulo, c.id === estado.corpo, () => escolher(g, c.id))));
  refazer('movimentos', ITENS.filter((x) => !ehPose(x)).map((x) => botao(respondido(x) + x.titulo, x === g, () => escolher(x))));
  refazer('poses', ITENS.filter(ehPose).map((x) => botao(respondido(x) + x.titulo, x === g, () => escolher(x))));
  $('controles').hidden = ehPose(g); $('velocidades').hidden = ehPose(g);
  refazer('velocidades', [['normal', 1], ['metade', 0.5], ['um quarto', 0.25]].map(([n, v]) => botao(n, estado.velocidade === v, () => { estado.velocidade = v; mostrar(); })));
  const vista = Object.keys(VISTAS).find((k) => VISTAS[k][1] === estado.rumo && VISTAS[k][2] === estado.altura);
  refazer('vistas', Object.entries(VISTAS).map(([k, [n, rumo, altura]]) => botao(n, k === vista, () => { Object.assign(estado, { rumo, altura, zoom: 1 }); mostrar(); })));
  refazer('olhares', OLHARES.map(([n, olhar]) => botao(n, !estado.foco && estado.olhar === olhar, () => { Object.assign(estado, { olhar, foco: null, zoom: 1, ...(olhar === null ? {} : { altura: 0.05 }) }); $('piores').value = ''; mostrar(); })));
  $('quais').hidden = !varias; $('pequeno').hidden = !varias || estado.qual !== 'todas';
  refazer('quais', ['todas', ...g.variantes.map((v) => v.letra)].map((q) => botao(q === 'todas' ? 'todas juntas' : `só a ${q}`, estado.qual === q, () => { estado.qual = q; mostrar(); })));
  palco.querySelectorAll('.letra').forEach((n) => n.remove());
  if (varias) visiveis().forEach((c, i, l) => { const n = document.createElement('div'); n.className = 'letra'; n.textContent = c.variante.letra; n.style.left = `calc(${(100 * i) / l.length}% + 8px)`; palco.append(n); });
  $('cartoes').replaceChildren(...(varias ? g.variantes : []).map((v) => { const n = document.createElement('div'); n.className = 'cartao'; n.textContent = `${v.letra}: ${v.diz}`; return n; }));
  refazer('outras', [opcao('Está bom', 'está bom'), opcao('Precisa mudar', 'precisa mudar'), opcao('Não sei', 'não sei')]);
  $('marcas').replaceChildren(...estado.marcas.map((m) => {
    const li = document.createElement('li');
    li.append(`${m.onde}, ${m.parte}: ${m.frase || '(sem texto)'} `, botao('Ver', false, () => verMarca(m)), ' ', botao('Apagar', false, () => { estado.marcas = estado.marcas.filter((x) => x !== m); guardar(); mostrar(); }));
    return li;
  }));
  mostrarTocar();
}
const opcao = (texto, valor) => botao(texto, estado.escolhas[chaveDoItem()] === valor, () => {
  const k = chaveDoItem();
  if (estado.escolhas[k] === valor) delete estado.escolhas[k]; else estado.escolhas[k] = valor;
  guardar(); mostrar();
});
for (const p of DADOS.piores) $('piores').append(new Option(`${p.titulo}, em ${segundos(p.instante)}`, p.id));
$('piores').onchange = async (e) => {
  const p = DADOS.piores.find((x) => x.id === e.target.value); if (!p) return;
  await escolher(ITENS.find((x) => x.id === p.item), 'zumbi');
  Object.assign(estado, { qual: p.letra, posicao: p.posicao, voltas: 0, zoom: 2.2, olhar: null, rumo: p.ossos[0].endsWith('.D') ? VISTAS.tres[1] : -VISTAS.tres[1], altura: VISTAS.tres[2] });
  parar(); const c = visiveis()[0]; atualizar(c); estado.foco = meioDosOssos(c, p.ossos); mostrar(); $('piores').value = p.id;
};
function meioDosOssos(c, nomes) { const l = nomes.map((n) => c.ossos.get(n).getWorldPosition(new Vector3()).toArray()); return [0, 1, 2].map((e) => l.reduce((s, p) => s + p[e], 0) / l.length); }
async function verMarca(m) {
  const [corpo, id] = m.chave.split('/');
  await escolher(ITENS.find((x) => x.id === id), corpo);
  Object.assign(estado, { qual: 'todas', vendo: m.id, rumo: m.rumo, altura: m.elevacao, posicao: m.instante / (repete() ? cenas.find((c) => c.variante.letra === m.letra).variante.duracao : duracaoComum()) });
  parar(); mostrar(); palco.scrollIntoView({ block: 'nearest' });
}

$('tocar').onclick = () => { estado.tocando = !estado.tocando; if (estado.tocando && estado.posicao >= 1) estado.posicao = 0; soltarRascunho(); mostrarTocar(); };
const pular = (n) => { parar(); let p = estado.posicao + (n * QUADRO) / duracaoComum(); if (repete()) { if (p >= 1) { p -= 1; estado.voltas++; } if (p < 0) { p += 1; estado.voltas = Math.max(0, estado.voltas - 1); } } estado.posicao = Math.min(1, Math.max(0, p)); };
$('antes').onclick = () => pular(-1);
$('depois').onclick = () => pular(1);
$('tempo').oninput = (e) => { parar(); estado.posicao = Number(e.target.value) / 1000; };
$('ossos').onclick = () => { estado.ossos = !estado.ossos; $('ossos').setAttribute('aria-pressed', String(estado.ossos)); };

/* ---- "é aqui" ---- */
function marcar(ligado) {
  estado.marcando = ligado; palco.classList.toggle('marcando', ligado); $('aqui').setAttribute('aria-pressed', String(ligado));
  $('aviso').textContent = ligado ? 'Agora toque no ponto do corpo que está estranho.' : '';
}
function soltarRascunho() { estado.rascunho = null; $('escrever').hidden = true; $('frase').value = ''; marcar(false); }
$('aqui').onclick = () => { if (estado.marcando) { marcar(false); return; } soltarRascunho(); parar(); marcar(true); palco.scrollIntoView({ block: 'nearest' }); };
$('desistir').onclick = soltarRascunho;
$('guardar').onclick = () => {
  estado.marcas.push({ ...estado.rascunho, frase: $('frase').value.trim(), id: Math.max(0, ...estado.marcas.map((m) => m.id)) + 1 });
  soltarRascunho(); guardar(); mostrar(); $('aviso').textContent = 'Guardado.';
};
/* o osso que mais pesa no canto da face tocada */
function ossoDoToque({ object: m, face }) {
  const { skinIndex: j, skinWeight: w } = m.geometry.attributes, soma = new Map();
  for (const v of [face.a, face.b, face.c]) for (let k = 0; k < 4; k++) soma.set(j.getComponent(v, k), (soma.get(j.getComponent(v, k)) ?? 0) + w.getComponent(v, k));
  const osso = m.skeleton.bones[[...soma].sort((a, b) => b[1] - a[1])[0][0]];
  return { osso, nome: osso.userData.name ?? osso.name };
}
function tocarNoCorpo(x, y) {
  const l = visiveis(), r = tela.getBoundingClientRect(), cada = r.width / l.length, i = Math.min(l.length - 1, Math.max(0, Math.floor((x - r.left) / cada))), c = l[i];
  atualizar(c); porCamera(cada / r.height, caixasDasCenas(), c, r.height); c.cena.updateMatrixWorld(true);
  const raio = new Raycaster();
  raio.setFromCamera(new Vector2((((x - r.left) - i * cada) / cada) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera);
  for (const m of c.malhas) { m.computeBoundingSphere(); m.computeBoundingBox(); }
  const alvo = raio.intersectObjects(c.malhas, false)[0];
  if (!alvo) { $('aviso').textContent = 'Não acertou o corpo. Toque em cima dele.'; return; }
  const { osso, nome } = ossoDoToque(alvo), titulo = DADOS.corpos.find((k) => k.id === estado.corpo).titulo;
  estado.rascunho = {
    chave: chaveDoItem(), letra: c.variante.letra, clipe: c.variante.clipe, versao: c.variante.versao, instante: c.t, nomeDoOsso: nome, parte: parte(nome),
    onde: `${titulo}, ${estado.item.titulo}${l.length > 1 || estado.item.variantes.length > 1 ? ` ${c.variante.letra}` : ''}${ehPose(estado.item) ? '' : `, ${segundos(c.t)}`}`,
    noOsso: osso.worldToLocal(alvo.point.clone()).toArray(), ponto: alvo.point.toArray(), rumo: estado.rumo, elevacao: estado.altura,
  };
  marcar(false);
  $('onde').textContent = `O que está estranho em: ${estado.rascunho.parte}?`;
  $('escrever').hidden = false; $('frase').focus({ preventScroll: true });
}

/* ---- girar com o dedo ou o mouse ---- */
const dedos = new Map();
let andou = 0, abertura = 0;
tela.addEventListener('pointerdown', (e) => { tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); andou = 0; abertura = 0; });
tela.addEventListener('pointermove', (e) => {
  const a = dedos.get(e.pointerId);
  if (!a) return;
  const dx = e.clientX - a[0], dy = e.clientY - a[1];
  dedos.set(e.pointerId, [e.clientX, e.clientY]);
  andou += Math.abs(dx) + Math.abs(dy);
  if (dedos.size === 2) {
    const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (abertura) estado.zoom = Math.min(6, Math.max(0.5, (estado.zoom * d) / abertura));
    abertura = d;
  } else if (andou > 6) { estado.rumo -= dx * 0.008; estado.altura = Math.min(1.45, Math.max(-0.1, estado.altura + dy * 0.006)); }
});
tela.addEventListener('pointerup', (e) => { dedos.delete(e.pointerId); if (andou <= 6 && estado.marcando) tocarNoCorpo(e.clientX, e.clientY); else if (andou > 6) mostrar(); });
tela.addEventListener('pointercancel', (e) => dedos.delete(e.pointerId));
tela.addEventListener('wheel', (e) => { e.preventDefault(); estado.zoom = Math.min(6, Math.max(0.5, estado.zoom * Math.exp(-e.deltaY * 0.001))); }, { passive: false });

/* ---- as respostas em texto ---- */
function respostas() {
  const L = ['Respostas sobre o rosto e o corpo', ''];
  for (const c of DADOS.corpos) {
    const ditas = ITENS.filter((g) => estado.escolhas[`${c.id}/${g.id}`]);
    L.push(`${c.titulo} [${c.id}, versão ${c.versao}]: ${ditas.length ? '' : 'sem resposta'}`);
    for (const g of ditas) L.push(`  ${g.titulo}: ${estado.escolhas[`${c.id}/${g.id}`]} [${g.id}]`);
  }
  if (estado.marcas.length) L.push('', 'Pontos marcados:');
  estado.marcas.forEach((m, i) => L.push(`${i + 1}. ${m.onde}, ${m.parte}: ${m.frase || '(sem texto)'} [${m.clipe}, versão ${m.versao}, ${m.nomeDoOsso}, ponto ${m.ponto.map((x) => x.toFixed(3)).join(' ')}]`));
  if (estado.geral.trim()) L.push('', `Mais: ${estado.geral.trim()}`);
  return L.join('\n');
}
$('geral').value = estado.geral;
$('geral').oninput = (e) => { estado.geral = e.target.value; guardar(); };
$('copiar').onclick = async () => {
  const campo = $('texto');
  campo.value = respostas(); campo.hidden = false;
  let foi = false;
  try { await navigator.clipboard.writeText(campo.value); foi = true; } catch { campo.select(); foi = document.execCommand('copy'); }
  $('copiado').textContent = foi ? 'Copiado.' : 'Não consegui copiar sozinho. Selecione o texto abaixo e copie.';
};

/* A folha de quadros: cada foto é { corpo, item, letra?, t?, rumo, altura, zoom?, foco?, olhar?, texto }. Devolve o PNG em texto. */
window.fotografar = async (fotos, { colunas, largura, altura }) => {
  fotografando = true;
  const antesDaFoto = { rumo: estado.rumo, altura: estado.altura, zoom: estado.zoom, ossos: estado.ossos, olhar: estado.olhar }, folha = document.createElement('canvas'), c2 = folha.getContext('2d');
  folha.width = colunas * largura; folha.height = Math.ceil(fotos.length / colunas) * altura;
  desenhista.setPixelRatio(1); desenhista.setSize(largura, altura, false);
  desenhista.setViewport(0, 0, largura, altura); desenhista.setScissor(0, 0, largura, altura);
  for (const [i, f] of fotos.entries()) {
    const item = ITENS.find((x) => x.id === f.item) ?? { variantes: [{ letra: 'A', postura: {}, duracao: 1, velocidade: 0 }] };
    const cena = montarCena(await abrirCorpo(f.corpo), item.variantes.find((v) => v.letra === (f.letra ?? 'A')));
    Object.assign(estado, { rumo: f.rumo, altura: f.altura ?? 0.08, zoom: f.zoom ?? 1, foco: f.foco ?? null, olhar: f.olhar ?? null });
    porNoTempo(cena, (f.t ?? 0) * cena.variante.duracao); if (f.osso) estado.foco = meioDosOssos(cena, [f.osso]); cena.riscos.position.z = -((cena.t * cena.variante.velocidade) % 1);
    porCamera(largura / altura, [cena.caixa], cena, altura); desenhista.render(cena.cena, camera);
    const x = (i % colunas) * largura, y = Math.floor(i / colunas) * altura;
    c2.drawImage(tela, x, y, largura, altura); c2.strokeStyle = '#fff'; c2.strokeRect(x, y, largura, altura);
    c2.fillStyle = '#20242b'; c2.font = '15px sans-serif'; c2.fillText(f.texto ?? '', x + 8, y + 20);
  }
  Object.assign(estado, antesDaFoto, { foco: null }); fotografando = false;
  return folha.toDataURL('image/png');
};

escolher(estado.item).then(() => { document.body.dataset.pronto = 'sim'; });
requestAnimationFrame(andar);
