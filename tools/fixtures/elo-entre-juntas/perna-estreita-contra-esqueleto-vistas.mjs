#!/usr/bin/env node
/* perna-estreita-contra-esqueleto-vistas.mjs — a perna estreita e as bolas e bastões do esqueleto humanoide, na pose zero e na pose "sentado", lado a lado, vistos de fora (de +x, o
 * quadril da perna direita) numa imagem só. Em cada pose, a coluna da esquerda é a perna estreita (as oito peças, na pose de `resolvidaNaPose`) e a da direita as bolas e bastões da
 * perna direita do esqueleto (`elementosDaPose`), os dois no mesmo quadro e na mesma escala, com o quadril no mesmo lugar: o esqueleto sai sem o deslocamento da raiz da pose sentado,
 * que baixa o corpo todo, porque a perna não tem corpo que baixar. O quadro é o mesmo nas quatro imagens, fixado por quatro marcas da cor do fundo.
 * Uso: node tools/fixtures/elo-entre-juntas/perna-estreita-contra-esqueleto-vistas.mjs [arquivo de saída]. Sem navegador: a imagem é a de trabalho de `vista-rapida.mjs`. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FUNDO_DO_PAINEL, imagem, paraPng } from '../../modelar/leitura-por-regioes.mjs';
import { rasterSombreado } from '../../modelar/vista-rapida.mjs';
import { elementosDaPose } from '../../../src/autoria/esqueleto-de-bolas.js';
import esqueleto from '../../../procedural/pecas/esqueleto-humanoide/esqueleto.json' with { type: 'json' };
import { resolvidaNaPose } from './perna-de-prova.mjs';
import { resolverPernaEstreita } from './perna-estreita.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
export const SAIDA_PADRAO = resolve(AQUI, '../../../docs/modelar/banco-de-provas/robo-humanoide-2026-11-14/perna-estreita-contra-esqueleto.png');
const CORES = { carcacaQuadril: '#5f7387', carcacaJoelho: '#5f7387', carcacaTornozelo: '#5f7387', saidaQuadril: '#a9b4be', saidaJoelho: '#a9b4be', saidaTornozelo: '#a9b4be', coxa: '#e2641e', canela: '#e2a21e' };
const DIRECAO = [1, 0, 0];
/* o quadro em y e z (mm, no referencial do esqueleto), com folga para o pé e para o joelho à frente */
const QUADRO = { y: [-60, 1060], z: [-260, 760] };
const NO_DA_PERNA = new Set(['quadril-direito', 'joelho-direito', 'tornozelo-direito', 'ponta-do-pe-direito']);
const matVec = (m, v) => m.map((l) => l[0] * v[0] + l[1] * v[1] + l[2] * v[2]);
const soma = (a, b) => a.map((v, i) => v + b[i]);
const menos = (a, b) => a.map((v, i) => v - b[i]);
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const n = Math.hypot(...a); return a.map((v) => v / n); };

const marcas = () => [[QUADRO.y[0], QUADRO.z[0]], [QUADRO.y[1], QUADRO.z[0]], [QUADRO.y[1], QUADRO.z[1]], [QUADRO.y[0], QUADRO.z[1]]].map(([y, z]) => (
  { pts: [[100, y, z], [100.01, y, z], [100, y + 0.01, z]], parte: 'marca', cor: FUNDO_DO_PAINEL }));

function facesDaPerna(resolvida, paraEsq) {
  const faces = [];
  for (const i of resolvida.instancias) {
    const { rotacao, deslocamento } = i.poseMundo; const neutro = i.definicao.neutro;
    for (const f of neutro.F.values()) faces.push({ pts: f.vs.map((v) => paraEsq.aplicar(matVec(rotacao, neutro.V.get(v)).map((c, k) => (c + deslocamento[k]) * 1000))), parte: i.id, cor: CORES[i.id] });
  }
  return faces;
}

