/* As compleições da base 2 não mudam faces e não atravessam a pele em repouso, nas três versões.
 * ---
 * defeito: compleição que atravessa a pele em repouso ou que mexe em faces ou em peso fora do pescoço
 * escopo: [procedural/familias/corpo/base-2/]
 * camada: lento
 * teto: 20
 * origem: plano de corpo por nível, fatia 10, as compleições como deslocamento da mesma malha, 2026-12-29
 * prova: procedural/familias/corpo/base-2-compleicoes.test.mjs, caso "acusa a coxa que entra na outra"
 * --- */
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { ARQUIVO_DAS_COMPLEICOES, dadosDaBase2, lerBase2 } from '../../../tools/corpo/base-2.mjs';
import { facesCruzadas } from './medidas.js';
import { decodificar } from './base-2/codec.js';
import { comCompleicao, decodificarCampos } from './base-2/compleicoes.js';

const campos = decodificarCampos(brotliDecompressSync(readFileSync(ARQUIVO_DAS_COMPLEICOES)));
const alta = decodificar(dadosDaBase2('base2-alto'));
const pesosDe = (m) => m.pesos.map((w) => JSON.stringify([...w]));

describe('a forma das compleições da base 2', () => {
  it.each(['alto', 'medio', 'leve'])('a %s nas compleições muda a forma e nada mais, sem face atravessada', (v) => {
    const medio = lerBase2(`base2-${v}`).malha, dosMedio = pesosDe(medio), faces = JSON.stringify(medio.faces);
    for (const c of ['magro', 'forte', 'pesado', 'gordura=0.5,musculo=0.5']) {
      const { malha } = lerBase2(`base2-${v}:${c}`);
      expect(malha.vertices).not.toEqual(medio.vertices);
      expect(JSON.stringify(malha.faces)).toBe(faces);
      /* com gordura, só o peso da frente do pescoço muda */
      const mudados = pesosDe(malha).flatMap((w, i) => (w === dosMedio[i] ? [] : [i]));
      if (c === 'magro' || c === 'forte' || c.startsWith('gordura=-')) expect(mudados).toHaveLength(0);
      for (const i of mudados) expect([...malha.pesos[i].keys()].every((o) => o === 'pescoco' || o === 'cabeca')).toBe(true);
      expect(facesCruzadas(malha.vertices, malha.faces)).toHaveLength(0);
    }
  });

  it('os cantos do plano não atravessam a alta', () => {
    for (const c of ['gordura=1,musculo=1', 'gordura=-1,musculo=1']) { const { malha } = lerBase2(`base2-alto:${c}`); expect(facesCruzadas(malha.vertices, malha.faces)).toHaveLength(0); }
  });

  it('acusa a coxa que entra na outra', () => {
    const plantado = { ...campos, pesado: campos.pesado.map((d, v) => { const [x, y] = alta.vertices[v]; return x > 0 && y > 600 && y < 800 && x < 200 ? [d[0] - 70, d[1], d[2] + 3] : d; }) };
    const malha = comCompleicao('alto', alta, alta, plantado, { gordura: 1, musculo: 0 });
    expect(facesCruzadas(malha.vertices, malha.faces).length).toBeGreaterThan(0);
  });
});
