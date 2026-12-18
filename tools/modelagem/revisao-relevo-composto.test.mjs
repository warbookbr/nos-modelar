/* revisao-relevo-composto.test.mjs — a revisão gravada aceita o relevo composto (lista com região) e recusa a região com chave
   desconhecida; o relevo simples segue gravado como objeto. */
import { describe, expect, it } from 'vitest';
import { nucleo } from '../../procedural/nucleo/entrada.js';
import { descreverPeca } from '../../src/autoria/descrever-partes.js';
import { construirRevisao, rotaCanonica } from './revisao-modelagem.mjs';

const COMPOSTO = [
  { tipo: 'flanco', escala: 6.5, intensidade: 0.9, regiao: { lado: 'tampa' } },
  { tipo: 'bandaDeRodagem', escala: 15, intensidade: 0.8, desenho: 'costelas' },
];
const descricao = (relevo) => descreverPeca(nucleo([
  ['cubo', { origemId: 1, lado: 1 }],
  ['parte', { nome: 'corpo', sel: { origem: { op: 'cubo', id: 1 } } }],
  ['material', { sel: { origem: { op: 'cubo', id: 1 } }, usa: 'm' }],
], {}, {}, { m: { cor: '#1f1f23', relevo } }, null, []));
const vistas = ['isometrica', 'frontal', 'direita', 'superior'].map((nome) => ({
  nome,
  rota: rotaCanonica('relevo-composto', nome),
  enquadramento: { valida: true, area: 0.5, largura: 0.8, altura: 0.8, cortado: false },
}));
const revisao = (d) => construirRevisao({ peca: 'relevo-composto', descricao: d, vistas });

describe('revisão gravada com relevo composto', () => {
  it('grava o relevo em lista, com a região do primeiro item', () => {
    expect(JSON.stringify(revisao(descricao(COMPOSTO)))).toContain('"relevo":[{"tipo":"flanco"');
    expect(JSON.stringify(revisao(descricao(COMPOSTO)))).toContain('"regiao":{"lado":"tampa"}');
    expect(JSON.stringify(revisao(descricao(COMPOSTO[1])))).not.toContain('regiao');
  });

  it('controle: a região com chave desconhecida é recusada', () => {
    const d = descricao(COMPOSTO);
    const texto = JSON.stringify(d).replace('"regiao":{"lado":"tampa"}', '"regiao":{"lado":"tampa","raio":1}');
    expect(texto).not.toBe(JSON.stringify(d));
    expect(() => revisao(JSON.parse(texto))).toThrow(/raio/);
  });
});
