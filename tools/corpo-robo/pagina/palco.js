/* palco.js — a cena da página do robô: cada peça presa ao seu osso, a postura lida do clipe, o que se pega ou mede e o chão que anda para trás na velocidade declarada. */
import * as THREE from 'three';
import { cinematicaDireta, lerClipe, prepararEsqueleto } from '../../../modulos/movimento/src/cinematica.js';
import { estudio } from '../estudio/sala.js';

const dados = JSON.parse(document.getElementById('dados').textContent);
document.getElementById('frase').textContent = dados.frase;
const palco = document.getElementById('palco');
const render = new THREE.WebGLRenderer({ antialias: true });
render.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
palco.appendChild(render.domElement);
const cena = new THREE.Scene();
cena.background = new THREE.Color('#dfe4ea');
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
const ceu = new THREE.HemisphereLight('#ffffff', '#7a7f88', 1.5);
cena.add(ceu);
const sol = new THREE.DirectionalLight('#fff6ea', 2.0); sol.position.set(-3, 5, 4); cena.add(sol);
const contra = new THREE.DirectionalLight('#dce8ff', 0.8); contra.position.set(3, 3, -4); cena.add(contra);

const AFASTAMENTO = 1.0;
/* a sala que o metal do realista reflete */
const sala = dados.robos.some((r) => r.materiais) ? new THREE.PMREMGenerator(render).fromScene(estudio(), 0.02).texture : null;
/* com o realista, a resposta de tom do estúdio e menos luz direta, para a prata não estourar */
if (sala) { render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.05; ceu.intensity = 0.6; sol.intensity = 1.2; contra.intensity = 0.8; }
const robos = dados.robos.map((r, k) => {
  const prep = prepararEsqueleto(r.esqueleto), grupo = new THREE.Group(), blocos = new THREE.Group(), palitos = new THREE.Group();
  const materiais = Object.fromEntries(Object.entries(r.cores).map(([n, c]) => [n, new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.08 })]));
  for (const [n, m] of Object.entries(r.materiais ?? {})) materiais[n] = new THREE.MeshStandardMaterial({ color: m.cor, metalness: m.metal, roughness: m.aspereza, emissive: m.luz ? m.cor : '#000000', emissiveIntensity: m.luz, envMap: sala, envMapIntensity: 0.9 });
  /* o que se pega ou mede continua nas cores da ficha */
  const porOsso = r.esqueleto.ossos.map(() => { const g = new THREE.Group(); blocos.add(g); return g; });
  for (const p of r.pecas) {
    const i = prep.indice.get(p.osso), pivo = r.esqueleto.ossos[i].pivo, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.v.map((x, j) => x / 1000 - pivo[j % 3]), 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(p.n, 3));
    porOsso[i].add(new THREE.Mesh(g, materiais[p.cor]));
  }
  /* os palitos: de cada osso ao pai, uma bola em cada junta e a sola entre o calcanhar e a ponta */
  const linhas = new THREE.BufferGeometry(), pontos = r.esqueleto.ossos.length * 2 + Object.keys(prep.apoios).length * 6 + 2;
  linhas.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pontos * 3), 3));
  const traco = new THREE.LineSegments(linhas, new THREE.LineBasicMaterial({ color: '#1b1e24' })); traco.frustumCulled = false; palitos.add(traco);
  const bola = new THREE.SphereGeometry(0.014, 10, 8), cor = new THREE.MeshBasicMaterial({ color: '#c4471f' });
  const bolas = r.esqueleto.ossos.map(() => { const m = new THREE.Mesh(bola, cor); palitos.add(m); return m; });
  /* o que se pega, mede ou apoia em cada movimento: uma caixa por objeto, posta quadro a quadro */
  const objetos = Object.fromEntries(r.movimentos.map((m) => [m.id, m.objetos.map((o) => {
    const malha = new THREE.Mesh(new THREE.BoxGeometry(...o.tamanho.map((x) => x / 1000)), materiais[o.cor]);
    grupo.add(malha);
    return { malha, quadros: o.quadros };
  })]));
  grupo.add(blocos, palitos);
  grupo.position.x = (k - (dados.robos.length - 1) / 2) * AFASTAMENTO;
  cena.add(grupo);
  const leitores = Object.fromEntries(r.movimentos.map((m) => [m.id, lerClipe(prep, m.clipe)]));
  return { r, prep, grupo, blocos, palitos, porOsso, linhas, bolas, leitores, objetos };
});

/* o chão: riscas atravessadas a cada 0,25 m, que recuam com a velocidade do clipe; uma por robô, para a largura de cada raia */
const PASSO = 0.25;
const chaos = robos.map((robo) => {
  const g = new THREE.Group();
  for (let i = -8; i <= 8; i += 1) { const risca = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.002, 0.012), new THREE.MeshBasicMaterial({ color: '#8b93a0' })); risca.position.set(0, -0.002, i * PASSO); g.add(risca); }
  g.position.x = robo.grupo.position.x; cena.add(g);
  return g;
});

