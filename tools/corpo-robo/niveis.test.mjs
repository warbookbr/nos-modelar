/* niveis.test.mjs — os dois níveis até o jogo: os tetos do plano contados no pacote, o contorno na distância da troca e a folga entre as faces planas dos motores.
 * ---
 * defeito: nível acima do teto de triângulos, vértices, materiais, malhas ou bytes; o celular com dois materiais no pacote; contorno que muda na troca de nível, inclusive só numa vista de pior caso; disco de motor deslocado no eixo num nível só; disco fora do eixo, que muda a folga no curso da junta
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/, modulos/exportador-gltf/, modulos/pacote-gltf/]
 * camada: rapido
 * teto: 12
 * origem: os níveis de detalhe do plano do robô humanoide e a tabela de medidas dele
 * prova: tools/corpo-robo/niveis.test.mjs, casos "o visor em malha própria e o celular sem a superfície única são recusados", "sem o ombro o contorno do celular se afasta", "o colar do quadril estreito é achado nas piores vistas", "o disco do ombro 2 mm deslocado muda a folga" e "o disco do pé 15 mm fora do eixo muda a folga no curso"
 * --- */
import { describe, expect, it } from 'vitest';
import { exportarGltf } from '../../modulos/exportador-gltf/src/index.js';
import { acimaDoPlano, compararFolgas, contornoEntreNiveis, contornoNasPiores, folgasDasFaces, folgasNoCurso, PONTOS_DE_TELA, variacoesNoCurso } from './niveis.mjs';
import { clipesDoRobo, contagens, empacotarNiveis, exportarNiveis, exportarRobo, medirPacote, neutroDoRobo } from './exportar.mjs';

const niveis = exportarNiveis(), [perto, longe] = niveis.map((n) => n.robo), pacote = empacotarNiveis(niveis);

describe('os dois níveis no pacote', () => {
  it('cabe cada um nos tetos do plano, numa malha, com os 24 ossos, e os oito clipes saem uma vez', () => {
    const medidas = medirPacote(pacote);
    expect(medidas.flatMap((n) => n.acima)).toEqual([]);
    expect(medidas.map((n) => [n.nome, n.medida.malhas, n.medida.materiais, n.medida.ossos])).toEqual([['perto', 1, 3, 24], ['longe', 1, 1, 24]]);
    expect(pacote.manifesto.clipes).toHaveLength(8);
    expect([...pacote.arquivos.keys()].filter((c) => c.endsWith('clipes.glb'))).toEqual(['comum/robo-24/clipes.glb']);
  });

  it('o visor em malha própria e o celular sem a superfície única são recusados', () => {
    const neutro = neutroDoRobo(longe);
    for (const [i, f] of neutro.F) if (f.peca === 'visor') neutro.F.set(i, { ...f, parte: 'visor' });
    const partido = exportarGltf({ nome: 'partido', neutro, materiais: { prata: { cor: '#a6abb4' }, preto: { cor: '#08090c' } }, esqueleto: longe.motores, ossosPorVertice: 1, clipes: clipesDoRobo(longe).slice(0, 1) });
    expect(acimaDoPlano('longe', contagens(partido.bytes)).join(' ')).toMatch(/malhas 2/);
    const semJuntar = exportarRobo({ ...longe, superficie: null });
    const [, nivel] = medirPacote(empacotarNiveis([niveis[0], { ...niveis[1], saida: semJuntar }]));
    expect(nivel.acima).toEqual(['longe: materiais 2 acima de 1']);
    expect(acimaDoPlano('longe', contagens(niveis[0].saida.bytes)).join(' ')).toMatch(/triangulos.*vertices/);
  });
});

describe('o que não muda de um nível para o outro', () => {
  it('o contorno fica a até 1,5 ponto da tela na distância da troca', () => {
    const pior = contornoEntreNiveis(perto, longe);
    expect(pior.pontos, pior.onde).toBeLessThanOrEqual(PONTOS_DE_TELA);
    const nasPiores = contornoNasPiores(perto, longe);
    expect(nasPiores.pontos, nasPiores.onde).toBeLessThanOrEqual(PONTOS_DE_TELA);
  });

  it('o colar do quadril estreito é achado nas piores vistas', () => {
    const pecas = longe.blocos.map((q) => (q.nome === 'colar-do-quadril.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [80 + (x - 80) * (46 / 49), y, z]) } : q));
    expect(contornoNasPiores(perto, longe, { pecasDeB: pecas }).pontos).toBeGreaterThan(PONTOS_DE_TELA);
  });

  it('sem o ombro o contorno do celular se afasta', () => {
    const pecas = longe.blocos.filter((q) => !/ombro/.test(q.nome));
    expect(contornoEntreNiveis(perto, longe, { poses: [['parado', 0]], rumos: [0], pecasDeB: pecas }).pontos).toBeGreaterThan(PONTOS_DE_TELA);
  });

  it('a folga entre as faces planas dos motores é a mesma, e os motores ficam nos mesmos eixos', () => {
    const { comparadas, diferentes, soDeUm } = compararFolgas(folgasDasFaces(perto), folgasDasFaces(longe));
    expect(diferentes).toEqual([]);
    expect(soDeUm).toEqual([]);
    expect(comparadas).toBeGreaterThanOrEqual(29);
    const motores = (r) => r.blocos.filter((q) => q.motor).map((q) => q.motor);
    expect(motores(longe)).toEqual(motores(perto));
  });

  it('a folga vale no curso de cada junta, nos extremos e no meio, e é a mesma nos dois níveis', () => {
    const noCurso = [perto, longe].map((r) => folgasNoCurso(r));
    expect(noCurso.flatMap(variacoesNoCurso)).toEqual([]);
    const { comparadas, diferentes, soDeUm } = compararFolgas(...noCurso);
    expect([diferentes, soDeUm]).toEqual([[], []]);
    expect(comparadas).toBeGreaterThanOrEqual(4 * 29);
  });

  it('o disco do pé 15 mm fora do eixo muda a folga no curso', () => {
    const baixar = ([x, y, z]) => [x, y - 15, z];
    const pecas = longe.blocos.map((q) => (q.nome === 'motor-pe.E' ? { ...q, vertices: q.vertices.map(baixar), motor: { ...q.motor, centro: baixar(q.motor.centro) } } : q));
    expect(variacoesNoCurso(folgasNoCurso(longe, pecas)).map((v) => v.face)).toEqual(['pe.E +', 'pe.E -']);
  });

  it('o disco do ombro 2 mm deslocado muda a folga', () => {
    const pecas = longe.blocos.map((q) => (q.nome === 'motor-ombro-abrir.E' ? { ...q, vertices: q.vertices.map(([x, y, z]) => [x, y, z + 2]) } : q));
    const { diferentes } = compararFolgas(folgasDasFaces(perto), folgasDasFaces(longe, pecas));
    expect(diferentes.map((d) => d.face)).toEqual(['ombro-abrir.E +', 'ombro-abrir.E -']);
  });
});
