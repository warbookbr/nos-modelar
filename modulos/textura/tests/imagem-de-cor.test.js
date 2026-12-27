/* A imagem de cor por gerador: o xadrez numerado, o PNG escrito sem zlib e a declaração no material, certos e com defeito plantado.
 * ---
 * defeito: imagem com outro sha256 noutra máquina, PNG que o leitor comum não abre ou abre com outra cor, declaração errada que passa, imagem junto com relevo ou flocos aceita com a coordenada de um dos dois perdida
 * escopo: [modulos/textura/, src/autoria/material-da-receita.js]
 * camada: rapido
 * teto: 6
 * origem: plano dos humanoides com variações, fatia 3, 2026-12-26
 * prova: modulos/textura/tests/imagem-de-cor.test.js, casos "acusa" e "recusa"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { normalizarMaterial } from '../../../src/autoria/material-da-receita.js';
import { GERADORES, gerarImagemDeCor, normalizarImagem, pngInteiro } from '../src/index.js';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const fazer = (largura, altura, cor) => { const rgba = new Uint8Array(largura * altura * 4); for (let i = 0; i < largura * altura; i += 1) rgba.set(cor(i % largura, Math.floor(i / largura)), 4 * i); return { largura, altura, rgba }; };
const ruido = () => { let s = 1; return () => { s = (s * 48271) % 2147483647; return s & 255; }; };
const abre = (imagem) => { const p = PNG.sync.read(Buffer.from(pngInteiro(imagem))); expect([p.width, p.height]).toEqual([imagem.largura, imagem.altura]); return Buffer.compare(p.data, Buffer.from(imagem.rgba)) === 0; };

describe('o PNG em conta inteira', () => {
  it('o leitor comum abre as mesmas cores, com paleta, em RGB e em RGBA, de um ponto só a trechos longos', () => {
    const r = ruido(), casos = { um: fazer(1, 1, () => [1, 2, 3, 255]), lisa: fazer(300, 300, () => [9, 9, 9, 255]), paleta: fazer(97, 31, (x, y) => [x & 15, y & 15, 7, 255]), degrade: fazer(256, 256, (x, y) => [x, y, (x + y) >> 1, 255]), ruido: fazer(200, 201, () => [r(), r(), r(), 255]), alfa: fazer(40, 50, (x, y) => [x, y, r(), x * 6]) };
    for (const [nome, imagem] of Object.entries(casos)) expect(abre(imagem), nome).toBe(true);
    expect(pngInteiro(casos.paleta)[25]).toBe(3); expect(pngInteiro(casos.degrade)[25]).toBe(2); expect(pngInteiro(casos.alfa)[25]).toBe(6); expect(pngInteiro(casos.degrade).length).toBeLessThan(6000);
  });
  it('o xadrez de 512 tem sempre os mesmos bytes, sem o zlib nem conta com vírgula no módulo', () => {
    const png = pngInteiro(gerarImagemDeCor({ gerador: 'xadrez' })); expect([png.length, sha(png)]).toEqual([4762, '0c81532ae6b8d1d1eefd68dbd746a0788668e0b037297051c3be211bb4743ba2']); expect(png.length).toBeLessThan(8192);
    const fonte = readFileSync(new URL('../src/png.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); expect(fonte).not.toMatch(/zlib|pngjs|node:|Math\.(sqrt|sin|cos|pow|random|log)|Date/);
  });
  it('acusa o byte trocado e recusa a imagem de tamanho errado', () => {
    const png = Buffer.from(pngInteiro(gerarImagemDeCor({ gerador: 'xadrez', lado: 256 }))); png[png.length - 40] ^= 1; expect(() => PNG.sync.read(png)).toThrow(); expect(() => pngInteiro({ largura: 4, altura: 4, rgba: new Uint8Array(60) })).toThrow(/precisa de 64 bytes em rgba, e veio com 60/);
  });
});

describe('o xadrez numerado', () => {
  it('cada quadrado tem o fundo diferente dos vizinhos e um número, e dois quadrados nunca são iguais', () => {
    for (const lado of GERADORES.xadrez.lado.opcoes) for (const quadrado of GERADORES.xadrez.quadrado.opcoes) {
      const { rgba } = gerarImagemDeCor({ gerador: 'xadrez', lado, quadrado }), n = lado / quadrado, vistos = new Set(); const px = (x, y) => rgba.subarray(4 * (y * lado + x), 4 * (y * lado + x) + 4).join();
      for (let b = 0; b < n; b += 1) for (let a = 0; a < n; a += 1) {
        const [x, y] = [a * quadrado, b * quadrado]; if (a) expect(px(x, y)).not.toBe(px(x - 1, y)); if (b) expect(px(x, y)).not.toBe(px(x, y - 1)); if (n > 32) continue;
        vistos.add(Array.from({ length: quadrado }, (_, j) => Buffer.from(rgba.subarray(4 * ((y + j) * lado + x), 4 * ((y + j) * lado + x + quadrado))).toString('base64')).join());
      }
      if (n <= 32) expect(vistos.size, `${lado} em ${quadrado}`).toBe(n * n);
    }
  });
});

describe('a declaração no material', () => {
  it('completa o que falta e sai igual quando já está completa', () => {
    expect(normalizarImagem({ gerador: 'xadrez' })).toEqual({ gerador: 'xadrez', lado: 512, quadrado: 32 }); expect(normalizarMaterial('m', { imagem: { gerador: 'xadrez', lado: 256 } }).imagem).toEqual({ gerador: 'xadrez', lado: 256, quadrado: 32 }); expect(normalizarMaterial('m', {}).imagem).toBeNull();
  });
  it('recusa arquivo, gerador, campo e valor que não existem, com o nome do material', () => {
    for (const [imagem, diz] of [['pele.png', /nunca de arquivo/], [{ gerador: 'foto' }, /"foto" não existe; existem: xadrez/], [{ gerador: 'toString' }, /não existe/], [{ gerador: 'xadrez', cor: 1 }, /não tem o campo 'cor'; tem: lado, quadrado/], [{ gerador: 'xadrez', lado: 500 }, /'lado' é um de 256, 512, 1024 \(recebido 500\)/]]) {
      expect(() => normalizarMaterial('pele', { imagem })).toThrow(diz); expect(() => normalizarMaterial('pele', { imagem })).toThrow(/material 'pele': campo 'imagem'/);
    }
  });
  it('recusa a imagem junto com relevo, flocos ou cor, dizendo por quê', () => {
    const imagem = { gerador: 'xadrez' }; for (const [mais, diz] of [[{ relevo: { tipo: 'granulado' } }, /'relevo': o relevo usa outra coordenada/], [{ flocos: 0.5 }, /'flocos': os flocos usam outra coordenada/], [{ cor: '#ffffff' }, /'cor': a cor sai da imagem/]]) expect(() => normalizarMaterial('m', { imagem, ...mais })).toThrow(diz);
    expect(() => normalizarMaterial('m', { imagem, flocos: 0, aspereza: 0.9 })).not.toThrow();
  });
});
