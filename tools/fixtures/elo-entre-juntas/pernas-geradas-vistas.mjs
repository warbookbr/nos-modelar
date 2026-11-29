#!/usr/bin/env node
/* pernas-geradas-vistas.mjs — a bacia e as duas pernas geradas dos encaixes do esqueleto (`montagem-gerada.json`), com o resto do esqueleto de bolas e bastões (tronco, pescoço, cabeça, braços e pés),
 * em pé e sentado, de frente, de lado e de cima, e a variante de pernas longas ao lado, numa imagem só. Cada linha é uma vista (frente, lado, cima) e cada coluna uma pose de uma variante (a base em pé e sentada,
 * depois as pernas longas em pé e sentadas); todas as colunas de uma linha têm o mesmo quadro e a mesma escala, fixados por oito marcas da cor do fundo nos cantos de uma caixa comum. A perna sentada é a
 * da conta de pose única (`posarMontagem`) com os ângulos da pose "sentado"; o corpo todo baixa a coxa, que é o deslocamento da raiz da pose na base e, na variante (que não declara a pose com deslocamento),
 * o mesmo cálculo, para a comparação não mostrar uma bacia no ar.
 * Uso: node tools/fixtures/elo-entre-juntas/pernas-geradas-vistas.mjs [arquivo de saída]. Sem navegador: a imagem é a de trabalho de `vista-rapida.mjs`. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FUNDO_DO_PAINEL, imagem, paraPng } from '../../modelar/leitura-por-regioes.mjs';
import { rasterSombreado } from '../../modelar/vista-rapida.mjs';
import { gerarEsqueleto } from '../../modelar/esqueleto.mjs';
import { elementosDaPose } from '../../../src/autoria/esqueleto-de-bolas.js';
import { resolverPortasDeMontagem } from '../../../src/autoria/interfaces-montagem.js';
import { posarMontagem } from '../../../src/autoria/pose-de-montagem.js';
import { cilindro, esfera } from './perna-estreita-contra-esqueleto-vistas.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
export const SAIDA_PADRAO = resolve(AQUI, '../../../docs/modelar/banco-de-provas/robo-humanoide-2026-11-14/pernas-geradas-do-esqueleto.png');
const BASE = resolve(AQUI, '../../../procedural/pecas/esqueleto-humanoide/proporcoes.json');
const LONGAS = resolve(AQUI, '../../../procedural/pecas/esqueleto-humanoide/variantes/pernas-longas/proporcoes.json');
const VISTAS = [['frente', [0, 0, 1]], ['lado', [1, 0, 0]], ['cima', [0, 1, 0]]];
const LARGURA = 300;
const SEPARADOR = 6;
const COR_DA_PECA = { carcaca: '#5f7387', saida: '#a9b4be', elo: '#2a9d8f' };
/* o que as pernas geradas substituem no esqueleto de bolas: a bola de cada junta com atuador e os bastões do joelho e do tornozelo (o da bacia ao quadril fica) */
const SUBSTITUIDOS = new Set(['bola-quadril-direito', 'bola-quadril-esquerdo', 'bola-joelho-direito', 'bola-joelho-esquerdo', 'bola-tornozelo-direito', 'bola-tornozelo-esquerdo',
  'bastao-joelho-direito', 'bastao-joelho-esquerdo', 'bastao-tornozelo-direito', 'bastao-tornozelo-esquerdo']);
const matVec = (m, v) => m.map((l) => l[0] * v[0] + l[1] * v[1] + l[2] * v[2]);

/** Os dados de uma variante: o esqueleto, a montagem gerada e as juntas das pernas (eixo e centro no mundo, em metro, e o que cada uma move). */
function variante(caminho) {
  const { arvore, montagem } = gerarEsqueleto(caminho);
  const portas = resolverPortasDeMontagem(montagem.resolvida.instancias.map((i) => ({ id: i.id, neutro: i.definicao.neutro, escala: 1, rotacao: i.poseMundo.rotacao, deslocamento: i.poseMundo.deslocamento })));
  const juntas = montagem.arquivo.juntas.map((j) => { const p = portas.get(`${j.carcaca}.eixo`); return { id: j.id, tipo: 'revolucao', eixo: p.eixo, centro: p.centro, moveis: j.moveis }; });
  const coxa = arvore.juntas.find((j) => j.id === 'joelho-direito').comprimento;
  const sentado = arvore.poses.find((p) => p.nome === 'sentado');
  return { arvore, montagem, juntas, sentado, baixa: sentado.deslocamentoDaRaiz ?? [0, -coxa, 0] };
}