/* com o realista na página, escolhe-se quem aparece */
const QUEM = { todos: () => true, realista: (r) => Boolean(r.r.materiais), blocos: (r) => !r.r.materiais };
const visiveis = () => robos.filter(QUEM[estado.quem]);
const estado = { quem: 'todos', movimento: 'andar', vista: 'três quartos', forma: 'blocos', ritmo: 1, t: 0, tocando: true, rumo: -0.6, cima: 0.12, distancia: 4.8 };
const VISTAS = { frente: [0, 0.04], lado: [-Math.PI / 2, 0.04], 'três quartos': [-0.6, 0.12] };
const nomes = { parado: 'Parado', andar: 'Andar 0,8 m/s', 'andar-lento': 'Andar 0,6 m/s', virar: 'Virar 45°', agachar: 'Agachar', pegar: 'Pegar a caixa', medir: 'Medir', desligar: 'Desligar' };
/* quanto o que não se repete fica parado no fim antes de recomeçar, em segundo */
const PAUSA = 1;
/* o instante do clipe no relógio da página */
const noClipe = (clipe, t) => (clipe.repete ? t % clipe.duracao : Math.min(t % (clipe.duracao + PAUSA), clipe.duracao));
const movimentoDe = (robo) => robo.r.movimentos.find((m) => m.id === estado.movimento);
const n = (x, casas = 1) => x.toFixed(casas).replace('.', ',');

function botoes(id, opcoes, campo, ao) {
  const caixa = document.getElementById(id);
  for (const [valor, titulo] of opcoes) {
    const b = document.createElement('button');
    b.textContent = titulo; b.dataset.valor = valor;
    b.addEventListener('click', () => { estado[campo] = valor; ao?.(valor); marcar(); });
    caixa.appendChild(b);
  }
  marcadores.push(() => { for (const b of caixa.children) b.setAttribute('aria-pressed', String(b.dataset.valor === String(estado[campo]))); });
}
const marcadores = [];
function marcar() {
  marcadores.forEach((f) => f());
  document.getElementById('numeros').textContent = robos.map((robo) => {
    const m = movimentoDe(robo);
    return `${robo.r.nome}: joelho de ${n(m.joelho[0], 0)} a ${n(m.joelho[1], 0)} graus; motor mais rápido a ${n(m.motorMaisRapido, 0)} graus por segundo; repartição nos motores erra ${n(m.foraDoEixo, 4)} grau e ${n(m.lugar, 3)} mm.`;
  }).join('\n');
}
botoes('movimentos', Object.entries(nomes), 'movimento', () => { estado.t = 0; });
botoes('vistas', Object.keys(VISTAS).map((v) => [v, v]), 'vista', (v) => { [estado.rumo, estado.cima] = VISTAS[v]; });
botoes('formas', [['blocos', 'blocos'], ['palitos', 'palitos'], ['ambos', 'ambos']], 'forma');
if (sala) botoes('quem', [['todos', 'todos'], ['realista', 'só o realista'], ['blocos', 'só os blocos']], 'quem');
botoes('ritmos', [[1, '1x'], [0.25, '0,25x']], 'ritmo', (v) => { estado.ritmo = Number(v); });
marcar();

const tocar = document.getElementById('tocar'), barra = document.getElementById('tempo'), relogio = document.getElementById('relogio');
tocar.addEventListener('click', () => { estado.tocando = !estado.tocando; tocar.textContent = estado.tocando ? 'Pausar' : 'Tocar'; });
barra.addEventListener('input', () => { estado.tocando = false; tocar.textContent = 'Tocar'; estado.t = (barra.value / 1000) * movimentoDe(robos[0]).clipe.duracao; });

