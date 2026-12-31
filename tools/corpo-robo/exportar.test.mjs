/* exportar.test.mjs — o robô até o jogo, sem motor de jogo: uma malha com um osso por ponto, o .glb com cada osso no lugar em todos os clipes, o pacote aceito e o cotovelo com o eixo trocado recusado.
 * ---
 * defeito: ponto pesado em dois ossos, malha partida, osso fora do lugar ou girado num clipe, arquivo com o eixo do cotovelo trocado aceito, evento da virada perdido, prova de jogo que aceita salto
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/, modulos/pacote-gltf/]
 * camada: rapido
 * teto: 12
 * origem: a fatia 4 do plano do robô humanoide, blocos no jogo, 2026-12-29
 * prova: tools/corpo-robo/exportar.test.mjs, caso "o cotovelo com o eixo trocado é recusado, também quando só o giro muda"
 * --- */
import { describe, expect, it } from 'vitest';
import { lerGlb } from '../../modulos/exportador-gltf/src/glb.js';
import { conferirArquivo, contagens, empacotarRobo, exportarRobo, julgarUnity, neutroDoRobo, roboDoJogo, trocarEixoDoCotovelo, TOLERANCIA } from './exportar.mjs';

const robo = roboDoJogo(), saida = exportarRobo(robo);

describe('o robô até o jogo', () => {
  it('sai numa malha só, com um osso por ponto, e o pacote cabe no computador', () => {
    const neutro = neutroDoRobo(robo);
    expect([...neutro.pesos.values()].every((p) => p.size === 1 && [...p.values()][0] === 1)).toBe(true);
    const c = contagens(saida.bytes);
    expect(c).toMatchObject({ malhas: 1, ossos: 24, clipes: robo.movimentos.length, materiais: 3, vertices: neutro.V.size });
    const nivel = contagens(empacotarRobo(saida).arquivos.get('robo-a/modelo.perto.glb'));
    expect(nivel).toMatchObject({ malhas: 1, materiais: 1, vertices: c.vertices, triangulos: c.triangulos });
  });

  it('o ponto mais alto e o mais baixo dão a altura da ficha', () => {
    const { json } = lerGlb(saida.bytes), caixas = json.meshes[0].primitives.map((p) => json.accessors[p.attributes.POSITION]);
    const altura = (Math.max(...caixas.map((a) => a.max[1])) - Math.min(...caixas.map((a) => a.min[1]))) * 1000;
    expect(Math.abs(altura - robo.ficha.altura)).toBeLessThanOrEqual(TOLERANCIA.altura);
  });

  it('cada osso fica no lugar em todos os clipes, e o nome do evento da virada vai no arquivo', () => {
    const c = conferirArquivo(saida.bytes, robo);
    expect(c.recusas).toEqual([]);
    expect(c.lugar.mm).toBeLessThanOrEqual(TOLERANCIA.lugar);
    expect(saida.movimentos.clipes.find((m) => m.id === 'virar').eventos).toEqual([{ nome: 'girou:45', tempo: 3 }]);
  });

  it('o cotovelo com o eixo trocado é recusado, também quando só o giro muda', () => {
    for (const eixo of ['y', 'z']) expect(conferirArquivo(trocarEixoDoCotovelo(saida.bytes, eixo), robo).recusas.join(' ')).toMatch(/antebraco|mao/);
  });

  it('a prova de jogo recusa o salto da virada, o arquivo trocado aceito e o clipe que faltou medir', () => {
    const amostras = (prefixo, mm) => robo.movimentos.map((m) => `${prefixo} amostra ${m.clipe.id} posicoes 24 lugar ${mm} mm a@0 giro 0.0100 graus a@0`);
    const boas = [...amostras('arquivo', '0.0100'), ...amostras('jogo', '0.0100'), ...amostras('cotovelo-trocado', '300.0000'), 'arquivo altura 1300.0000 mm, base 0.0000 mm',
      'jogo virada salto ate parado girado 0.0100 mm', 'jogo virada salto ate parado sem girar 120.0000 mm'];
    expect(julgarUnity(boas, robo)).toEqual([]);
    const sem = boas.filter((l) => !l.startsWith('jogo amostra virar')).map((l) => l.replace('girado 0.0100', 'girado 90.0000').replace(/^(cotovelo-trocado .*)300\.0000/, '$10.0100'));
    expect(julgarUnity(sem, robo)).toHaveLength(3);
  });
});