function facesDasPernas(v, sentado) {
  const valores = sentado ? Object.fromEntries(v.juntas.map((j) => [j.id, ((v.sentado.angulos[j.id] ?? 0) * Math.PI) / 180])) : {};
  const resolvida = posarMontagem(v.montagem.resolvida, v.juntas, valores);
  const desloca = sentado ? v.baixa : [0, 0, 0];
  const faces = [];
  for (const i of resolvida.instancias) {
    const { rotacao, deslocamento } = i.poseMundo; const neutro = i.definicao.neutro;
    const papel = i.id.split('-')[0];
    for (const f of neutro.F.values()) faces.push({ pts: f.vs.map((id) => matVec(rotacao, neutro.V.get(id)).map((c, k) => (c + deslocamento[k]) * 1000 + desloca[k])), parte: i.id, cor: COR_DA_PECA[papel] });
  }
  return faces;
}

function facesDoResto(v, sentado) {
  const faces = [];
  for (const e of elementosDaPose(v.arvore, sentado ? v.sentado.angulos : {}, sentado ? v.baixa : undefined)) {
    if (SUBSTITUIDOS.has(e.id)) continue;
    if (e.tipo === 'bola') faces.push(...esfera(e.a, e.raio, e.id, '#e8731c'));
    else faces.push(...cilindro(e.a, e.b, e.raio, e.id, '#8d9196'));
  }
  return faces;
}

/** Os quadros (variante e pose) e a imagem toda; devolve o PNG e o tamanho. */
export function gerarImagem() {
  const variantes = [variante(BASE), variante(LONGAS)];
  const quadros = variantes.flatMap((v) => [false, true].map((sentado) => [...facesDasPernas(v, sentado), ...facesDoResto(v, sentado)]));
  const min = [Infinity, Infinity, Infinity]; const max = [-Infinity, -Infinity, -Infinity];
  for (const q of quadros) for (const f of q) for (const p of f.pts) p.forEach((c, k) => { min[k] = Math.min(min[k], c); max[k] = Math.max(max[k], c); });
  const marcas = [];
  for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) marcas.push({ pts: [[x, y, z], [x + 0.01, y, z], [x, y + 0.01, z]], parte: 'marca', cor: FUNDO_DO_PAINEL });
  const linhas = VISTAS.map(([, direcao]) => quadros.map((q) => rasterSombreado([...q, ...marcas], { direcao, largura: LARGURA, margem: 0.02 }).imagem));
  const alturas = linhas.map((l) => l[0].altura);
  linhas.forEach((l, n) => l.forEach((q, c) => { if (q.altura !== alturas[n] || q.largura !== LARGURA) throw new Error(`o quadro ${c} da vista ${VISTAS[n][0]} saiu com ${q.largura}x${q.altura}, e o primeiro com ${LARGURA}x${alturas[n]}: as marcas do quadro não o fixaram`); }));
  const folga = (c) => (c === 2 ? 3 * SEPARADOR : SEPARADOR);
  const colunasX = quadros.map((_, c) => quadros.slice(0, c).reduce((x, __, k) => x + LARGURA + folga(k + 1), 0));
  const largura = colunasX.at(-1) + LARGURA; const altura = alturas.reduce((a, h) => a + h + SEPARADOR, -SEPARADOR);
  const tela = imagem(largura, altura, [60, 60, 60]);
  let y0 = 0;
  linhas.forEach((l, n) => {
    l.forEach((q, c) => { for (let y = 0; y < q.altura; y += 1) tela.dados.set(q.dados.subarray(y * q.largura * 3, (y + 1) * q.largura * 3), ((y0 + y) * largura + colunasX[c]) * 3); });
    y0 += alturas[n] + SEPARADOR;
  });
  return { png: paraPng(tela), largura, altura };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const saida = process.argv[2] ? resolve(process.argv[2]) : SAIDA_PADRAO;
  mkdirSync(dirname(saida), { recursive: true });
  const { png, largura, altura } = gerarImagem(); writeFileSync(saida, png); console.log(`${saida} (${largura}x${altura})`);
}
