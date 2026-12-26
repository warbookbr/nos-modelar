/* palco.js — a página do primeiro zumbi. A malha, a pintura e os movimentos vêm do `.glb` exportado: a pessoa vê o que vai ao jogo. O movimento novo está no mesmo
 * arquivo, com o nome terminado em `~novo`. `window.fotografar` desenha as tiras de quadros com que se confere a página. */
import {
  AmbientLight, AnimationMixer, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, HemisphereLight, LineBasicMaterial, LineSegments, LoopOnce,
  Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Scene, ShadowMaterial, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const $ = (id) => document.getElementById(id);
const DADOS = JSON.parse($('dados').textContent);
const CAMPO = 28, PAUSA = 0.7, ATAQUE = 1.2;
const VISTAS = { frente: ['De frente', 0], tres: ['De três quartos', -Math.PI / 4], lado: ['De lado', -Math.PI / 2], costas: ['De costas', Math.PI] };
const segundos = (t) => `${t.toFixed(2).replace('.', ',')} s`;
const CHAVE = `primeiro-zumbi:${DADOS.versao}`;

const estado = { movimento: DADOS.movimentos[0].id, mudado: 0, rosto: false, girar: false, noJogo: false, escolhas: {}, geral: '' };
const um = { rumo: VISTAS.tres[1], tocando: true, lento: false, t: 0 };
const dois = { rumo: VISTAS.frente[1], tocando: true, lento: false, t: 0 };
try { const g = JSON.parse(localStorage.getItem(CHAVE) ?? '{}'); Object.assign(estado, { escolhas: g.escolhas ?? {}, geral: g.geral ?? '' }); } catch { /* sem armazenamento, a resposta vale até fechar */ }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ escolhas: estado.escolhas, geral: estado.geral })); } catch { /* idem */ } };

let gltf = null;
const movimentoDe = (id) => DADOS.movimentos.find((m) => m.id === id);
const clipeDe = (nome) => gltf.animations.find((a) => a.name === nome);

function figura() {
  const cena = new Scene();
  cena.background = new Color(0xe6eaef);
  cena.add(new HemisphereLight(0xffffff, 0x8a93a0, 1.5), new AmbientLight(0xffffff, 0.3));
  const sol = new DirectionalLight(0xffffff, 2.2);
  sol.position.set(-2.5, 5, 3); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 });
  sol.shadow.mapSize.set(1024, 1024); sol.shadow.normalBias = 0.02;
  cena.add(sol);
  const sombra = new Mesh(new PlaneGeometry(12, 12), new ShadowMaterial({ opacity: 0.22 }));
  sombra.rotation.x = -Math.PI / 2; sombra.receiveShadow = true; cena.add(sombra);
  const v = []; for (let z = -3; z <= 3; z += 0.5) v.push(-1.5, -0.002, z, 1.5, -0.002, z);
  const riscos = new BufferGeometry(); riscos.setAttribute('position', new Float32BufferAttribute(v, 3));
  const chao = new LineSegments(riscos, new LineBasicMaterial({ color: 0xc3cad3 })); cena.add(chao);
  const corpo = clone(gltf.scene); let cabeca = null;
  corpo.traverse((o) => {
    if (o.isSkinnedMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
    if (o.isBone && (o.userData.name ?? o.name) === 'cabeca') cabeca = o;
  });
  cena.add(corpo);
  return { cena, corpo, cabeca, chao, mixer: new AnimationMixer(corpo), nome: null };
}
/* `t` é o tempo corrido: o movimento que repete dá a volta, e o que acaba para no fim. O chão anda para trás na velocidade do passo. */
function posar(f, nome, m, t) {
  const clipe = clipeDe(nome);
  if (f.nome !== nome) {
    f.mixer.stopAllAction();
    const acao = f.mixer.clipAction(clipe).reset(); if (!m.repete) { acao.setLoop(LoopOnce); acao.clampWhenFinished = true; } acao.play(); f.nome = nome;
  }
  const a = f.mixer.clipAction(clipe); a.paused = false; a.enabled = true;
  a.time = m.repete ? t % clipe.duration : Math.min(t, clipe.duration * (1 - 1e-6)); f.mixer.update(0);
  f.chao.position.z = -((t * m.velocidade) % 0.5);
  f.corpo.updateMatrixWorld(true);
}

