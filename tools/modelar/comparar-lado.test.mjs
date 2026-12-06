/* Testes de comparar-lado: escala, espelho, alinhamento e posição dos pontos, conferidos em pixel com imagens sintéticas. */
import { mkdtempSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { comoCLI, compararLado, comporComparacao, conferirSaida, geometriaDaComparacao, lerConfiguracao, pontosParaProjetar, projecaoNaImagem } from './comparar-lado.mjs';

const bloco = (dados, largura, x, y, cor, lado = 3) => {
  for (let j = -lado; j <= lado; j += 1) for (let i = -lado; i <= lado; i += 1) {
    const o = ((y + j) * largura + (x + i)) * 3;
    dados[o] = cor[0]; dados[o + 1] = cor[1]; dados[o + 2] = cor[2];
  }
};
const imagem = async (largura, altura, fundo, blocos) => {
  const d = Buffer.alloc(largura * altura * 3);
  for (let i = 0; i < d.length; i += 3) { d[i] = fundo[0]; d[i + 1] = fundo[1]; d[i + 2] = fundo[2]; }
  for (const [x, y, cor, lado] of blocos) bloco(d, largura, x, y, cor, lado);
  return sharp(d, { raw: { width: largura, height: altura, channels: 3 } }).png().toBuffer();
};
const pixel = async (png, x, y) => {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const o = (y * info.width + x) * 3;
  return [data[o], data[o + 1], data[o + 2]];
};
const perto = (a, b, tol = 40) => a.every((v, i) => Math.abs(v - b[i]) <= tol);
const VERDE = [0, 200, 0];
const AZUL = [0, 0, 200];
const CINZA = [200, 200, 200];
const BRANCO = [255, 255, 255];

const configBase = {
  vista: 'esquerda', espelhar: null,
  regua: { referencia: [[60, 60], [240, 60]], modelo: [[0, 0, 1], [0, 0, 2]] },
  regiao: null, resolucao: 2400, projecao: 'ortografica', pontos: [],
};
/* o modelo tem 100 x 50 px, com um bloco verde no primeiro ponto da régua (20, 25) e um azul no segundo (80, 25): 60 px de régua contra 180 */
const modelo = () => imagem(100, 50, CINZA, [[20, 25, VERDE, 1], [80, 25, AZUL, 1]]);
const referencia = () => imagem(300, 120, BRANCO, []);

describe('geometria', () => {
  it('escala o modelo para a mesma distância entre os pontos da régua e alinha o primeiro', () => {
    const g = geometriaDaComparacao({
      regiao: [0, 0, 300, 120], referencia: { largura: 300, altura: 120 }, reguaReferencia: [[60, 60], [240, 60]],
      reguaModelo: [[20, 25], [80, 25]], modelo: { largura: 100, altura: 50 },
      pontos: [{ nome: 'a', referencia: [100, 40], modelo: [50, 25] }, { nome: 'b', referencia: null, modelo: [20, 25] }],
    });
    expect(g.escala).toBe(3);
    expect(g.deslocamento).toEqual([0, -15]);
    expect(g.reguaNoModelo).toEqual([[60, 60], [240, 60]]);
    expect(g.pontos[0].modelo).toEqual([150, 60]);
    expect(g.pontos[0].referencia).toEqual([100, 40]);
    expect(g.pontos[1].referencia).toBeNull();
    expect(g.diferencaDeAnguloGraus).toBe(0);
  });

  it('com a região, as marcas ficam em coordenadas da janela, nas duas metades', () => {
    const g = geometriaDaComparacao({
      regiao: [40, 20, 280, 100], referencia: { largura: 300, altura: 120 }, reguaReferencia: [[60, 60], [240, 60]],
      reguaModelo: [[20, 25], [80, 25]], modelo: { largura: 100, altura: 50 }, pontos: [],
    });
    expect(g.janela).toEqual([240, 80]);
    expect(g.reguaNaReferencia).toEqual([[20, 40], [200, 40]]);
    expect(g.reguaNoModelo).toEqual([[20, 40], [200, 40]]);
  });

  it('mede a diferença de ângulo entre as réguas', () => {
    const g = geometriaDaComparacao({
      regiao: [0, 0, 300, 120], referencia: { largura: 300, altura: 120 }, reguaReferencia: [[60, 60], [240, 60]],
      reguaModelo: [[20, 25], [80, 25 + 60 * Math.tan(Math.PI / 18)]], modelo: { largura: 100, altura: 50 },
    });
    expect(g.diferencaDeAnguloGraus).toBeCloseTo(10, 1);
  });
});

describe('composição em pixel', () => {
  it('põe a referência em cima e o modelo embaixo, com o primeiro e o segundo ponto da régua nas mesmas colunas', async () => {
    const r = await comporComparacao({ referenciaImagem: await referencia(), modeloImagem: await modelo(), config: configBase, reguaModelo: [[20, 25], [80, 25]], pontos: [] });
    expect(r.tamanho[0]).toBe(300);
    const { cima, baixo } = r.deslocamentos;
    expect(r.tamanho[1]).toBe(baixo + 120);
    /* embaixo, o bloco verde (3x3 escalado para 9x9) cai em (60, 60) e o azul em (240, 60) da janela */
    expect(perto(await pixel(r.png, 63, baixo + 63), VERDE)).toBe(true);
    expect(perto(await pixel(r.png, 243, baixo + 63), AZUL)).toBe(true);
    /* fora do bloco, o cinza do modelo; acima, a referência branca */
    expect(perto(await pixel(r.png, 150, baixo + 100), CINZA, 6)).toBe(true);
    expect(perto(await pixel(r.png, 150, cima + 100), BRANCO, 6)).toBe(true);
  });

  it('espelhar o modelo leva os pontos da régua, que olhavam para o outro lado, para as mesmas colunas da referência', async () => {
    /* o modelo olha ao contrário: o verde (R1) está à direita e o azul (R2) à esquerda; espelhado, o R1 fica à esquerda como na referência */
    const invertido = await imagem(100, 50, CINZA, [[80, 25, VERDE, 1], [20, 25, AZUL, 1]]);
    const r = await comporComparacao({ referenciaImagem: await referencia(), modeloImagem: invertido, config: { ...configBase, espelhar: 'modelo' }, reguaModelo: [[80, 25], [20, 25]], pontos: [] });
    const { baixo } = r.deslocamentos;
    expect(perto(await pixel(r.png, 57, baixo + 63), VERDE)).toBe(true);
    expect(perto(await pixel(r.png, 237, baixo + 63), AZUL)).toBe(true);
    expect(r.geometria.reguaNoModelo.map((p) => p.map(Math.round))).toEqual([[60, 60], [240, 60]]);
    /* sem o espelho a mesma régua daria o R2 na coluna errada: a distância é a mesma e o sentido, oposto */
    const sem = await comporComparacao({ referenciaImagem: await referencia(), modeloImagem: invertido, config: configBase, reguaModelo: [[80, 25], [20, 25]], pontos: [] });
    expect(sem.geometria.diferencaDeAnguloGraus).toBe(180);
  });

  it('espelhar a referência espelha a janela e os pontos dela', async () => {
    const ref = await imagem(300, 120, BRANCO, [[270, 30, VERDE, 2]]);
    const r = await comporComparacao({
      referenciaImagem: ref, modeloImagem: await modelo(), config: { ...configBase, espelhar: 'referencia', regua: { ...configBase.regua, referencia: [[240, 60], [60, 60]] } },
      reguaModelo: [[20, 25], [80, 25]], pontos: [{ nome: 'v', referencia: [270, 30], modelo: null }],
    });
    /* o bloco verde da referência, em x = 270, aparece em x = 30 na metade de cima */
    expect(perto(await pixel(r.png, 30, r.deslocamentos.cima + 30), VERDE)).toBe(true);
    expect(r.geometria.pontos[0].referencia).toEqual([30, 30]);
    expect(r.geometria.reguaNaReferencia).toEqual([[60, 60], [240, 60]]);
  });

  it('desenha o círculo de cada par nas duas metades, e só uma vez no ponto de um lado só', async () => {
    const pontos = [
      { nome: 'par', referencia: [100, 40], modelo: [50, 25] },
      { nome: 'so-ref', referencia: [200, 90], modelo: null },
    ];
    const r = await comporComparacao({ referenciaImagem: await referencia(), modeloImagem: await modelo(), config: { ...configBase, pontos }, reguaModelo: [[20, 25], [80, 25]], pontos });
    const { cima, baixo } = r.deslocamentos;
    const VERMELHO = [208, 24, 24];
    /* o anel tem raio 13 e traço 3: o pixel a 13 px à direita do centro é vermelho */
    expect(perto(await pixel(r.png, 113, cima + 40), VERMELHO, 30)).toBe(true);
    expect(perto(await pixel(r.png, 163, baixo + 60), VERMELHO, 30)).toBe(true);
    expect(perto(await pixel(r.png, 213, cima + 90), VERMELHO, 30)).toBe(true);
    /* o par de modelo do ponto só de referência não existe embaixo */
    expect(perto(await pixel(r.png, 213, baixo + 90), CINZA, 30)).toBe(true);
    /* o centro do anel fica livre */
    expect(perto(await pixel(r.png, 100, cima + 40), BRANCO, 6)).toBe(true);
  });

  it('a sobreposição mistura as duas metades pela metade', async () => {
    const r = await comporComparacao({ referenciaImagem: await referencia(), modeloImagem: await modelo(), config: configBase, reguaModelo: [[20, 25], [80, 25]], pontos: [], sobreposto: true });
    const meio = await pixel(r.sobreposto, 150, 100);
    expect(perto(meio, [(255 + 200) / 2, (255 + 200) / 2, (255 + 200) / 2], 3)).toBe(true);
    expect((await sharp(r.sobreposto).metadata()).height).toBe(120);
  });

  it('recusa a região que sai da referência', async () => {
    await expect(comporComparacao({ referenciaImagem: await referencia(), modeloImagem: await modelo(), config: { ...configBase, regiao: [0, 0, 400, 120] }, reguaModelo: [[20, 25], [80, 25]], pontos: [] })).rejects.toThrow(/sai da referência/);
  });
});

describe('configuração e saída', () => {
  const ok = { vista: 'esquerda', espelhar: 'modelo', regua: { referencia: [[1, 2], [3, 4]], modelo: [[0, 1, 2], [0, 3, 4]] }, pontos: [{ nome: 'a', referencia: [1, 1] }, { nome: 'b', modelo: [1, 2, 3] }] };

  it('aceita a configuração e lista os pontos de modelo a projetar, régua primeiro', () => {
    const c = lerConfiguracao(ok);
    expect(pontosParaProjetar(c)).toEqual([[0, 1, 2], [0, 3, 4], [1, 2, 3]]);
  });

  it.each([
    [{ ...ok, vista: 'isometrica' }, /vista/],
    [{ ...ok, espelhar: 'x' }, /espelhar/],
    [{ ...ok, regua: { ...ok.regua, referencia: [[1, 1], [1, 1]] } }, /o mesmo/],
    [{ ...ok, regua: { ...ok.regua, modelo: [[0, 1], [0, 3]] } }, /regua\.modelo/],
    [{ ...ok, pontos: [{ nome: 'a' }] }, /precisa de/],
    [{ ...ok, pontos: [{ nome: 'a', referencia: [1, 1] }, { nome: 'a', referencia: [2, 2] }] }, /se repete/],
  ])('recusa a configuração errada %#', (c, padrao) => {
    expect(() => lerConfiguracao(c)).toThrow(padrao);
  });

  it('a saída dentro do repositório só vale em caminho que o git ignora', () => {
    expect(() => conferirSaida('/repo/docs/saida.png', { repo: '/repo', ignorado: () => false })).toThrow(/dentro do repositório/);
    expect(conferirSaida('/repo/tmp/saida.png', { repo: '/repo', ignorado: () => true })).toBe('/repo/tmp/saida.png');
    expect(conferirSaida('/fora/saida.png', { repo: '/repo', ignorado: () => false })).toBe('/fora/saida.png');
    expect(() => conferirSaida('/fora/saida.jpg', { repo: '/repo' })).toThrow(/\.png/);
  });

  it('projecaoNaImagem leva os pixels do quadro à largura da imagem gravada', () => {
    expect(projecaoNaImagem({ quadro: [1000, 500], pixels: [[100, 50], [200, 50]] }, 2000)).toEqual([[200, 100], [400, 100]]);
  });
});

describe('o comando', () => {
  it('captura pela bancada, projeta a régua em mm e grava fora do repositório, sem copiar a referência', async () => {
    const pasta = mkdtempSync(join(tmpdir(), 'comparar-lado-'));
    const foto = join(pasta, 'foto.png');
    writeFileSync(foto, await referencia());
    const chamadas = [];
    const olhar = async (opcoes) => {
      chamadas.push(opcoes);
      /* quadro 50 x 25 em CSS; a captura tem 100 x 50, então o fator é 2 */
      return { ok: true, resultado: { capturas: [{ dados: await modelo(), largura: 100 }], vistas: [{ projecaoMm: { quadro: [50, 25], pixels: [[10, 12.5], [40, 12.5]] } }] } };
    };
    const config = { ...configBase, regua: { referencia: [[60, 60], [240, 60]], modelo: [[0, 290, 1235], [0, 290, -1125]] } };
    const r = await compararLado({ peca: 'x/y', config, foto, saida: join(pasta, 'saida.png') }, { olhar });
    expect(chamadas[0]).toMatchObject({ peca: 'x/y', vistas: ['esquerda'], ambiente: 'estudio', enquadrar: true, auditoria: true, medirContatos: false, capturarEmMemoria: true, projetar: [[0, 290, 1235], [0, 290, -1125]] });
    expect(existsSync(r.saida)).toBe(true);
    expect(r.medidas.escala).toBe(3);
    expect(readFileSync(foto).equals(await referencia())).toBe(true);
  });

  it('a CLI recusa sem --config e responde a --ajuda', async () => {
    expect((await comoCLI(['--ajuda'])).stdout).toMatch(/regua/);
    const r = await comoCLI(['peca']);
    expect(r.codigo).toBe(2);
    expect(r.stderr).toMatch(/--config/);
  });
});
