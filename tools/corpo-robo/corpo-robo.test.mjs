/* corpo-robo.test.mjs — o comando do robô: a página sai inteira num arquivo só, com os dois robôs e os oito movimentos, a tira sai com o mesmo conteúdo a cada vez e o nome errado é recusado.
 * ---
 * defeito: página que pede arquivo de fora ou sem um movimento, imagem que muda sem a ficha mudar, comando que aceita nome errado
 * escopo: [tools/corpo-robo/, procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a entrega da fatia 1 do plano do robô humanoide, 2026-12-29
 * prova: tools/corpo-robo/corpo-robo.test.mjs, caso "a página é um arquivo só, com os dois robôs e os oito movimentos"
 * --- */
import { describe, expect, it, vi } from 'vitest';
import { montarRobo } from '../../procedural/familias/corpo-robo/robo.js';
import { rodar } from './corpo-robo.mjs';
import { tiraDoMovimento } from './imagens.mjs';
import { dadosDaPagina, montarPagina } from './pagina.mjs';
import { carregarFicha } from './postura.mjs';

const TODOS = ['parado', 'andar', 'andar-lento', 'virar', 'agachar', 'pegar', 'medir', 'desligar'];
const robos = ['primeiro', 'pesado'].map((nome) => montarRobo(carregarFicha(nome)));

describe('o comando do robô', () => {
  it('a página é um arquivo só, com os dois robôs e os oito movimentos', async () => {
    const dados = dadosDaPagina(robos);
    expect(dados.robos.map((r) => r.movimentos.map((m) => m.id))).toEqual([TODOS, TODOS]);
    const html = await montarPagina(robos);
    expect(html).not.toMatch(/\/\*DADOS\*\/|\/\*PROGRAMA\*\//);
    expect(html).not.toMatch(/(src|href)\s*=\s*["']https?:/);
    expect(html).toContain('"nome":"pesado"');
    /* a caixa e o suporte vão junto com o pegar, e o medidor com o medir */
    expect(dados.robos[0].movimentos.map((m) => m.objetos.length)).toEqual([0, 0, 0, 0, 0, 2, 1, 0]);
  });

  it('a tira de um andar tem os mesmos bytes a cada vez', () => {
    const fazer = () => tiraDoMovimento(robos[0], 'andar', { quadros: 2, w: 80, h: 120 });
    expect(Buffer.from(fazer()).equals(Buffer.from(fazer()))).toBe(true);
  });

  it('comando e ficha que não existem são recusados', async () => {
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await rodar(['voar'])).toBe(1);
    erro.mockRestore();
    expect(() => carregarFicha('terceiro')).toThrow(/terceiro\.json/);
  });
});
