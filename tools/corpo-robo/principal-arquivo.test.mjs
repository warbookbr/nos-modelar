/* O nível principal no arquivo de jogo: dentro dos tetos do plano, numa malha, com os 56 ossos e os oito clipes e cada osso no lugar ao pegar. Os dedos na caixa ficam em `principal-maos.test.mjs`; o peso, a palma e o medidor, nos arquivos de medidas.
 * ---
 * defeito: arquivo acima do teto de triângulos, vértices, materiais ou malhas; osso fora do lugar; folga de motor diferente da do realista
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: tools/corpo-robo/principal-arquivo.test.mjs, caso "um dedo 10 mm fora do lugar é recusado"
 * --- */
import { describe, expect, it } from 'vitest';
import { TETOS_DOS_NIVEIS, montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { conferirArquivo, contagens, exportarRobo } from './exportar.mjs';
import { compararFolgas, folgasDasFaces } from './niveis.mjs';
import { carregarFicha } from './postura.mjs';

const robo = montarNivel(carregarFicha('realista'), 'principal');
const pegar = robo.movimentos.find((m) => m.id === 'pegar');

describe('o nível principal no arquivo de jogo', () => {
  it('cabe nos tetos, numa malha, com os 56 ossos e os oito clipes', () => {
    const medida = contagens(exportarRobo(robo).bytes);
    for (const [k, teto] of Object.entries(TETOS_DOS_NIVEIS.principal)) expect(medida[k], k).toBeLessThanOrEqual(teto);
    expect(medida).toMatchObject({ ossos: 56, clipes: 8, malhas: 1 });
  });

  it('cada osso, com os dos dedos, fica no lugar no clipe de pegar', () => {
    const so = { ...robo, movimentos: [pegar] };
    expect(conferirArquivo(exportarRobo(so).bytes, so).recusas).toEqual([]);
  });

  it('um dedo 10 mm fora do lugar é recusado', () => {
    const so = { ...robo, movimentos: [pegar] }, ossos = robo.motores.ossos.map((o) => (o.nome === 'indicador-1.E' ? { ...o, pivo: [o.pivo[0] + 0.01, o.pivo[1], o.pivo[2]] } : o));
    expect(conferirArquivo(exportarRobo(so).bytes, { ...so, motores: { ...so.motores, ossos } }).recusas).not.toEqual([]);
  });

  it('tem em cada motor a mesma folga do realista, também onde o chanfro está de um lado só', () => {
    const { comparadas, diferentes, soDeUm } = compararFolgas(folgasDasFaces(montarRealista(carregarFicha('realista'))), folgasDasFaces(robo));
    expect(comparadas).toBeGreaterThan(20);
    expect({ diferentes, soDeUm }).toEqual({ diferentes: [], soDeUm: [] });
  });
});
