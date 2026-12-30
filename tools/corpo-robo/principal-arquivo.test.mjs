/* O nível principal no arquivo de jogo: dentro dos tetos do plano, numa malha, com os 56 ossos e os oito clipes, cada osso no lugar ao pegar, e os dedos na caixa ao pegar; o peso, a palma e o medidor ficam nos dois arquivos de medidas.
 * ---
 * defeito: arquivo acima do teto de triângulos, vértices, materiais ou malhas; osso fora do lugar; dedo que entra na caixa ou não chega nela
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide, aprovado pela pessoa em 2026-12-30
 * prova: tools/corpo-robo/principal-arquivo.test.mjs, caso "as pontas dos dedos um quinto maiores são achadas dentro da caixa"
 * --- */
import { describe, expect, it } from 'vitest';
import { atende, contatoDasMaos } from '../../procedural/familias/corpo-robo/realista-bracos-contato.js';
import { TETOS_DO_PRINCIPAL, montarNivelPrincipal } from '../../procedural/familias/corpo-robo/realista-nivel-principal.js';
import { montarRealista } from '../../procedural/familias/corpo-robo/realista.js';
import { conferirArquivo, contagens, exportarRobo } from './exportar.mjs';
import { compararFolgas, folgasDasFaces } from './niveis.mjs';
import { carregarFicha } from './postura.mjs';

const robo = montarNivelPrincipal(carregarFicha('realista'));
const pegar = robo.movimentos.find((m) => m.id === 'pegar');

describe('o nível principal no arquivo de jogo', () => {
  it('cabe nos tetos, numa malha, com os 56 ossos e os oito clipes', () => {
    const medida = contagens(exportarRobo(robo).bytes);
    for (const [k, teto] of Object.entries(TETOS_DO_PRINCIPAL)) expect(medida[k], k).toBeLessThanOrEqual(teto);
    expect(medida).toMatchObject({ ossos: 56, clipes: 8, malhas: 1 });
  });

  it('cada osso, com os dos dedos, fica no lugar no clipe de pegar', () => {
    const so = { ...robo, movimentos: [pegar] };
    expect(conferirArquivo(exportarRobo(so).bytes, so).recusas).toEqual([]);
  });

  it('tem em cada motor a mesma folga do realista, também onde o chanfro está de um lado só', () => {
    const { comparadas, diferentes, soDeUm } = compararFolgas(folgasDasFaces(montarRealista(carregarFicha('realista'))), folgasDasFaces(robo));
    expect(comparadas).toBeGreaterThan(20);
    expect({ diferentes, soDeUm }).toEqual({ diferentes: [], soDeUm: [] });
  });

  it('abraça a caixa com a palma, três pontas e o polegar, sem entrar nela', () => {
    for (const q of Object.values(contatoDasMaos(robo, pegar))) expect(atende(q)).toMatchObject({ palma: true, pontas: true, polegar: true, entrada: true });
  });

  it('a mão sem peça com o nome de ponta é recusada, e não medida como contato', () => {
    const blocos = robo.blocos.map((q) => ({ ...q, nome: q.nome.replace(/-3-ponta\./, '-3-borracha.') }));
    expect(() => contatoDasMaos({ ...robo, blocos }, pegar, { instantes: 2 })).toThrow(/nenhuma peça de indicador/);
  });

  it('as pontas dos dedos um quinto maiores são achadas dentro da caixa', () => {
    const blocos = robo.blocos.map((q) => {
      if (!/-3-ponta\./.test(q.nome)) return q;
      const meio = [0, 1, 2].map((e) => q.vertices.reduce((s, v) => s + v[e] / q.vertices.length, 0));
      return { ...q, vertices: q.vertices.map((v) => v.map((x, e) => meio[e] + 1.2 * (x - meio[e]))) };
    });
    expect(Object.values(contatoDasMaos({ ...robo, blocos }, pegar)).map((q) => atende(q).entrada)).toContain(false);
  });
});