/* `meio` é a meia largura, em metro, que precisa caber: menor na comparação, em que cada um tem metade da tela */
function enquadrar(camera, f, rumo, proporcao, rosto, { meio, frente }) {
  const abre = Math.tan((CAMPO * Math.PI) / 360); const alvo = new Vector3(); let longe, altura = 0.1;
  if (rosto) { alvo.copy(f.cabeca.localToWorld(new Vector3(0, 0.07, 0.04))); longe = 0.21 / abre / Math.min(1, proporcao); altura = 0.02; }
  else {
    alvo.set(0, 0.93, frente); longe = Math.max(1.04 / abre, meio / abre / proporcao);
  }
  camera.aspect = proporcao;
  camera.position.set(alvo.x + longe * Math.sin(rumo) * Math.cos(altura), alvo.y + longe * Math.sin(altura), alvo.z + longe * Math.cos(rumo) * Math.cos(altura));
  camera.lookAt(alvo); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

function palco(id) {
  const caixa = $(id), tela = caixa.querySelector('canvas');
  const desenhista = new WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: true });
  desenhista.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); desenhista.shadowMap.enabled = true; desenhista.shadowMap.type = PCFShadowMap; desenhista.setScissorTest(true);
  return { caixa, tela, desenhista, camera: new PerspectiveCamera(CAMPO, 1, 0.05, 40), figuras: [], medida: '' };
}
/* as figuras lado a lado; `partes` é `[{ figura, clipe, movimento, t }]` */
function desenhar(p, partes, rumo, rosto, quadrado) {
  const w = p.caixa.clientWidth, h = p.caixa.clientHeight, cada = w / partes.length;
  const medida = `${w}x${h}`; if (p.medida !== medida) { p.desenhista.setSize(w, h, false); p.medida = medida; }
  partes.forEach((x, i) => {
    posar(x.figura, x.clipe, x.movimento, x.t); enquadrar(p.camera, x.figura, rumo, cada / h, rosto, quadrado);
    p.desenhista.setViewport(i * cada, 0, cada, h); p.desenhista.setScissor(i * cada + (i ? 2 : 0), 0, cada - (i ? 2 : 0), h);
    p.desenhista.render(x.figura.cena, p.camera);
  });
}

/* o golpe avança o corpo e o braço, e precisa de mais lado; na comparação cada um tem metade da tela */
const quadroDe = (m, meio) => (m.id.startsWith('golpe') ? { meio: meio + 0.2, frente: 0.25 } : { meio, frente: 0.05 });
let grande = null, comparacao = null, anterior = null, fotografando = false;
const mudado = () => movimentoDe(DADOS.mudados[estado.mudado].id);
/* depois da troca não há candidato, e a parte da comparação sai da página */
const ha = DADOS.mudados.length > 0;
/* quanto dura uma volta da comparação: o ciclo, o mais longo dos dois com uma pausa, ou o intervalo de ataque do jogo */
function voltaDaComparacao() {
  const m = mudado(); if (m.repete) return clipeDe(m.id).duration;
  if (estado.noJogo && m.id.startsWith('golpe')) return ATAQUE;
  return Math.max(clipeDe(m.id).duration, clipeDe(`${m.id}~novo`).duration) + PAUSA;
}
function quadro(agora) {
  const dt = anterior === null ? 0 : Math.min(0.1, (agora - anterior) / 1000); anterior = agora;
  if (!fotografando) {
    const m = movimentoDe(estado.movimento);
    if (um.tocando) um.t += dt * (um.lento ? 0.3 : 1);
    if (!m.repete && um.t > clipeDe(m.id).duration + PAUSA) um.t = 0;
    if (estado.girar) um.rumo += dt * 0.7;
    desenhar(grande, [{ figura: grande.figuras[0], clipe: m.id, movimento: m, t: um.t }], um.rumo, estado.rosto, quadroDe(m, 0.66));
    if (!ha) { requestAnimationFrame(quadro); return; }
    const c = mudado(), volta = voltaDaComparacao();
    if (dois.tocando) dois.t = (dois.t + dt * (dois.lento ? 0.3 : 1)) % volta;
    desenhar(comparacao, [c.id, `${c.id}~novo`].map((clipe, i) => ({ figura: comparacao.figuras[i], clipe, movimento: c, t: dois.t })), dois.rumo, false, quadroDe(c, 0.5));
    $('tempo').value = Math.round((1000 * dois.t) / volta); $('relogio').textContent = segundos(dois.t);
  }
  requestAnimationFrame(quadro);
}