let arrasto = null;
render.domElement.addEventListener('pointerdown', (e) => { arrasto = [e.clientX, e.clientY]; render.domElement.setPointerCapture(e.pointerId); });
render.domElement.addEventListener('pointerup', () => { arrasto = null; });
render.domElement.addEventListener('pointermove', (e) => {
  if (!arrasto) return;
  estado.rumo -= (e.clientX - arrasto[0]) * 0.008; estado.cima = Math.max(-0.2, Math.min(1.2, estado.cima + (e.clientY - arrasto[1]) * 0.006));
  arrasto = [e.clientX, e.clientY]; estado.vista = null; marcar();
});
render.domElement.addEventListener('wheel', (e) => { e.preventDefault(); estado.distancia = Math.max(3, Math.min(14, estado.distancia * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: false });

function porObjetos(robo, t) {
  const { duracao } = movimentoDe(robo).clipe;
  for (const [id, lista] of Object.entries(robo.objetos)) for (const { malha, quadros } of lista) {
    malha.visible = id === estado.movimento && estado.forma !== 'palitos';
    const q = quadros[Math.round((t / duracao) * (quadros.length - 1))];
    malha.position.set(q[0] / 1000, q[1] / 1000, q[2] / 1000); malha.quaternion.set(q[3], q[4], q[5], q[6]);
  }
}

function porNaPostura(robo, t) {
  const corpo = cinematicaDireta(robo.prep, robo.leitores[estado.movimento].postura(t));
  robo.porOsso.forEach((g, i) => { g.position.set(...corpo.posicoes[i]); g.quaternion.set(...corpo.orientacoes[i]); });
  const a = robo.linhas.getAttribute('position');
  let k = 0;
  const por = (p) => { a.setXYZ(k, ...p); k += 1; };
  robo.prep.pai.forEach((p, i) => { por(corpo.posicoes[p < 0 ? i : p]); por(corpo.posicoes[i]); });
  for (const apoio of Object.values(robo.prep.apoios)) {
    const q = new THREE.Quaternion(...corpo.orientacoes[apoio.osso]), base = corpo.posicoes[apoio.osso];
    const em = (v) => new THREE.Vector3(...v).applyQuaternion(q).add(new THREE.Vector3(...base)).toArray();
    const calcanhar = em(apoio.pontos.calcanhar), ponta = em(apoio.pontos.ponta);
    for (const [x, y] of [[base, calcanhar], [calcanhar, ponta], [ponta, base]]) { por(x); por(y); }
  }
  /* a cabeça é fixa no tronco e não tem osso: o traço dela vai do tronco ao alto da ficha */
  const tronco = robo.prep.indice.get('tronco'), alto = robo.r.altura / 1000 - robo.r.esqueleto.ossos[tronco].pivo[1];
  por(corpo.posicoes[tronco]); por(new THREE.Vector3(0, alto, 0).applyQuaternion(new THREE.Quaternion(...corpo.orientacoes[tronco])).add(new THREE.Vector3(...corpo.posicoes[tronco])).toArray());
  a.needsUpdate = true;
  robo.bolas.forEach((m, i) => m.position.set(...corpo.posicoes[i]));
  robo.blocos.visible = estado.forma !== 'palitos';
  robo.palitos.visible = estado.forma !== 'blocos';
  for (const m of robo.palitos.children) { m.material.depthTest = estado.forma !== 'ambos'; m.renderOrder = 2; }
}

function ajustar() {
  const { clientWidth: w, clientHeight: h } = palco;
  render.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(ajustar).observe(palco);

let antes = null;
function quadro(agora) {
  const dt = antes === null ? 0 : Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  if (estado.tocando) estado.t += dt * estado.ritmo;
  robos.forEach((robo, k) => {
    const m = movimentoDe(robo);
    const t = noClipe(m.clipe, estado.t);
    porNaPostura(robo, t); porObjetos(robo, t);
    chaos[k].position.z = -((estado.t * m.clipe.velocidade[2]) % PASSO);
  });
  const { clipe } = movimentoDe(robos[0]), d = clipe.duracao, agoraNoClipe = noClipe(clipe, estado.t);
  barra.value = String(Math.round((agoraNoClipe / d) * 1000));
  relogio.textContent = `${n(agoraNoClipe, 2)} de ${n(d, 2)} s`;
  /* a distância cresce quando o palco é estreito, para os dois caberem */
  const longe = estado.distancia * Math.max(1, 0.4 / (palco.clientWidth / visiveis().length / palco.clientHeight)), alvo = new THREE.Vector3(0, 0.83, 0);
  camera.position.set(Math.sin(estado.rumo) * Math.cos(estado.cima), Math.sin(estado.cima), Math.cos(estado.rumo) * Math.cos(estado.cima)).multiplyScalar(longe).add(alvo);
  camera.lookAt(alvo);
  /* de lado, o da frente tampa o de trás: cada um é desenhado na sua metade, com a mesma câmera */
  const w = palco.clientWidth, h = palco.clientHeight;
  const mostrados = visiveis(), raia = w / mostrados.length;
  camera.aspect = raia / h; camera.updateProjectionMatrix();
  render.setScissorTest(true);
  mostrados.forEach((robo, k) => {
    robos.forEach((r, j) => { r.grupo.visible = r === robo; chaos[j].visible = r === robo; });
    const meio = new THREE.Vector3(robo.grupo.position.x, 0, 0);
    camera.position.add(meio); render.setViewport(raia * k, 0, raia, h); render.setScissor(raia * k, 0, raia, h);
    render.render(cena, camera);
    camera.position.sub(meio);
  });
  requestAnimationFrame(quadro);
}
requestAnimationFrame(quadro);
