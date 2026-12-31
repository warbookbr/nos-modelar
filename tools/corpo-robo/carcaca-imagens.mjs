/* carcaca-imagens.mjs — as vistas das carcaças: a folha de trabalho com cor e, para o júri, em cor neutra na luz de estúdio, com a silhueta preta pequena. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { lerClipe, prepararEsqueleto } from '../../modulos/movimento/src/cinematica.js';
import { corpo, ESQUELETO_DO_CORPO } from '../../procedural/familias/corpo/corpo.js';
import { deformar, lerClipeDoCorpo } from '../../procedural/familias/corpo/medidas.js';
import { normaisDoRepouso, normaisPostas } from '../../procedural/familias/corpo/desenho.js';
import { POSES_DO_EXAME, posturaDaPose } from '../../procedural/familias/corpo/poses-do-exame.js';
import { clipesDoCorpo } from '../corpo/biblioteca.mjs';
import { Quadro } from '../modelar/imagem-de-medida.mjs';
import { pngInteiro } from '../../modulos/textura/src/png.js';
import { desenhar } from '../../procedural/familias/corpo/desenho.js';
import { desenharNoEstudio } from '../../procedural/familias/corpo/luz-de-estudio.js';
import { blocosDaCarcaca } from '../../procedural/familias/corpo-robo/carcaca.js';
import { DESENHOS } from '../../procedural/familias/corpo-robo/carcaca-desenhos.js';
import { montarRobo } from '../../procedural/familias/corpo-robo/robo.js';
import { carregarFicha, malhaPosta } from './postura.mjs';

const imagem = (largura, altura) => ({ largura, altura, rgba: new Uint8ClampedArray(largura * altura * 4).fill(255) });
export const vestir = (robo, desenho) => ({ ...robo, blocos: blocosDaCarcaca(robo.ficha, robo.motores, DESENHOS[desenho]) });
export const gravar = (arquivo, bytes) => { mkdirSync(dirname(arquivo), { recursive: true }); writeFileSync(arquivo, bytes); console.log(`${arquivo}: ${bytes.length} bytes`); };
const rad = (g) => (g * Math.PI) / 180;
export function posta(robo, id = 'parado', t = 0) {
  const prep = prepararEsqueleto(robo.motores), clipe = robo.movimentos.find((m) => m.id === id).clipe;
  return malhaPosta(robo, prep, lerClipe(prep, clipe).postura(t * clipe.duracao));
}
const celula = (img, x, y, w, h, m, rumo, extra = {}) => desenharNoEstudio(img, x, y, w, h, { ...m, alvo: [0, 650, 0], rumo: rad(rumo), meiaAltura: 690, ...extra });

export function ver(pasta, quais = []) {
  const nomes = quais.length ? quais : Object.keys(DESENHOS), base = montarRobo(carregarFicha('primeiro'));
  const robos = nomes.map((d) => vestir(base, d)), w = 380, h = 620, rumos = [0, 90, -35, 180];
  const neutra = imagem(w * (rumos.length + 1) + 200, h * robos.length), cor = imagem(w * (rumos.length + 1), h * robos.length);
  robos.forEach((robo, linha) => {
    const parado = posta(robo), andando = posta(robo, 'andar', 0.05);
    const vistas = [...rumos.map((r) => [parado, r]), [andando, 90]];
    vistas.forEach(([m, r], i) => celula(neutra, i * w, linha * h, w, h, m, r));
    celula(neutra, vistas.length * w, linha * h, 200, h, parado, -35, { silhueta: true, meiaAltura: 2300 });
    /* a folha com cor: o mesmo desenho, peça a peça, na luz de lado */
    const COR = { carcaca: 1, motor: 0.36, sola: 0.2 };
    vistas.forEach(([m, r], i) => colorido(cor, i * w, linha * h, w, h, robo, m, rad(r), COR));
  });
  gravar(join(pasta, 'neutra.png'), pngInteiro(neutra));
  gravar(join(pasta, 'cor.png'), pngInteiro(cor));
}

/* desenha a luz de lado e escurece cada ponto pelo tom da peça que está na frente: uma máscara por tom, desenhada com a mesma câmera */
function colorido(img, x0, y0, w, h, robo, m, rumo, tons) {
  const cam = { alvo: [0, 650, 0], rumo, meiaAltura: 690 };
  desenhar(img, x0, y0, w, h, { ...m, ...cam });
  const tomDaFace = robo.blocos.flatMap((q) => q.faces.map(() => tons[q.cor]));
  const dir = [Math.sin(rumo), 0, Math.cos(rumo)], olho = cam.alvo.map((a, e) => a + 7000 * dir[e]), rt = [Math.cos(rumo), 0, -Math.sin(rumo)];
  const f = ((h / 2) * 7000) / cam.meiaAltura, z = new Float64Array(w * h).fill(Infinity), t = new Float64Array(w * h).fill(1);
  const P = m.V.map((p) => { const d = [p[0] - olho[0], p[1] - olho[1], p[2] - olho[2]], zc = -(d[0] * dir[0] + d[2] * dir[2]); return [w / 2 + (f * (d[0] * rt[0] + d[2] * rt[2])) / zc, h / 2 - (f * d[1]) / zc, zc]; });
  m.faces.forEach((fc, i) => {
    const [a, b, c] = fc.map((v) => P[v]), ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(ar) < 1e-9) return;
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); y += 1) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); x += 1) {
      const px = x + 0.5, py = y + 0.5, b0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / ar, b1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / ar, b2 = 1 - b0 - b1;
      if (b0 < -1e-6 || b1 < -1e-6 || b2 < -1e-6) continue;
      const zc = b0 * a[2] + b1 * b[2] + b2 * c[2]; if (zc < z[y * w + x]) { z[y * w + x] = zc; t[y * w + x] = tomDaFace[i]; }
    }
  });
  for (let y = 2; y < h; y += 1) for (let x = 2; x < w; x += 1) { const o = ((y0 + y) * img.largura + x0 + x) * 4; for (let e = 0; e < 3; e += 1) img.rgba[o + e] *= t[y * w + x]; }
}