function botao(texto, ligado, fazer) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; b.setAttribute('aria-pressed', String(ligado)); b.onclick = fazer; return b;
}
const DIZ = { antes: 'prefiro o de antes', novo: 'prefiro o novo' };
function mostrar() {
  $('movimentos').replaceChildren(...DADOS.movimentos.map((m) => botao(m.titulo, m.id === estado.movimento, () => { estado.movimento = m.id; um.t = 0; mostrar(); })));
  for (const [id, alvo] of [['vista-um', um], ['vista-dois', dois]]) $(id).replaceChildren(...Object.values(VISTAS).map(([n, rumo]) => botao(n, Math.abs(alvo.rumo - rumo) < 1e-6, () => { alvo.rumo = rumo; if (alvo === um) estado.girar = false; mostrar(); })));
  $('rosto').setAttribute('aria-pressed', String(estado.rosto)); $('girar').setAttribute('aria-pressed', String(estado.girar));
  for (const [sufixo, alvo] of [['um', um], ['dois', dois]]) {
    $(`tocar-${sufixo}`).textContent = alvo.tocando ? 'Parar' : 'Tocar'; $(`tocar-${sufixo}`).setAttribute('aria-pressed', String(alvo.tocando)); $(`lento-${sufixo}`).setAttribute('aria-pressed', String(alvo.lento));
  }
  if (!ha) return;
  const c = DADOS.mudados[estado.mudado];
  $('mudados').replaceChildren(...DADOS.mudados.map((x, i) => botao(`${estado.escolhas[x.id] ? '✓ ' : ''}${movimentoDe(x.id).titulo}`, i === estado.mudado, () => ir(i))));
  $('o-que-mudou').textContent = c.diz;
  $('jogo-fila').hidden = !c.id.startsWith('golpe'); $('no-jogo').setAttribute('aria-pressed', String(estado.noJogo));
  $('antigo').setAttribute('aria-pressed', String(estado.escolhas[c.id] === 'antes')); $('novo').setAttribute('aria-pressed', String(estado.escolhas[c.id] === 'novo'));
  const faltam = DADOS.mudados.filter((x) => !estado.escolhas[x.id]).length;
  $('falta').textContent = faltam ? `Falta escolher em ${faltam} de ${DADOS.mudados.length}.` : 'Você escolheu em todos. Agora copie ou baixe a resposta, mais abaixo.';
  $('resumo').replaceChildren(...DADOS.mudados.map((x) => { const li = document.createElement('li'); li.textContent = `${movimentoDe(x.id).titulo}: ${DIZ[estado.escolhas[x.id]] ?? 'ainda sem escolha'}`; return li; }));
}
function ir(i) {
  estado.mudado = i; dois.t = 0; dois.rumo = VISTAS[DADOS.mudados[i]?.vista ?? 'frente'][1]; mostrar();
}
function escolher(valor) {
  const { id } = DADOS.mudados[estado.mudado]; estado.escolhas[id] = valor; guardar(); mostrar();
}
$('antigo').onclick = () => escolher('antes');
$('novo').onclick = () => escolher('novo');
$('proximo').onclick = () => ir((estado.mudado + 1) % DADOS.mudados.length);
$('rosto').onclick = () => { estado.rosto = !estado.rosto; if (estado.rosto) um.rumo = VISTAS.frente[1]; mostrar(); };
$('girar').onclick = () => { estado.girar = !estado.girar; mostrar(); };
$('no-jogo').onclick = () => { estado.noJogo = !estado.noJogo; dois.t = 0; mostrar(); };
for (const [sufixo, alvo] of [['um', um], ['dois', dois]]) {
  $(`tocar-${sufixo}`).onclick = () => { alvo.tocando = !alvo.tocando; mostrar(); };
  $(`lento-${sufixo}`).onclick = () => { alvo.lento = !alvo.lento; mostrar(); };
}
$('tempo').oninput = (e) => { dois.tocando = false; dois.t = (Number(e.target.value) / 1000) * voltaDaComparacao() * 0.999; mostrar(); };
for (const [id, alvo] of [['um', um], ['dois', dois]]) {
  const tela = $(id).querySelector('canvas'); let x = null;
  tela.addEventListener('pointerdown', (e) => { x = e.clientX; tela.setPointerCapture(e.pointerId); });
  tela.addEventListener('pointermove', (e) => { if (x === null) return; alvo.rumo -= (e.clientX - x) * 0.01; x = e.clientX; if (alvo === um) estado.girar = false; });
  for (const fim of ['pointerup', 'pointercancel']) tela.addEventListener(fim, () => { if (x !== null) mostrar(); x = null; });
}

