/* O robô realista no arquivo de jogo: cada osso, com os dos dedos, no lugar durante o clipe de pegar.
 * ---
 * defeito: osso do realista exportado fora do lugar, sobretudo os dos dedos, que os blocos não têm
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/]
 * camada: rapido
 * teto: 12
 * origem: o nível realista do plano do robô humanoide; saiu de `exportar-realista.test.mjs`, que passava do teto com vários testes ao mesmo tempo
 * prova: tools/corpo-robo/exportar-realista-ossos.test.mjs, o arquivo conferido contra o robô com um dedo 10 mm fora do lugar
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { conferirArquivo, exportarRobo } from './exportar.mjs';

const ficha = JSON.parse(readFileSync(new URL('../../procedural/familias/corpo-robo/fichas/realista.json', import.meta.url), 'utf8'));

describe('os ossos do realista no arquivo de jogo', () => {
  it('cada osso, com os dos dedos, fica no lugar no clipe de pegar, e um dedo 10 mm fora do lugar é recusado', () => {
    const so = { ...montarRealista(ficha) };
    so.movimentos = so.movimentos.filter((m) => m.id === 'pegar');
    const { bytes } = exportarRobo(so);
    expect(conferirArquivo(bytes, so).recusas).toEqual([]);
    const ossos = so.motores.ossos.map((o) => (o.nome === 'indicador-1.E' ? { ...o, pivo: [o.pivo[0] + 0.01, o.pivo[1], o.pivo[2]] } : o));
    expect(conferirArquivo(bytes, { ...so, motores: { ...so.motores, ossos } }).recusas).not.toEqual([]);
  });
});
