/* medidas.test.js — o espaço que cada clipe ocupa, gravado no manifesto: os números contra uma forma de medida conhecida, o pacote que
   não os traz e o aviso do clipe que alargou.
---
defeito: o manifesto diz um espaço que a malha não ocupa, o pacote sem a medida deixa de valer, ou o clipe alarga sem a comparação avisar
escopo: [modulos/pacote-gltf/]
camada: rapido
teto: 15
origem: 2026-12-27, o jogo escrevia à mão a lista do que cabe na porta e um clipe deixou de caber sem ninguém ver
prova: tests/medidas.test.js, a caixa girada contra a conta à mão e a mesma caixa girada ao contrário
--- */
import { describe, expect, it } from 'vitest';
import { PASSO, compararPacotes, textoDoAlargamento } from '../src/index.js';
import { comManifesto, conferir, girada } from './casos.js';

const quarto = girada(90), aoContrario = girada(-90);
const lado = (arquivos) => ({ arquivos, id: 'objeto-a' });
const semCampo = (arquivos) => comManifesto(arquivos, (m) => { for (const c of m.clipes) delete c.medidas; });

describe('as medidas de cada clipe', () => {
  it('são as da caixa girada um quarto de volta, com o máximo que cai entre as duas chaves', () => {
    /* o canto (0,2; 0,05) passa pelo eixo X aos 14 graus, a hipot(0,2; 0,05) = 0,2062, e nenhuma chave está lá */
    expect(quarto.manifesto.clipes[0].medidas).toEqual({ largura: 0.206, ladoMaior: 0.206, esquerda: 0.206, direita: 0, altura: 0.1, frente: 0.05, atras: 0.2 });
    expect(aoContrario.manifesto.clipes[0].medidas).toEqual({ largura: 0.25, ladoMaior: 0.2, esquerda: 0.2, direita: 0.05, altura: 0.1, frente: 0.206, atras: 0 });
    expect(PASSO).toBeLessThanOrEqual(1 / 120);
  });

  it('o pacote sem o campo vale, e o que traz número que não é o da malha é acusado', async () => {
    expect((await conferir(semCampo(quarto.arquivos))).problemas).toEqual([]);
    expect((await conferir(quarto.arquivos)).problemas).toEqual([]);
    const errado = comManifesto(quarto.arquivos, (m) => { m.clipes[0].medidas.ladoMaior = 0.19; });
    expect((await conferir(errado)).problemas.map((p) => p.codigo)).toContain('clipe-errado');
  });

  it('a comparação avisa do que alargou, com os dois valores, também contra o pacote que não traz a medida', () => {
    const depois = lado(aoContrario.arquivos);
    for (const antes of [quarto.arquivos, semCampo(quarto.arquivos)]) {
      const r = compararPacotes({ antes: lado(antes), depois });
      expect(r.alargou).toEqual([{ clipe: 'gira', campo: 'largura', antes: 0.206, depois: 0.25 }]);
      expect(textoDoAlargamento(r.alargou[0])).toBe("o clipe 'gira' alargou: a largura no ciclo foi de 0.206 para 0.250 m");
    }
    const igual = compararPacotes({ antes: lado(semCampo(quarto.arquivos)), depois: lado(quarto.arquivos) });
    expect([igual.classe, igual.alargou, igual.mudou]).toEqual(['igual', [], []]);
  });
});