function resposta() {
  const L = [`Primeiro zumbi (versão ${DADOS.versao})`, ''];
  for (const x of DADOS.mudados) L.push(`${movimentoDe(x.id).titulo}: ${DIZ[estado.escolhas[x.id]] ?? 'sem escolha'} [${x.id}]`);
  if (estado.geral.trim()) L.push('', `Mais: ${estado.geral.trim()}`);
  return L.join('\n');
}
function escrever() { const campo = $('texto'); campo.value = resposta(); campo.hidden = false; return campo; }
$('geral').value = estado.geral;
$('geral').oninput = (e) => { estado.geral = e.target.value; guardar(); };
$('copiar').onclick = async () => {
  const campo = escrever(); let foi = false;
  try { await navigator.clipboard.writeText(campo.value); foi = true; } catch { campo.select(); foi = document.execCommand('copy'); }
  $('aviso').textContent = foi ? 'Copiado. Agora é só colar na conversa.' : 'Não consegui copiar sozinho. Selecione o texto abaixo e copie.';
};
$('baixar').onclick = () => {
  const campo = escrever(); const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([campo.value], { type: 'text/plain;charset=utf-8' })); a.download = 'resposta-primeiro-zumbi.txt'; document.body.append(a); a.click(); a.remove();
  $('aviso').textContent = 'Baixado: resposta-primeiro-zumbi.txt.';
};

/* A folha de quadros de conferência: cada foto é { clipe, t, rumo, rosto?, texto }. Devolve o PNG em texto. */
window.fotografar = (fotos, { colunas, largura, altura }) => {
  fotografando = true;
  const folha = document.createElement('canvas'), c2 = folha.getContext('2d'); folha.width = colunas * largura; folha.height = Math.ceil(fotos.length / colunas) * altura;
  const d = grande.desenhista; d.setPixelRatio(1); d.setSize(largura, altura, false); d.setViewport(0, 0, largura, altura); d.setScissor(0, 0, largura, altura);
  const f = grande.figuras[0];
  fotos.forEach((foto, i) => {
    const m = movimentoDe(foto.clipe.split('~')[0]); posar(f, foto.clipe, m, foto.t); enquadrar(grande.camera, f, foto.rumo, largura / altura, foto.rosto, quadroDe(m, 0.5)); d.render(f.cena, grande.camera);
    const x = (i % colunas) * largura, y = Math.floor(i / colunas) * altura;
    c2.drawImage(grande.tela, x, y, largura, altura); c2.strokeStyle = '#fff'; c2.strokeRect(x, y, largura, altura); c2.fillStyle = '#20242b'; c2.font = '14px sans-serif'; c2.fillText(foto.texto ?? '', x + 6, y + 18);
  });
  d.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); grande.medida = ''; fotografando = false;
  return folha.toDataURL('image/png');
};

const bytes = Uint8Array.from(atob(DADOS.glb), (c) => c.charCodeAt(0));
new GLTFLoader().parseAsync(bytes.buffer, '').then((g) => {
  gltf = g; grande = palco('um'); comparacao = palco('dois'); grande.figuras = [figura()]; comparacao.figuras = [figura(), figura()];
  $('comparacao').hidden = !ha; ir(0); requestAnimationFrame(quadro); document.body.dataset.pronto = 'sim';
});