export function esfera(centro, raio, parte, cor, aneis = 14, lados = 24) {
  const ponto = (a, l) => soma(centro, [raio * Math.sin(a) * Math.cos(l), raio * Math.cos(a), raio * Math.sin(a) * Math.sin(l)]);
  const faces = [];
  for (let i = 0; i < aneis; i += 1) for (let j = 0; j < lados; j += 1) {
    const [a0, a1, l0, l1] = [(i * Math.PI) / aneis, ((i + 1) * Math.PI) / aneis, (j * 2 * Math.PI) / lados, ((j + 1) * 2 * Math.PI) / lados];
    faces.push({ pts: [ponto(a0, l0), ponto(a1, l0), ponto(a1, l1), ponto(a0, l1)], parte, cor });
  }
  return faces;
}
export function cilindro(a, b, raio, parte, cor, lados = 20) {
  const eixo = unit(menos(b, a)); const ref = Math.abs(eixo[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = unit(cruz(eixo, ref)); const v = cruz(eixo, u);
  const anel = (c, k) => soma(c, soma(u.map((x) => x * raio * Math.cos(k)), v.map((x) => x * raio * Math.sin(k))));
  const faces = [];
  for (let j = 0; j < lados; j += 1) { const [k0, k1] = [(j * 2 * Math.PI) / lados, ((j + 1) * 2 * Math.PI) / lados]; faces.push({ pts: [anel(a, k0), anel(b, k0), anel(b, k1), anel(a, k1)], parte, cor }); }
  return faces;
}

/** As bolas e bastões da perna direita do esqueleto na pose (ângulos em graus por id de junta), sem o deslocamento da raiz. */
function facesDoEsqueleto(angulos) {
  const faces = [];
  for (const e of elementosDaPose(esqueleto, angulos)) {
    if (!e.nos.every((n) => NO_DA_PERNA.has(n) || n === esqueleto.juntas.find((j) => j.id === 'quadril-direito').pai)) continue;
    if (e.tipo === 'bola') faces.push(...esfera(e.a, e.raio, e.id, '#e8731c'));
    else faces.push(...cilindro(e.a, e.b, e.raio, e.id, '#8d9196'));
  }
  return faces;
}

const POSES = [['pose zero', {}], ['pose sentado', esqueleto.poses.find((p) => p.nome === 'sentado').angulos]];
const paraPerna = (angulos) => ({ quadril: angulos['quadril-direito'] ?? 0, joelho: angulos['joelho-direito'] ?? 0, tornozelo: angulos['tornozelo-direito'] ?? 0 });

/** Os quatro quadros (zero e sentado, perna e esqueleto) lado a lado numa imagem; devolve o PNG e as larguras. */
export function gerarImagem() {
  const { resolvida, portas, paraEsqueleto, problemas } = resolverPernaEstreita();
  if (problemas.length) throw new Error(`a perna estreita não montou: ${JSON.stringify(problemas)}`);
  const quadros = [];
  for (const [, angulos] of POSES) {
    quadros.push(rasterSombreado([...facesDaPerna(resolvidaNaPose(resolvida, portas, paraPerna(angulos)), paraEsqueleto), ...marcas()], { direcao: DIRECAO, largura: 520, margem: 0 }).imagem);
    quadros.push(rasterSombreado([...facesDoEsqueleto(angulos), ...marcas()], { direcao: DIRECAO, largura: 520, margem: 0 }).imagem);
  }
  const SEPARADOR = 6; const altura = quadros[0].altura; const largura = quadros.length * quadros[0].largura + (quadros.length - 1) * SEPARADOR;
  const tela = imagem(largura, altura, [60, 60, 60]);
  quadros.forEach((q, n) => {
    if (q.altura !== altura || q.largura !== quadros[0].largura) throw new Error(`o quadro ${n} saiu com ${q.largura}x${q.altura}, e o primeiro com ${quadros[0].largura}x${altura}: as marcas do quadro não o fixaram`);
    const x0 = n * (q.largura + SEPARADOR);
    for (let y = 0; y < altura; y += 1) tela.dados.set(q.dados.subarray(y * q.largura * 3, (y + 1) * q.largura * 3), (y * largura + x0) * 3);
  });
  return { png: paraPng(tela), largura, altura };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const saida = process.argv[2] ? resolve(process.argv[2]) : SAIDA_PADRAO;
  mkdirSync(dirname(saida), { recursive: true });
  const { png, largura, altura } = gerarImagem(); writeFileSync(saida, png); console.log(`${saida} (${largura}x${altura})`);
}
