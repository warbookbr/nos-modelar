/* O texto fora da tela: o exame do desenho recusa o texto cuja caixa estimada passa da borda do `viewBox`, da moldura, do desenho ou
   da legenda, e a mensagem diz a caixa recebida, a tela esperada e o conserto. Toda folha `.prancha.mjs` do repositório, no padrão e
   com a TABELA da receita da peça, cabe na tela.
 * ---
 * defeito: subtítulo, nome, cota ou linha da legenda cuja caixa estimada passa da tela e sai cortada na imagem, sem colisão
 * escopo: [tools/modelar/prancha/prancha.mjs, tools/modelar/prancha/prancha-coerencia.mjs]
 * camada: rapido
 * teto: 10
 * origem: o subtítulo da frontal e da traseira do carro de base com o corpo da TABELA ia a 1.061 e 1.252 px numa tela de 820, 2026-12-20
 * prova: tools/modelar/prancha/prancha-tela.test.mjs
 * --- */
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { examinarDesenho, prancha } from './prancha.mjs';
import { carregarConjuntos } from './prancha-coerencia.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const espec = (mudar = {}) => ({
  titulo: 'bloco',
  subtitulo: 'curto',
  escala: 1,
  tela: { largura: 400, altura: 300 },
  limites: { zMin: -100, zMax: 100, yMax: 100, xMax: 100 },
  vistas: { lateral: { x: 100, y: 100, leitura: 'projecao' } },
  autoria: {
    versao: 'mecanifica.prancha-autoria@1', estado: 'pronta', modo: 'parcial', confianca: 'alta',
    intencao: 'fixture do exame do texto fora da tela',
    procedencias: [{ id: 'fixture', tipo: 'medidas-declaradas', evidencia: 'coordenadas declaradas no teste' }],
    incertezas: [],
  },
  camadas: [{ vista: 'lateral', contorno: true, nome: 'corpo', tipo: 'poli', fechado: true, pts: [[-100, 0], [100, 0], [100, 100], [-100, 100]] }],
  ...mudar,
});
const fora = (e) => examinarDesenho(prancha(e).desenho).colisoes.filter((c) => c.tipo === 'texto fora da tela');

describe('texto fora da tela', () => {
  it('aceita a folha cujos textos cabem e recusa o subtítulo que passa da borda direita, dizendo caixa, tela e conserto', () => {
    expect(fora(espec())).toEqual([]);
    /* 50 letras a 11 px dão 319 px a partir de x 40: até 359, dentro de 400; 60 letras, 422,8, fora */
    expect(fora(espec({ subtitulo: 'a'.repeat(50) }))).toEqual([]);
    const [c, ...resto] = fora(espec({ subtitulo: 'a'.repeat(60) }));
    expect(resto).toEqual([]);
    expect(c.a).toBe(`titulo "${'a'.repeat(60)}" (moldura)`);
    expect(c.b).toContain('caixa estimada de x 40 a 422.8');
    expect(c.b).toContain('22.8 px à direita');
    expect(c.b).toContain('esperada dentro da tela, de x 0 a 400 e y 0 a 300');
    expect(c.b).toMatch(/encurte o texto, leve-o para dentro da tela ou aumente `tela`/);
  });

  it('recusa o nome de um ponto e a cota que saem pela esquerda e por cima, e não os que ficam dentro', () => {
    const ponto = { id: 'canto', vista: 'lateral', em: [100, 100], sobre: 'corpo' };
    expect(fora(espec({ landmarks: [{ ...ponto, rotuloEm: [120, 120] }] }))).toEqual([]);
    expect(fora(espec({ landmarks: [{ ...ponto, rotuloEm: [-200, 120], rotuloAncora: 'end' }] })).map((c) => c.a)).toEqual(['nome "canto" (canto)']);
    expect(fora(espec({ landmarks: [{ ...ponto, rotuloEm: [120, 200] }] }))[0].b).toMatch(/px acima/);
    const cota = { vista: 'lateral', de: [-100, 0], ate: [100, 0], texto: '200' };
    expect(fora(espec({ cotas: [{ ...cota, desloca: [0, 30], extensao: true }] }))).toEqual([]);
    expect(fora(espec({ cotas: [{ ...cota, desloca: [0, 200], extensao: true }] })).map((c) => c.a)).toEqual(['cota "200" (cota 0)']);
  });

  it('confere as linhas da legenda, que não entram no exame de texto sobre texto, pela tela', () => {
    const legenda = (y) => ({ legenda: { x: 40, y, itens: [['#000', 'contorno']], notas: ['nota de rodapé'] } });
    /* a nota fica em y + 60 e desce 2,2 px abaixo da base */
    expect(fora(espec(legenda(230)))).toEqual([]);
    expect(fora(espec(legenda(240))).map((c) => c.a)).toEqual(['legenda "nota de rodapé" (legenda)']);
    expect(examinarDesenho(prancha(espec(legenda(240))).desenho).colisoes.filter((c) => c.tipo !== 'texto fora da tela')).toEqual([]);
  });

  it('toda folha .prancha.mjs do repositório cabe na tela, no padrão e com a TABELA da receita da peça', async () => {
    const arquivos = execFileSync('git', ['ls-files', '*.prancha.mjs'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean);
    const pastas = [...new Set(arquivos.map((a) => dirname(join(REPO, a))))];
    expect(pastas.length).toBeGreaterThan(3);
    const achados = [];
    for (const pasta of pastas) {
      for (const { nome, entradas } of await carregarConjuntos([pasta])) {
        for (const { arquivo, spec } of entradas) for (const c of fora(spec)) achados.push(`${arquivo} (${nome}): ${c.a}`);
      }
    }
    expect(achados).toEqual([]);
  });
});
