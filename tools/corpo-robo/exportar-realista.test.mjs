/* O robô realista no arquivo de jogo: os seis materiais do estúdio, com o mesmo metal, aspereza e luz, e cada osso no lugar.
 * ---
 * defeito: material do realista reduzido aos três dos blocos, ou exportado com cor, metal, aspereza ou luz diferente da do estúdio
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide, em que o arquivo perdia os materiais por peça
 * prova: tools/corpo-robo/exportar-realista.test.mjs, o robô em blocos como defeito, com três materiais
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerGlb } from '../../modulos/exportador-gltf/src/glb.js';
import { MATERIAIS } from '../../procedural/familias/corpo-robo/realista-arranjo.js';
import { montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { conferirArquivo, exportarRobo, roboDoJogo } from './exportar.mjs';

const ficha = JSON.parse(readFileSync(new URL('../../procedural/familias/corpo-robo/fichas/realista.json', import.meta.url), 'utf8'));
const materiaisDe = (robo) => lerGlb(Uint8Array.from(exportarRobo({ ...robo, movimentos: robo.movimentos.slice(0, 1) }).bytes)).json.materials;

describe('o realista no arquivo de jogo', () => {
  it('leva os seis materiais com o metal, a aspereza e a luz do estúdio, e os blocos seguem com três', () => {
    const saidos = materiaisDe(montarRealista(ficha));
    expect(saidos).toHaveLength(6);
    for (const [nome, m] of Object.entries(MATERIAIS)) {
      const s = saidos.find((x) => x.name === nome);
      expect(s, nome).toBeDefined();
      expect(s.pbrMetallicRoughness.metallicFactor, nome).toBeCloseTo(m.metal, 3);
      expect(s.pbrMetallicRoughness.roughnessFactor, nome).toBeCloseTo(m.aspereza, 3);
      expect(Boolean(s.emissiveFactor?.some((v) => v > 0)), nome).toBe(m.luz > 0);
      expect(s.extensions?.KHR_materials_emissive_strength?.emissiveStrength ?? 0, nome).toBeCloseTo(m.luz > 1 ? m.luz : 0, 3);
    }
    expect(materiaisDe(roboDoJogo())).toHaveLength(3);
  });

  it('cada osso, com os dos dedos, fica no lugar no clipe de pegar', () => {
    const so = { ...montarRealista(ficha) };
    so.movimentos = so.movimentos.filter((m) => m.id === 'pegar');
    expect(conferirArquivo(exportarRobo(so).bytes, so).recusas).toEqual([]);
  });
});
