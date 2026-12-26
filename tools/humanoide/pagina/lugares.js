/* lugares.js — os três corpos de prova com os lugares marcados. Desenha a superfície publicada, sem esqueleto e sem o gerador. */
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, SphereGeometry, Vector3, WebGLRenderer } from 'three';
import { novaCena } from './cena.js';

const $ = (id) => document.getElementById(id);
const DADOS = JSON.parse($('dados').textContent);
const CORES = { pele: 0xcfa184, cabelo: 0x4a3328, mecha: 0x5c4133, camisa: 0x8fa9bf, calca: 0x77829a, sapato: 0x55504c };
const PALAVRAS = { calca: 'calça', cos: 'cós', tras: 'trás' };
const ladoNome = (n) => n.replace(/-/g, ' ').replace(/\b(calca|cos|tras)\b/g, (p) => PALAVRAS[p]).replace(/\.E$/, ' (esquerda)').replace(/\.D$/, ' (direita)');
const estado = { qual: 1, giro: 20 };

const palco = $('palco'); const tela = palco.querySelector('canvas');
const desenhista = new WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: true });
desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); desenhista.setScissorTest(true);
const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);

function corpoEmCena(c) {
  const cena = novaCena(); const grupo = new Group(); cena.add(grupo);
  const zonas = [...new Set(c.zonas)].sort(); const posicoes = []; const normais = []; const grupos = [];
  for (const z of zonas) {
    const de = posicoes.length / 3;
    c.faces.forEach((f, i) => { if (c.zonas[i] !== z) return; for (const v of f) { posicoes.push(...c.vertices[v].map((x) => x / 1000)); normais.push(...c.normais[v]); } });
    grupos.push([de, posicoes.length / 3 - de]);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(posicoes, 3)); g.setAttribute('normal', new Float32BufferAttribute(normais, 3));
  grupos.forEach(([de, n], i) => g.addGroup(de, n, i));
  grupo.add(new Mesh(g, zonas.map((z) => new MeshStandardMaterial({ color: CORES[z] ?? 0xb9b0a6, roughness: 0.9, side: DoubleSide }))));
  const esfera = new SphereGeometry(0.009, 12, 8); const vermelho = new MeshBasicMaterial({ color: 0xc0392b, depthTest: false });
  const marcas = c.lugares.map((q) => { const m = new Mesh(esfera, vermelho); m.position.set(...q.ponto.map((x) => x / 1000)); m.renderOrder = 1; grupo.add(m); return m; });
  return { ...c, cena, grupo, marcas };
}
const corpos = DADOS.corpos.map(corpoEmCena);

function desenhar() {
  const w = palco.clientWidth, h = palco.clientHeight; desenhista.setSize(w, h, false);
  const usados = estado.qual === null ? corpos : [corpos[estado.qual]]; const cw = w / usados.length;
  palco.querySelectorAll('.rotulo,.numero,.nome').forEach((n) => n.remove()); const linhas = $('linhas'); linhas.replaceChildren();
  usados.forEach((c, i) => {
    c.grupo.rotation.y = (estado.giro * Math.PI) / 180;
    const meiaAlta = Math.max(0.97, 0.62 / (cw / h)); const meiaLarga = meiaAlta * (cw / h);
    camera.left = -meiaLarga; camera.right = meiaLarga; camera.top = meiaAlta; camera.bottom = -meiaAlta; camera.position.set(0, 0.9, 6); camera.lookAt(0, 0.9, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    const giro = c.grupo.rotation.y; c.marcas.forEach((m, k) => { m.visible = new Vector3(...c.lugares[k].normal).applyAxisAngle(new Vector3(0, 1, 0), giro).z > -0.15; });
    desenhista.setViewport(i * cw, 0, cw, h); desenhista.setScissor(i * cw, 0, cw, h); c.cena.updateMatrixWorld(true); desenhista.render(c.cena, camera);
    const nome = document.createElement('div'); nome.className = 'nome'; nome.textContent = c.titulo; nome.style.left = `${i * cw + cw / 2}px`; palco.append(nome);
    const eixo = new Vector3(0, 1, 0);
    const vistos = c.lugares.map((q, k) => {
      const n = new Vector3(...q.normal).applyAxisAngle(eixo, c.grupo.rotation.y); const p = c.marcas[k].getWorldPosition(new Vector3()).project(camera);
      return { q, k, frente: n.z > -0.15, x: i * cw + ((p.x + 1) / 2) * cw, y: ((1 - p.y) / 2) * h };
    }).filter((v) => v.frente);
    if (usados.length > 1) { for (const v of vistos) { const d = document.createElement('div'); d.className = 'numero'; d.textContent = String(v.k + 1); d.style.left = `${v.x}px`; d.style.top = `${v.y}px`; palco.append(d); } return; }
    /* um corpo só: os nomes em duas colunas, sem se cobrirem, ligados ao ponto por uma linha */
    for (const esquerda of [true, false]) {
      const deste = vistos.filter((v) => (v.x < w / 2) === esquerda).sort((a, b) => a.y - b.y); let y = 34;
      for (const v of deste) { y = Math.max(y + 17, v.y); v.yRotulo = y; }
      let limite = h - 8; for (const v of [...deste].reverse()) { v.yRotulo = Math.min(v.yRotulo, limite); limite = v.yRotulo - 17; }
      for (const v of deste) {
        const d = document.createElement('div'); d.className = 'rotulo'; d.textContent = `${v.k + 1} ${ladoNome(v.q.nome)}`; d.style.top = `${v.yRotulo}px`;
        if (esquerda) d.style.left = '4px'; else d.style.right = '4px'; palco.append(d);
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        for (const [a, b] of [['x1', esquerda ? 4 + d.offsetWidth : w - 4 - d.offsetWidth], ['y1', v.yRotulo], ['x2', v.x], ['y2', v.y], ['stroke', '#7a828e'], ['stroke-width', 0.7]]) l.setAttribute(a, b);
        linhas.append(l);
      }
    }
  });
}
function mostrar() {
  $('quais').replaceChildren(...[...corpos.map((c, i) => [c.titulo, i]), ['Os três juntos, com números', null]].map(([t, v]) => {
    const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', String(estado.qual === v)); b.onclick = () => { estado.qual = v; mostrar(); }; return b;
  }));
  desenhar();
}
$('giro').oninput = (e) => { estado.giro = Number(e.target.value); desenhar(); };
let de = null;
tela.addEventListener('pointerdown', (e) => { de = e.clientX; tela.setPointerCapture(e.pointerId); });
tela.addEventListener('pointermove', (e) => { if (de === null) return; estado.giro = ((((estado.giro + (e.clientX - de) * 0.7) + 180) % 360) + 360) % 360 - 180; de = e.clientX; $('giro').value = String(estado.giro); desenhar(); });
tela.addEventListener('pointerup', () => { de = null; });
$('linhas').style.pointerEvents = 'none';
window.addEventListener('resize', desenhar);

const linha = (celulas, t = 'td') => { const tr = document.createElement('tr'); for (const c of celulas) { const d = document.createElement(t); d.textContent = c; tr.append(d); } return tr; };
$('tabela').append(linha(['nº', 'lugar', ...corpos.map((c) => c.titulo)], 'th'), ...corpos[0].lugares.map((q, k) => linha([k + 1, ladoNome(q.nome), ...corpos.map((c) => c.lugares[k].folga ?? '—')])));
mostrar(); document.body.dataset.pronto = 'sim';
