#!/usr/bin/env node
/* lugares.mjs — a folha com os três corpos de prova gravados e os lugares marcados com nome. Sai em `tmp/contrato/lugares.html`. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { arredondar } from '../../procedural/humanoide/contas.js';
import { perguntarLugar } from '../../procedural/humanoide/lugar.js';
import { validarSuperficie } from '../../procedural/humanoide/superficie.js';
import { menorVao } from '../../procedural/humanoide/vao.js';
import { montarPagina } from './pagina.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const FIXTURES = join(REPO, 'tools/fixtures/humanoide');
const ler = (n) => JSON.parse(readFileSync(join(FIXTURES, n), 'utf8'));
export const CORPOS_DA_FOLHA = Object.freeze([['corpo-090', 'Estreito (0,90)'], ['corpo-100', 'Do meio (1,00)'], ['corpo-115', 'Largo (1,15)']]);

const VAOS = [['Cava (braço até o tronco)', 'braco.E'], ['Entre as pernas (coxa até coxa)', 'coxa.E']];
/** Cada corpo gravado com a resposta dele a cada lugar publicado; a folha só lê os formatos. */
export function dadosDaFolha() {
  const esqueleto = ler('esqueleto.json');
  return CORPOS_DA_FOLHA.map(([id, titulo]) => {
    const s = validarSuperficie(ler(`${id}.json`), esqueleto);
    return {
      id, titulo, vertices: s.vertices, faces: s.faces, normais: s.normais, zonas: s.zonas,
      vaos: VAOS.map(([nome, entre]) => { const v = menorVao(s, esqueleto, { entre }); return { nome, mm: v && arredondar(v.mm, 0), ponto: v && v.ponto.map((x) => arredondar(x, 1)) }; }),
      lugares: s.lugares.map((q) => { const r = perguntarLugar(s, esqueleto, q.nome); return { nome: q.nome, ponto: r.ponto.map((x) => arredondar(x, 1)), normal: r.normal.map((x) => arredondar(x, 3)), osso: r.osso }; }),
    };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  montarPagina('lugares', { corpos: dadosDaFolha() }).then((html) => {
    const saida = join(REPO, 'tmp/contrato/lugares.html'); mkdirSync(dirname(saida), { recursive: true }); writeFileSync(saida, html);
    console.log(`${saida} (${(Buffer.byteLength(html) / 1e6).toFixed(2)} MB)`);
  }, (e) => { console.error(e.message); process.exitCode = 1; });
}