/* ---- o júri cego ---- */
const LETRAS = [...'PQRS'], VAO = 3, PONTA = 70;
export const PARADOS = [0, 45, 90, 180, -135];

/* o corpo humano em partes rígidas, o caso plantado, posto na altura do robô: `qual` é 'parado', 'andar' ou 'agachar' */
function manequim(altura) {
  const malha = corpo({ corpo: 'neutro', nivel: 0, detalhe: 'perto' }), prep = prepararEsqueleto(ESQUELETO_DO_CORPO), normais = normaisDoRepouso(malha);
  const k = altura / Math.max(...malha.vertices.map((v) => v[1]));
  const andar = clipesDoCorpo().find((r) => r.clipe.id === 'andar-vivo').clipe;
  return (qual) => {
    const postura = qual === 'andar' ? lerClipeDoCorpo(prep, andar).postura(0) : posturaDaPose(prep, POSES_DO_EXAME[qual === 'agachar' ? 'agachado' : 'em-pe']);
    let V = deformar(malha, prep, postura), N = normaisPostas(malha, normais, prep, postura);
    /* centrado em x e z, com o ponto mais baixo no chão */
    const meio = [0, 2].map((e) => (Math.min(...V.map((v) => v[e])) + Math.max(...V.map((v) => v[e]))) / 2), chao = Math.min(...V.map((v) => v[1]));
    V = V.map(([x, y, z]) => [(x - meio[0]) * k, (y - chao) * k, (z - meio[1]) * k]);
    return { V, faces: malha.faces, N };
  };
}
const doRobo = (robo) => (qual) => posta(robo, ...{ parado: ['parado', 0], andar: ['andar', 0.05], agachar: ['agachar', 0.5] }[qual]);

/* cada figura: a altura da linha e as células [largura, postura, rumo, resto] */
const FIGURAS = {
  '01': [640, PARADOS.map((r) => [380, 'parado', r, {}])],
  '02': [640, [[480, 'andar', 90, {}], [480, 'andar', 40, {}], [640, 'agachar', 90, { alvo: [0, 650, 190] }], [640, 'agachar', 40, { alvo: [0, 650, 150] }]]],
  '03': [200, [0, -35, 90].map((r) => [140, 'parado', r, { silhueta: true, meiaAltura: 850 }])],
};

/** Grava `<pasta>/ordem1` a `ordem3`, sem nenhum corpo com a mesma letra em duas, e a chave em `<pasta>.chave.json`, fora delas. */
export function juri(pasta, { semente = 'robo-fatia-3' } = {}) {
  const base = montarRobo(carregarFicha('primeiro'));
  const corpos = [
    ...[['A-conchas', 'A'], ['B-estrutura', 'B'], ['C-facetas', 'C']].map(([nome, d]) => ({ nome, pose: doRobo(vestir(base, d)) })),
    { nome: 'manequim', pose: manequim(base.ficha.altura) },
  ];
  /* a ordem sai da semente; as outras duas são a roda dela, e nenhum corpo repete o lugar */
  const marca = (c) => createHash('sha256').update(`${semente} ${c.nome}`).digest('hex');
  const primeira = [...corpos].sort((a, b) => marca(a).localeCompare(marca(b)));
  const ordens = [0, 1, 2].map((k) => primeira.map((_, i) => primeira[(i + k) % primeira.length]));
  const postas = new Map(corpos.map((c) => [c, Object.fromEntries(['parado', 'andar', 'agachar'].map((q) => [q, c.pose(q)]))]));
  for (const [nome, [h, celulas]] of Object.entries(FIGURAS)) {
    const largura = celulas.reduce((s, [w]) => s + w + VAO, 0);
    const linhas = new Map(corpos.map((c) => {
      const img = imagem(largura, h); let x = 0;
      for (const [w, qual, rumo, resto] of celulas) { celula(img, x, 0, w, h, postas.get(c)[qual], rumo, resto); x += w + VAO; }
      return [c, img.rgba];
    }));
    ordens.forEach((ordem, o) => {
      const q = new Quadro(PONTA + largura, (h + VAO) * ordem.length, [255, 255, 255]);
      ordem.forEach((c, i) => {
        const y = i * (h + VAO), de = linhas.get(c);
        for (let k = 0; k < h; k += 1) q.d.set(de.subarray(k * largura * 4, (k + 1) * largura * 4), ((y + k) * (PONTA + largura) + PONTA) * 4);
        q.texto(15, y + ((h - 56) >> 1), LETRAS[i], { escala: 8 });
      });
      gravar(join(pasta, `ordem${o + 1}`, `fig-${nome}.png`), pngInteiro({ largura: PONTA + largura, altura: q.H, rgba: q.d }));
    });
  }
  const chave = Object.fromEntries(ordens.map((ordem, o) => [`ordem${o + 1}`, Object.fromEntries(ordem.map((c, i) => [LETRAS[i], c.nome]))]));
  gravar(`${pasta}.chave.json`, Buffer.from(`${JSON.stringify({ semente, ...chave }, null, 2)}\n`));
  return chave;
}
