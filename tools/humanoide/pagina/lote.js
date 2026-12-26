/* lote.js — a página do lote: todas as pessoas lado a lado, uma de perto, e a resposta por assunto. */
import { AnimationMixer, OrthographicCamera, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ALTURAS_DA_REGUA, metros, novaCena, regua } from './cena.js';

const $ = (id) => document.getElementById(id);
const DADOS = JSON.parse($('dados').textContent);
const TITULOS = { rosto: 'Rosto', corpo: 'Corpo', cabelo: 'Cabelo', roupa: 'Roupa', movimento: 'Movimento' };
/* a janela da câmera em metros: do chão a um pouco acima de 2 m */
const ATE = 2.08, LARGO = 1.5, MEIO_ROSTO = 0.19, NOME_DA_CELULA = 40, FOLGA_DE_BAIXO = 16;

const estado = { movimento: 0, rosto: false, giro: 0, sozinho: false, regua: true, tocando: true, aberta: null, t: 0, respostas: {}, geral: '' };
const CHAVE = `lote:${DADOS.lote}`;
const guardado = () => { try { return JSON.parse(localStorage.getItem(CHAVE) ?? '{}'); } catch { return {}; } };
Object.assign(estado, guardado());
/* duas abas do mesmo lote: cada gravação parte do que está guardado e troca só a pessoa mexida (ou a observação geral) */
function guardar(id) {
  const g = { respostas: {}, geral: '', ...guardado() };
  if (id === undefined) g.geral = estado.geral; else if (estado.respostas[id]) g.respostas[id] = estado.respostas[id]; else delete g.respostas[id];
  try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch { /* sem armazenamento, a resposta vale até fechar */ return; }
  Object.assign(estado, g); atualizarTexto();
}

const palco = $('palco'), tela = palco.querySelector('canvas');
const desenhista = new WebGLRenderer({ canvas: tela, antialias: true, preserveDrawingBuffer: true });
desenhista.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); desenhista.setScissorTest(true);
const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 20);

const bytesDe = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
const abrir = (b64) => new GLTFLoader().parseAsync(bytesDe(b64), '');
let clipes = [];
const figuras = new Map();
async function figura(chave, glb) {
  const gltf = await abrir(glb); const cena = novaCena(); const corpo = gltf.scene; cena.add(corpo);
  const linhas = regua(); cena.add(linhas); let cabeca = null;
  corpo.traverse((o) => { if (o.isSkinnedMesh) o.frustumCulled = false; if (o.isBone && (o.userData.name ?? o.name) === 'cabeca') cabeca = o; });
  const ossos = []; corpo.traverse((o) => { if (o.isBone) ossos.push([o, o.position.clone(), o.quaternion.clone()]); });
  figuras.set(chave, { cena, corpo, linhas, cabeca, ossos, mixer: new AnimationMixer(corpo), clipe: undefined });
}
function posar(f) {
  const { clipe } = DADOS.movimentos[estado.movimento];
  if (f.clipe !== clipe) {
    f.mixer.stopAllAction(); for (const [o, p, q] of f.ossos) { o.position.copy(p); o.quaternion.copy(q); }
    if (clipe) f.mixer.clipAction(clipes.find((c) => c.name === clipe)).reset().play();
    f.clipe = clipe;
  }
  if (clipe) { const c = clipes.find((x) => x.name === clipe); f.mixer.setTime(estado.t % c.duration); }
  f.corpo.rotation.y = (estado.giro * Math.PI) / 180; f.corpo.updateMatrixWorld(true);
  f.linhas.visible = estado.regua && !estado.rosto;
}
/* o chão fica `rodape` pontos acima da beira, para o nome não cobrir os pés; devolve quantos pontos vale um metro */
const escala = (largura, altura, rodape) => Math.min((altura - rodape - 6) / ATE, largura / LARGO);
function enquadrar(f, largura, altura, rodape) {
  const proporcao = largura / altura; let meio, x = 0, meiaAlta;
  if (estado.rosto) { const r = f.cabeca.localToWorld(new Vector3(0, 0.08, 0)); meio = r.y; x = r.x; meiaAlta = Math.max(MEIO_ROSTO, MEIO_ROSTO / proporcao); }
  else { const e = escala(largura, altura, rodape); meiaAlta = altura / 2 / e; meio = meiaAlta - rodape / e; }
  camera.left = -meiaAlta * proporcao; camera.right = meiaAlta * proporcao; camera.top = meiaAlta; camera.bottom = -meiaAlta;
  camera.position.set(x, meio, 6); camera.lookAt(x, meio, 0); camera.updateProjectionMatrix();
  return { meio, meiaAlta };
}

