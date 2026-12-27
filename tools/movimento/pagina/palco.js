/* palco.js — a página que toca os clipes em palitos. O lugar de cada osso vem do mesmo leitor de clipe das medidas
 * (`modulos/movimento/`), e o three só desenha: assim o que a pessoa vê é o que foi medido. */
import {
  AmbientLight, BufferGeometry, CapsuleGeometry, Color, DirectionalLight, Float32BufferAttribute, Group, HemisphereLight, LineBasicMaterial,
  LineSegments, Mesh, MeshLambertMaterial, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, Raycaster, Scene,
  ShadowMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { lerClipe, pontoDoApoio, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { girar, inverso, menos, soma } from '../../../modulos/movimento/src/vetor.js';

const $ = (id) => document.getElementById(id);
const DADOS = JSON.parse($('dados').textContent);
const COR = { E: 0x2f6fd0, D: 0xe8792b, meio: 0x8d939d };
const QUADRO = 1 / 30, PAUSA_NO_FIM = 0.9, META_DO_CHAO = 6;
const PARTES = {
  quadril: 'bacia', lombar: 'cintura', torax: 'peito', pescoco: 'pescoço', cabeca: 'cabeça', ombro: 'ombro', braco: 'braço', antebraco: 'antebraço', mao: 'mão',
  coxa: 'coxa', canela: 'canela', pe: 'pé', dorso: 'costas', peito: 'peito', cauda: 'cauda', jarrete: 'parte de baixo da perna de trás', 'pata-da-frente': 'pata da frente', 'pata-de-tras': 'pata de trás',
};
const VISTAS = { frente: ['frente', 0, 0.08], lado: ['lado', -Math.PI / 2, 0.08], tres: ['três quartos', -Math.PI / 4, 0.22] };
const lado = (osso) => (osso.endsWith('.E') ? 'E' : osso.endsWith('.D') ? 'D' : 'meio');
const parte = (osso) => (PARTES[osso.replace(/\.[ED]$/, '')] ?? osso) + { E: ', lado esquerdo dele', D: ', lado direito dele', meio: '' }[lado(osso)];
const segundos = (t) => `${t.toFixed(2).replace('.', ',')} s`;

const estado = {
  grupo: DADOS.grupos[0], qual: 'todas', tocando: true, velocidade: 1, posicao: 0, voltas: 0, fim: 0, contatos: false, marcando: false,
  rumo: VISTAS.tres[1], altura: VISTAS.tres[2], zoom: 1, rascunho: null, escolhas: {}, marcas: [], geral: '',
};
const GUARDADO = `palitos:${DADOS.grupos.flatMap((g) => g.variantes.map((v) => v.versao)).join('')}`.slice(0, 120);
try { Object.assign(estado, JSON.parse(localStorage.getItem(GUARDADO) ?? '{}')); } catch { /* sem armazenamento, as respostas valem até fechar */ }
const guardar = () => { try { localStorage.setItem(GUARDADO, JSON.stringify({ escolhas: estado.escolhas, marcas: estado.marcas, geral: estado.geral })); } catch { /* idem */ } };

/* ---- o desenho ---- */
const palco = $('palco'), tela = palco.querySelector('canvas');
const desenhista = new WebGLRenderer({ canvas: tela, antialias: true });
desenhista.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
desenhista.shadowMap.enabled = true;
desenhista.shadowMap.type = PCFShadowMap;
desenhista.setScissorTest(true);
const camera = new PerspectiveCamera(28, 1, 0.1, 60);

function montarCena(esqueleto, variante) {
  const prep = prepararEsqueleto(esqueleto), leitor = lerClipe(prep, variante.clipe), cena = new Scene();
  cena.background = new Color(0xe6eaef);
  cena.add(new HemisphereLight(0xffffff, 0x9aa3ad, 1.7), new AmbientLight(0xffffff, 0.5));
  const sol = new DirectionalLight(0xffffff, 1.9);
  sol.position.set(-2.5, 5, 3); sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 });
  sol.shadow.mapSize.set(1024, 1024);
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
  const ossos = prep.nomes.map((nome, i) => {
    const grupo = new Group(), pivo = esqueleto.ossos[i].pivo;
    for (const v of DADOS.volumes[esqueleto.id][nome] ?? []) {
      const a = new Vector3(...menos(v.de ?? pivo, pivo)), b = new Vector3(...menos(v.ate, pivo)), eixo = b.clone().sub(a);
      const m = new Mesh(new CapsuleGeometry(v.raio, eixo.length(), 5, 14), new MeshLambertMaterial({ color: COR[lado(nome)] }));
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), eixo.normalize()));
      m.castShadow = true; m.userData.osso = i;
      grupo.add(m);
    }
    cena.add(grupo);
    return grupo;
  });
  const toques = variante.clipe.contatos.map((c) => {
    const m = new Mesh(new SphereGeometry(0.035, 14, 10), new MeshBasicMaterial({ color: c.arrasta ? 0xf2c200 : 0x17a34a, depthTest: false, transparent: true }));
    m.renderOrder = 2; cena.add(m);
    return m;
  });
  const alfinete = new Mesh(new SphereGeometry(0.035, 16, 12), new MeshBasicMaterial({ color: 0xd4003a, depthTest: false, transparent: true }));
  alfinete.renderOrder = 3; alfinete.visible = false; cena.add(alfinete);
  // o espaço que o corpo ocupa no clipe inteiro, para a câmera não ter de andar
  const caixa = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
  for (let k = 0; k <= 24; k++) {
    for (const p of leitor.corpo((variante.clipe.duracao * k) / 24).posicoes) for (let e = 0; e < 3; e++) { caixa[0][e] = Math.min(caixa[0][e], p[e]); caixa[1][e] = Math.max(caixa[1][e], p[e]); }
  }
  return { prep, leitor, cena, ossos, riscos, toques, alfinete, caixa, variante, corpo: null, t: 0 };
}

