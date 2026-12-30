/* As compleições da base 2: 0 e 0 é o médio byte a byte, o mesmo pedido dá os mesmos bytes e a faixa é cobrada.
 * ---
 * defeito: compleição que muda o médio, que dá outro corpo a cada vez, número fora da faixa aceito calado, dado que não volta à forma ou pescoço do pesado esticando acima do teto
 * escopo: [procedural/familias/corpo/base-2/, tools/corpo/base-2.mjs, tools/corpo/base-2-compleicoes.mjs]
 * camada: lento
 * teto: 20
 * origem: plano de corpo por nível, fatia 10, as compleições como deslocamento da mesma malha, 2026-12-29
 * prova: procedural/familias/corpo/base-2-compleicoes-dado.test.mjs, casos "o número fora da faixa é recusado com o nome do campo" e "o peso da papada segura o esticão do pescoço do pesado, e sem ele passa do teto"
 * --- */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { ARQUIVO_DAS_COMPLEICOES, PASTA_DA_BASE_2, dadosDaBase2, ehBase2, lerBase2, textoDaBase2 } from '../../../tools/corpo/base-2.mjs';
import { camposDasFormas } from '../../../tools/corpo/base-2-compleicoes.mjs';
import { deformar, esticaoDoPescoco, posturaDosGiros, prepararEsqueleto } from './medidas.js';
import { POSES_EXTREMAS } from './poses-extremas.js';
import { decodificar } from './base-2/codec.js';
import { PASSO_DO_CAMPO, decodificarCampos, deslocamentoDaCompleicao, lerCompleicao } from './base-2/compleicoes.js';

const ORIGEM = JSON.parse(readFileSync(new URL('origem.json', PASTA_DA_BASE_2), 'utf8'));
const sha = (corpo) => createHash('sha256').update(textoDaBase2(corpo)).digest('hex');
const campos = decodificarCampos(brotliDecompressSync(readFileSync(ARQUIVO_DAS_COMPLEICOES)));
const alta = decodificar(dadosDaBase2('base2-alto'));

describe('o dado e o seletor das compleições da base 2', () => {
  it.each(['alto', 'medio', 'leve'])('a %s com 0 e 0 é o corpo de hoje, byte a byte', (v) => {
    for (const c of ['medio', 'gordura=0,musculo=0', 'gordura=-0,musculo=0']) expect(sha(lerBase2(`base2-${v}:${c}`))).toBe(ORIGEM[v]);
  });

  it('o mesmo pedido dá os mesmos bytes', () => {
    for (const nome of ['base2-leve:gordura=0.3,musculo=0.7', 'base2-leve:pesado']) expect(textoDaBase2(lerBase2(nome))).toBe(textoDaBase2(lerBase2(nome)));
    expect(sha(lerBase2('base2-leve:forte'))).toBe(sha(lerBase2('base2-leve:gordura=0,musculo=1')));
  });

  it('o peso da papada segura o esticão do pescoço do pesado, e sem ele passa do teto', () => {
    const { esqueleto, malha } = lerBase2('base2-alto:pesado'), prep = prepararEsqueleto(esqueleto);
    const estica = (m) => Math.max(...['cabeca-girada', 'cabeca-para-tras'].map((id) => esticaoDoPescoco(m, deformar(m, prep, posturaDosGiros(prep, POSES_EXTREMAS.find((p) => p.id === id).giros)))));
    expect(estica(malha)).toBeLessThan(1.8);
    expect(estica({ ...malha, pesos: lerBase2('base2-alto').malha.pesos })).toBeGreaterThan(1.8);
  });

  it('entre os pontos nomeados os campos se somam, e o músculo soma menos sob a gordura', () => {
    const d = (gordura, musculo) => deslocamentoDaCompleicao(campos, { gordura, musculo }), i = 4000;
    expect(d(1, 0)).toEqual(campos.pesado); expect(d(-1, 0)).toEqual(campos.magro); expect(d(0, 1)).toEqual(campos.forte);
    for (let e = 0; e < 3; e += 1) {
      expect(d(-0.5, 1)[i][e]).toBeCloseTo(0.5 * campos.magro[i][e] + campos.forte[i][e], 9);
      expect(d(1, 1)[i][e]).toBeCloseTo(campos.pesado[i][e] + 0.5 * campos.forte[i][e], 9);
    }
  });

  it('o número fora da faixa é recusado com o nome do campo', () => {
    expect(() => lerCompleicao('gordura=1.2')).toThrow(/campo 'gordura' é 1.2; a faixa é de -1 a 1/);
    expect(() => lerCompleicao('musculo=-0.1,gordura=0')).toThrow(/campo 'musculo' é -0.1; a faixa é de 0 a 1/);
    expect(() => lerCompleicao('gordura=')).toThrow(/campo 'gordura' é vazio/);
    expect(() => lerCompleicao('altura=1')).toThrow(/não tem o campo 'altura'/);
    expect(() => lerBase2('base2-alto:gordo')).toThrow(/'gordo' não existe/);
    expect(() => ehBase2('base2-leve:musculo=2')).toThrow(/campo 'musculo'/);
  });

  it('o dado volta às formas no passo dele, e a forma de outra malha é recusada', () => {
    const formas = Object.fromEntries(Object.entries(campos).map(([nome, c]) => [nome, { ...alta, vertices: alta.vertices.map((p, v) => p.map((x, e) => x + c[v][e])) }]));
    const bytes = camposDasFormas(alta, formas), lidos = decodificarCampos(brotliDecompressSync(bytes));
    for (const nome of Object.keys(campos)) expect(Math.max(...lidos[nome].flatMap((d, v) => d.map((x, e) => Math.abs(x - campos[nome][v][e]))))).toBeLessThanOrEqual(PASSO_DO_CAMPO / 2);
    expect(bytes.length).toBeLessThan(200_000);
    expect(() => camposDasFormas(alta, { ...formas, forte: { ...formas.forte, faces: alta.faces.slice(1) } })).toThrow(/'forte' não tem a malha/);
  });

});