/* cada célula é um retângulo do palco com uma figura */
let celulas = [];
function dispor() {
  const w = palco.clientWidth; const aberta = DADOS.pessoas.find((p) => p.id === estado.aberta);
  palco.querySelectorAll('.celula,.marca,.titulo').forEach((n) => n.remove());
  let altura;
  if (!aberta) {
    const colunas = w >= 860 ? 6 : w >= 560 ? 4 : 3; const cw = w / colunas; const ch = Math.max(Math.round(cw * 1.7), 230);
    celulas = DADOS.pessoas.map((p, i) => ({ chave: p.id, x: (i % colunas) * cw, y: Math.floor(i / colunas) * ch, w: cw, h: ch, coluna: i % colunas, pessoa: p, numero: i + 1 }));
    altura = Math.ceil(DADOS.pessoas.length / colunas) * ch;
  } else {
    altura = Math.round(Math.min(Math.max(window.innerHeight * 0.66, 360), 640));
    const chaves = aberta.antes ? [[`${aberta.id}@antes`, 'Antes'], [aberta.id, 'Depois']] : [[aberta.id, null]];
    celulas = chaves.map(([chave, titulo], i) => ({ chave, x: (i * w) / chaves.length, y: 0, w: w / chaves.length, h: altura, coluna: i, titulo }));
  }
  palco.style.height = `${altura}px`; desenhista.setSize(w, altura, false); tela.style.height = `${altura}px`;
  for (const c of celulas) {
    if (c.pessoa) {
      const b = document.createElement('button'); b.className = 'celula'; b.dataset.id = c.pessoa.id;
      Object.assign(b.style, { left: `${c.x}px`, top: `${c.y}px`, width: `${c.w}px`, height: `${c.h}px` });
      const s = document.createElement('span'); const feita = estado.respostas[c.pessoa.id];
      s.textContent = `${feita ? '✓ ' : ''}${c.pessoa.nome}\n${metros(c.pessoa.altura / 1000)}`; b.append(s);
      b.onclick = () => abrirPessoa(c.pessoa.id); palco.append(b);
    }
    if (c.titulo) { const t = document.createElement('div'); t.className = 'titulo'; t.textContent = c.titulo; t.style.left = `${c.x + c.w / 2}px`; palco.append(t); }
    if (estado.regua && !estado.rosto && c.coluna === 0) {
      const rodape = c.pessoa ? NOME_DA_CELULA : FOLGA_DE_BAIXO; const e = escala(c.w, c.h, rodape);
      for (const y of ALTURAS_DA_REGUA.filter((v) => v > 0 && v % 0.5 === 0)) {
        const m = document.createElement('div'); m.className = 'marca'; m.textContent = metros(y); m.style.top = `${c.y + c.h - rodape - y * e}px`; palco.append(m);
      }
    }
  }
  desenhar();
}
function desenhar() {
  const alto = palco.clientHeight;
  desenhista.setScissor(0, 0, palco.clientWidth, alto); desenhista.setViewport(0, 0, palco.clientWidth, alto); desenhista.setClearColor(0xe6eaef); desenhista.clear();
  for (const c of celulas) {
    const f = figuras.get(c.chave); if (!f) continue;
    posar(f); enquadrar(f, c.w, c.h, c.pessoa ? NOME_DA_CELULA : FOLGA_DE_BAIXO);
    const y = alto - c.y - c.h; desenhista.setViewport(c.x, y, c.w, c.h); desenhista.setScissor(c.x, y, c.w, c.h); desenhista.render(f.cena, camera);
  }
}
let antesDe = null;
function andar(agora) {
  const dt = antesDe === null ? 0 : Math.min(0.1, (agora - antesDe) / 1000); antesDe = agora;
  const anda = estado.tocando && DADOS.movimentos[estado.movimento].clipe;
  if (anda) estado.t += dt;
  if (estado.sozinho) { estado.giro = (estado.giro + dt * 40) % 360; $('giro').value = String(Math.round(estado.giro)); }
  if (anda || estado.sozinho) desenhar();
  requestAnimationFrame(andar);
}

/* ---- os botões ---- */
function botao(texto, ligado, fazer, classe) {
  const b = document.createElement('button'); b.textContent = texto; b.setAttribute('aria-pressed', String(ligado)); b.onclick = fazer; if (classe) b.className = classe; return b;
}
const refazer = (id, botoes) => { const n = $(id); n.querySelectorAll('button').forEach((b) => b.remove()); n.append(...botoes); };
const respostaDe = (p) => (estado.respostas[p.id] ??= { versao: p.versao, assuntos: {}, observacao: '' });
const limpar = () => { for (const [id, r] of Object.entries(estado.respostas)) if (!Object.keys(r.assuntos).length && !r.observacao.trim()) delete estado.respostas[id]; };