let cenas = [];
const visiveis = () => cenas.filter((c) => estado.qual === 'todas' || c.variante.letra === estado.qual);
function duracaoComum() {
  const l = visiveis().map((c) => c.variante.clipe.duracao);
  return repete() ? l.reduce((a, b) => a + b, 0) / l.length : Math.max(...l);
}
const repete = () => estado.grupo.variantes[0].clipe.repete;
/* No ciclo as variantes andam juntas no passo; no golpe e na queda, no relógio. */
const instanteDe = (c) => (repete() ? estado.posicao * c.variante.clipe.duracao : Math.min(estado.posicao * duracaoComum(), c.variante.clipe.duracao));

function atualizar(c) {
  const { clipe } = c.variante, t = instanteDe(c), corpo = c.leitor.corpo(t);
  c.corpo = corpo; c.t = t;
  c.ossos.forEach((g, i) => { g.position.set(...corpo.posicoes[i]); g.quaternion.set(...corpo.orientacoes[i]); });
  c.riscos.position.z = -(((estado.voltas * clipe.duracao + t) * clipe.velocidade[2]) % 1);
  c.toques.forEach((m, i) => {
    const k = clipe.contatos[i];
    m.visible = estado.contatos && t >= k.de && t <= k.ate;
    if (m.visible) m.position.set(...pontoDoApoio(c.prep, corpo, k.apoio, k.ponto));
  });
  const r = estado.rascunho ?? estado.marcas.find((x) => x.id === estado.vendo);
  c.alfinete.visible = Boolean(r && r.versao === c.variante.versao && Math.abs(r.instante - t) < 0.02);
  if (c.alfinete.visible) c.alfinete.position.set(...soma(corpo.posicoes[r.osso], girar(corpo.orientacoes[r.osso], r.noOsso)));
}

function porCamera(proporcao) {
  const caixas = cenas.map((c) => c.caixa), min = [0, 1, 2].map((e) => Math.min(...caixas.map((b) => b[0][e]))), max = [0, 1, 2].map((e) => Math.max(...caixas.map((b) => b[1][e])));
  const meio = min.map((x, e) => (x + max[e]) / 2), alto = Math.max(1.95, max[1] + 0.25);
  const s = Math.abs(Math.sin(estado.rumo)), co = Math.abs(Math.cos(estado.rumo));
  // a largura vista de viés é menor que a soma dos dois lados, porque o corpo não enche os cantos da caixa
  const largo = Math.hypot((max[0] - min[0] + 0.25) * co, (max[2] - min[2] + 0.25) * s);
  const abre = Math.tan((camera.fov * Math.PI) / 360);
  const longe = (Math.max(alto * 0.56, (largo * 0.52) / proporcao) / abre + (max[2] - min[2]) * 0.3 * co) / estado.zoom;
  const alvo = new Vector3(meio[0], alto * 0.47, meio[2]);
  camera.aspect = proporcao;
  camera.position.set(alvo.x + longe * Math.sin(estado.rumo) * Math.cos(estado.altura), alvo.y + longe * Math.sin(estado.altura), alvo.z + longe * Math.cos(estado.rumo) * Math.cos(estado.altura));
  camera.lookAt(alvo); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

function desenhar() {
  const w = palco.clientWidth, h = palco.clientHeight, l = visiveis(), cada = w / l.length;
  const tamanho = desenhista.getSize(new Vector2());
  if (tamanho.x !== w || tamanho.y !== h) desenhista.setSize(w, h, false);
  porCamera(cada / h);
  l.forEach((c, i) => {
    atualizar(c);
    desenhista.setViewport(i * cada, 0, cada, h); desenhista.setScissor(i * cada + (i ? 1 : 0), 0, cada - (i ? 1 : 0), h);
    desenhista.render(c.cena, camera);
  });
  $('tempo').value = Math.round(estado.posicao * 1000);
  $('relogio').textContent = segundos(estado.posicao * duracaoComum());
}

let antes = null;
function andar(agora) {
  const dt = antes === null ? 0 : Math.min(0.1, (agora - antes) / 1000);
  antes = agora;
  if (estado.tocando) {
    const passo = (dt * estado.velocidade) / duracaoComum();
    if (repete()) { estado.posicao += passo; while (estado.posicao >= 1) { estado.posicao -= 1; estado.voltas += 1; } }
    else if (estado.posicao >= 1) { estado.fim += dt; if (estado.fim > PAUSA_NO_FIM) { estado.posicao = 0; estado.fim = 0; } }
    else estado.posicao = Math.min(1, estado.posicao + passo);
  }
  desenhar();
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

function escolherGrupo(g) {
  Object.assign(estado, { grupo: g, qual: 'todas', posicao: 0, voltas: 0, fim: 0, vendo: null });
  soltarRascunho();
  for (const c of cenas) c.cena.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  const esqueleto = DADOS.esqueletos.find((e) => e.id === g.esqueleto);
  cenas = g.variantes.map((v) => montarCena(esqueleto, v));
  mostrar();
}

function mostrar() {
  const g = estado.grupo, varias = g.variantes.length > 1;
  refazer('movimentos', DADOS.grupos.map((x) => botao((estado.escolhas[x.id] ? '✓ ' : '') + x.titulo, x === g, () => escolherGrupo(x))));
  refazer('velocidades', [['normal', 1], ['metade', 0.5], ['um quarto', 0.25]].map(([n, v]) => botao(n, estado.velocidade === v, () => { estado.velocidade = v; mostrar(); })));
  const vista = Object.keys(VISTAS).find((k) => VISTAS[k][1] === estado.rumo && VISTAS[k][2] === estado.altura);
  refazer('vistas', [
    ...Object.entries(VISTAS).map(([k, [n, rumo, altura]]) => botao(n, k === vista, () => { Object.assign(estado, { rumo, altura, zoom: 1 }); mostrar(); })),
    botao('giro livre', !vista, () => { estado.rumo += 0.35; mostrar(); $('aviso').textContent = 'Arraste a imagem para girar para qualquer lado.'; }),
  ]);
  $('quais').hidden = !varias; $('pequeno').hidden = !varias || estado.qual !== 'todas';
  refazer('quais', ['todas', ...g.variantes.map((v) => v.letra)].map((q) => botao(q === 'todas' ? 'todas juntas' : `só a ${q}`, estado.qual === q, () => { estado.qual = q; mostrar(); })));
  palco.querySelectorAll('.letra').forEach((n) => n.remove());
  if (varias) visiveis().forEach((c, i, l) => { const n = document.createElement('div'); n.className = 'letra'; n.textContent = c.variante.letra; n.style.left = `calc(${(100 * i) / l.length}% + 8px)`; palco.append(n); });
  $('cartoes').replaceChildren(...g.variantes.map((v) => {
    const n = document.createElement('div'), p = document.createElement('p');
    n.className = 'cartao'; p.textContent = varias ? `${v.letra}: ${v.diz}` : v.diz;
    n.append(p, opcao(varias ? `Prefiro a ${v.letra}` : 'Está bom assim', v.letra));
    return n;
  }));
  refazer('outras', [...(varias ? [opcao('Tanto faz', 'tanto faz')] : []), opcao(varias ? 'Nenhuma serve' : 'Precisa mudar', 'nenhuma'), opcao('Não sei', 'não sei')]);
  $('marcas').replaceChildren(...estado.marcas.map((m) => {
    const li = document.createElement('li');
    li.append(`${m.titulo}${m.varias ? ` ${m.letra}` : ''}, ${segundos(m.instante)}, ${m.parte}: ${m.frase || '(sem texto)'} `, botao('Ver', false, () => verMarca(m)), ' ', botao('Apagar', false, () => { estado.marcas = estado.marcas.filter((x) => x !== m); guardar(); mostrar(); }));
    return li;
  }));
  mostrarTocar();
}
const opcao = (texto, valor) => botao(texto, estado.escolhas[estado.grupo.id] === valor, () => {
  if (estado.escolhas[estado.grupo.id] === valor) delete estado.escolhas[estado.grupo.id]; else estado.escolhas[estado.grupo.id] = valor;
  guardar(); mostrar();
});
function verMarca(m) {
  const g = DADOS.grupos.find((x) => x.id === m.grupo);
  if (g !== estado.grupo) escolherGrupo(g);
  estado.qual = 'todas'; estado.vendo = m.id; irPara(m.letra, m.instante);
  Object.assign(estado, { rumo: m.rumo, altura: m.elevacao });
  parar(); mostrar(); palco.scrollIntoView({ block: 'nearest' });
}
function irPara(letra, instante) {
  const c = cenas.find((x) => x.variante.letra === letra);
  estado.posicao = instante / (repete() ? c.variante.clipe.duracao : duracaoComum());
}

$('tocar').onclick = () => { estado.tocando = !estado.tocando; if (estado.tocando && estado.posicao >= 1) estado.posicao = 0; soltarRascunho(); mostrarTocar(); };
const pular = (n) => { parar(); let p = estado.posicao + (n * QUADRO) / duracaoComum(); if (repete()) { if (p >= 1) { p -= 1; estado.voltas++; } if (p < 0) { p += 1; estado.voltas = Math.max(0, estado.voltas - 1); } } estado.posicao = Math.min(1, Math.max(0, p)); };
$('antes').onclick = () => pular(-1);
$('depois').onclick = () => pular(1);
$('tempo').oninput = (e) => { parar(); estado.posicao = Number(e.target.value) / 1000; };
$('contatos').onclick = () => { estado.contatos = !estado.contatos; $('contatos').setAttribute('aria-pressed', String(estado.contatos)); $('legenda').hidden = !estado.contatos; };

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
function tocarNoCorpo(x, y) {
  const l = visiveis(), r = tela.getBoundingClientRect(), cada = r.width / l.length, i = Math.min(l.length - 1, Math.max(0, Math.floor((x - r.left) / cada))), c = l[i];
  porCamera(cada / r.height); atualizar(c); c.cena.updateMatrixWorld(true);
  const raio = new Raycaster();
  raio.setFromCamera(new Vector2((((x - r.left) - i * cada) / cada) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera);
  const alvo = raio.intersectObjects(c.ossos, true)[0];
  if (!alvo) { $('aviso').textContent = 'Não acertou o corpo. Toque em cima de um palito.'; return; }
  const osso = alvo.object.userData.osso, ponto = alvo.point.toArray();
  estado.rascunho = {
    grupo: estado.grupo.id, titulo: estado.grupo.titulo, varias: estado.grupo.variantes.length > 1, letra: c.variante.letra, clipe: c.variante.clipe.id, versao: c.variante.versao,
    instante: c.t, osso, nomeDoOsso: c.prep.nomes[osso], parte: parte(c.prep.nomes[osso]), noOsso: girar(inverso(c.corpo.orientacoes[osso]), menos(ponto, c.corpo.posicoes[osso])), ponto, rumo: estado.rumo, elevacao: estado.altura,
  };
  marcar(false);
  $('onde').textContent = `O que está estranho em: ${estado.rascunho.parte}, aos ${segundos(c.t)}?`;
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
    if (abertura) estado.zoom = Math.min(4, Math.max(0.5, (estado.zoom * d) / abertura));
    abertura = d;
  } else if (andou > 6) { estado.rumo -= dx * 0.008; estado.altura = Math.min(1.45, Math.max(-0.1, estado.altura + dy * 0.006)); }
});
tela.addEventListener('pointerup', (e) => { dedos.delete(e.pointerId); if (andou <= 6 && estado.marcando) tocarNoCorpo(e.clientX, e.clientY); else if (andou > 6) mostrar(); });
tela.addEventListener('pointercancel', (e) => dedos.delete(e.pointerId));
tela.addEventListener('wheel', (e) => { e.preventDefault(); estado.zoom = Math.min(4, Math.max(0.5, estado.zoom * Math.exp(-e.deltaY * 0.001))); }, { passive: false });

/* ---- as respostas em texto ---- */
function respostas() {
  const L = ['Respostas sobre os movimentos em palitos', ''];
  for (const g of DADOS.grupos) {
    const e = estado.escolhas[g.id], varias = g.variantes.length > 1, v = g.variantes.find((x) => x.letra === e);
    const dito = !e ? 'sem resposta' : v ? (varias ? `prefiro a ${e} (${v.diz})` : 'está bom assim') : e === 'nenhuma' ? (varias ? 'nenhuma serve' : 'precisa mudar') : e;
    L.push(`${g.titulo}: ${dito}${v ? ` [${v.clipe.id}, versão ${v.versao}]` : ''}`);
  }
  if (estado.marcas.length) L.push('', 'Pontos marcados:');
  estado.marcas.forEach((m, i) => L.push(`${i + 1}. ${m.titulo}${m.varias ? ` ${m.letra}` : ''}, aos ${segundos(m.instante)}, ${m.parte}: ${m.frase || '(sem texto)'} [${m.clipe}, versão ${m.versao}, ${m.nomeDoOsso}, ponto ${m.ponto.map((x) => x.toFixed(3)).join(' ')}]`));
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

escolherGrupo(estado.grupo);
requestAnimationFrame(andar);