function mostrar() {
  refazer('movimentos', DADOS.movimentos.map((m, i) => botao(m.titulo, estado.movimento === i, () => { estado.movimento = i; mostrar(); })));
  refazer('ver', [['Corpo inteiro', false], ['Rosto de perto', true]].map(([t, v]) => botao(t, estado.rosto === v, () => { estado.rosto = v; mostrar(); })));
  $('sozinho').setAttribute('aria-pressed', String(estado.sozinho)); $('regua').setAttribute('aria-pressed', String(estado.regua));
  $('tocar').textContent = estado.tocando ? 'Parar o movimento' : 'Tocar o movimento';
  const p = DADOS.pessoas.find((x) => x.id === estado.aberta);
  $('navegar').hidden = !p; $('opiniao').hidden = !p; $('nome').hidden = !p;
  if (p) {
    $('nome').textContent = `${DADOS.pessoas.indexOf(p) + 1} de ${DADOS.pessoas.length}: ${p.nome}, ${metros(p.altura / 1000)}`;
    $('assuntos').replaceChildren(...DADOS.assuntos.map((a) => {
      const linha = document.createElement('div'); linha.className = 'assunto'; linha.dataset.assunto = a; const rotulo = document.createElement('span'); rotulo.textContent = TITULOS[a];
      const nota = (texto, valor, classe) => botao(texto, estado.respostas[p.id]?.assuntos[a] === valor, () => {
        const r = respostaDe(p); if (r.assuntos[a] === valor) delete r.assuntos[a]; else r.assuntos[a] = valor; limpar(); guardar(p.id); mostrar();
      }, classe);
      linha.append(rotulo, nota('Gostei', 'gostei', 'bom'), nota('Não gostei', 'nao-gostei', 'ruim')); return linha;
    }));
    $('observacao').value = estado.respostas[p.id]?.observacao ?? '';
  }
  const n = Object.keys(estado.respostas).length; $('contagem').textContent = `Você já respondeu sobre ${n} de ${DADOS.pessoas.length} pessoas. Não precisa responder sobre todas.`;
  atualizarTexto();
  dispor();
}
function abrirPessoa(id) { estado.aberta = id; mostrar(); if (id) $('navegar').scrollIntoView(); }
const vizinha = (passo) => { const i = DADOS.pessoas.findIndex((p) => p.id === estado.aberta); abrirPessoa(DADOS.pessoas[(i + passo + DADOS.pessoas.length) % DADOS.pessoas.length].id); };
$('voltar').onclick = $('voltar2').onclick = () => abrirPessoa(null);
$('anterior').onclick = () => vizinha(-1);
$('proxima').onclick = $('proxima2').onclick = () => vizinha(1);
$('giro').oninput = (e) => { estado.giro = Number(e.target.value); estado.sozinho = false; $('sozinho').setAttribute('aria-pressed', 'false'); desenhar(); };
$('sozinho').onclick = () => { estado.sozinho = !estado.sozinho; mostrar(); };
$('regua').onclick = () => { estado.regua = !estado.regua; mostrar(); };
$('tocar').onclick = () => { estado.tocando = !estado.tocando; mostrar(); };
$('observacao').oninput = (e) => { const p = DADOS.pessoas.find((x) => x.id === estado.aberta); respostaDe(p).observacao = e.target.value; limpar(); guardar(p.id); $('contagem').textContent = `Você já respondeu sobre ${Object.keys(estado.respostas).length} de ${DADOS.pessoas.length} pessoas. Não precisa responder sobre todas.`; };
$('geral').value = estado.geral;
$('geral').oninput = (e) => { estado.geral = e.target.value; guardar(); };

/* ---- a resposta ---- */
const resposta = () => JSON.stringify({ formato: DADOS.formato, lote: DADOS.lote, movimento: DADOS.movimento, pessoas: estado.respostas, observacao: estado.geral }, null, 1);
function escrever() { const t = $('texto'); t.value = resposta(); t.hidden = false; return t; }
/* o texto à vista acompanha a edição; o que já foi copiado ou baixado fica para trás, e o aviso diz */
function atualizarTexto() {
  const t = $('texto'); if (t.hidden || t.value === resposta()) return;
  t.value = resposta(); $('aviso').textContent = 'A resposta mudou. Copie ou baixe de novo.';
}
window.addEventListener('storage', (e) => { if (e.key !== CHAVE) return; Object.assign(estado, guardado()); $('geral').value = estado.geral; if (pronto) mostrar(); });
$('baixar').onclick = () => {
  const t = escrever(); const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([t.value], { type: 'application/json' })); a.download = `resposta-do-lote-${DADOS.lote}.json`; document.body.append(a); a.click(); a.remove();
  $('aviso').textContent = 'Arquivo baixado. Se o seu aparelho não baixou, use Copiar resposta.';
};
$('copiar').onclick = async () => {
  const t = escrever(); let foi = false;
  try { await navigator.clipboard.writeText(t.value); foi = true; } catch { t.select(); foi = document.execCommand('copy'); }
  $('aviso').textContent = foi ? 'Copiado. Agora é só colar na conversa.' : 'Não consegui copiar sozinho. Selecione o texto abaixo e copie.';
};

let pronto = false;
window.addEventListener('resize', () => { if (pronto) dispor(); });
(async () => {
  clipes = (await abrir(DADOS.portador)).animations;
  for (const p of DADOS.pessoas) { await figura(p.id, p.glb); if (p.antes) await figura(`${p.id}@antes`, p.antes.glb); }
  pronto = true; mostrar(); document.body.dataset.pronto = 'sim'; requestAnimationFrame(andar);
})();
