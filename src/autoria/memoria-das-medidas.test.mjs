/* memoria-das-medidas.test.mjs — a memória das medidas por parte e por par dá a mesma saída do caminho sem ela, e mede de novo o que
 * mudou: a parte mudada, o par cujo vizinho mudou e tudo quando a versão do código muda. Cada caso confere também a contagem do que foi
 * medido, porque uma memória que serve a medida velha passaria pela comparação só quando a medida velha e a nova coincidissem. */
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { executarReceita } from './executar-receita.js';
import { contatosDaPeca } from './contatos-da-peca.js';
import { MEDIDA_DO_SOLIDO, criarMemoriaDeAuditoria, prepararSolido, solidoEmMemoria } from './contato-de-solidos.js';
import { descreverPeca } from './descrever-partes.js';
import { formasDaPeca } from './forma-da-parte.js';
import { chavesDasPartes } from './memoria-das-medidas.js';

/* um armazém em memória com o mesmo contrato do de disco (`tools/modelar/armazem-das-medidas.mjs`); `dados` pode ser dividido */
function armazem(versao = 'v1', dados = new Map()) {
  const contagem = { lidas: 0, medidas: 0 };
  const gravadas = [];
  return {
    versao, contagem, dados, gravadas,
    hash: (d) => createHash('sha256').update(d).digest('hex').slice(0, 32),
    ler(chave) { if (!dados.has(chave)) return undefined; contagem.lidas += 1; return structuredClone(dados.get(chave)); },
    gravar(chave, valor) { contagem.medidas += 1; gravadas.push(chave); dados.set(chave, structuredClone(valor)); },
  };
}

/* três cubos: a e b se atravessam, c fica longe; `dx` move b, `cTam` muda o tamanho de c */
function peca({ dx = 5, cTam = 10 } = {}) {
  const receita = {
    meta: { nome: 'memoria' },
    PASSOS: [
      ['cubo', { origemId: 1, larg: 10, alt: 10, prof: 10 }],
      ['parte', { nome: 'a', sel: { origem: { op: 'cubo', id: 1 } } }],
      ['cubo', { origemId: 2, larg: 10, alt: 10, prof: 10 }],
      ['transladar', { d: [dx, 0, 0], sel: { origem: { op: 'cubo', id: 2 } } }],
      ['parte', { nome: 'b', sel: { origem: { op: 'cubo', id: 2 } } }],
      ['cubo', { origemId: 3, larg: cTam, alt: cTam, prof: cTam }],
      ['transladar', { d: [0, 100, 0], sel: { origem: { op: 'cubo', id: 3 } } }],
      ['parte', { nome: 'c', sel: { origem: { op: 'cubo', id: 3 } } }],
    ],
    contatos: [{ par: ['a', 'b'], motivo: 'os dois cubos se encaixam de propósito no ensaio' }],
  };
  return { receita, neutro: executarReceita(receita).neutro };
}

/* as três medidas, com ou sem armazém; a saída comparada é o JSON delas */
function medir({ receita, neutro }, arm = null) {
  const memoria = criarMemoriaDeAuditoria(neutro, { armazem: arm });
  return JSON.stringify({
    descricao: descreverPeca(neutro, { memoria }),
    contatos: contatosDaPeca(neutro, receita, { memoria }),
    formas: formasDaPeca(neutro, receita, { memoria }),
  });
}

describe('a memória das medidas por parte e por par', () => {
  it('a segunda medida do mesmo neutro não mede nada, e a saída é a do caminho sem memória', () => {
    const p = peca();
    const arm = armazem();
    const sem = medir(p);
    expect(medir(p, arm)).toBe(sem);
    expect(arm.contagem.medidas).toBeGreaterThan(0);
    const outro = armazem('v1', arm.dados);
    expect(medir(peca(), outro)).toBe(sem);
    expect(outro.contagem.medidas).toBe(0);
  });

  it('a parte mudada é medida de novo, e as partes que não mudaram não são', () => {
    const arm = armazem();
    medir(peca(), arm);
    const mudada = peca({ cTam: 12 });
    const depois = armazem('v1', arm.dados);
    expect(medir(mudada, depois)).toBe(medir(mudada));
    /* só c mudou: o sólido, a forma e a geometria de c são medidos de novo; a e b, e o par entre eles, vêm da memória */
    const antes = chavesDasPartes(peca().neutro, depois.hash);
    const agora = chavesDasPartes(mudada.neutro, depois.hash);
    expect(agora.get('a')).toBe(antes.get('a'));
    expect(agora.get('c')).not.toBe(antes.get('c'));
    expect(depois.gravadas.length).toBeGreaterThan(0);
    expect(depois.gravadas.filter((k) => !k.includes(agora.get('c')))).toEqual([]);
  });

  it('o par cujo vizinho mudou é medido de novo: b saiu de dentro de a e encosta, com as caixas ainda se tocando', () => {
    const arm = armazem();
    const antes = medir(peca({ dx: 5 }), arm);
    const longe = peca({ dx: 10 });
    const depois = armazem('v1', arm.dados);
    const comMemoria = medir(longe, depois);
    expect(comMemoria).toBe(medir(longe));
    expect(comMemoria).not.toBe(antes);
    expect(JSON.parse(antes).contatos.paresEmContato[0].estado).toBe('interpenetram');
    expect(JSON.parse(comMemoria).contatos.paresEmContato[0].estado).toBe('encostam');
  });

  it('a chave leva a versão do código: o armazém de outra versão não serve a medida guardada', () => {
    const arm = armazem('v1');
    medir(peca(), arm);
    const outraVersao = armazem('v2', arm.dados);
    medir(peca(), outraVersao);
    expect(outraVersao.contagem.lidas).toBe(0);
    expect(outraVersao.contagem.medidas).toBe(arm.contagem.medidas);
  });

  it('a chave da parte muda com um bit de uma coordenada e com o id de uma face, e não com o material', () => {
    const { neutro } = peca();
    const hash = (d) => createHash('sha256').update(d).digest('hex');
    const base = chavesDasPartes(neutro, hash).get('a');
    const face = [...neutro.F.values()].find((f) => f.parte === 'a');
    const v = neutro.V.get(face.vs[0]);
    const x = v[0];
    v[0] = x === 0 ? -0 : x * (1 + Number.EPSILON);
    expect(chavesDasPartes(neutro, hash).get('a')).not.toBe(base);
    v[0] = x;
    face.material = 'outro';
    expect(chavesDasPartes(neutro, hash).get('a')).toBe(base);
    const id = face.id;
    face.id = id + 1000;
    expect(chavesDasPartes(neutro, hash).get('a')).not.toBe(base);
    face.id = id;
  });

  it('defeito plantado da revisão: a etiqueta da medida não passa à cópia rasa do sólido, e passa à cópia pelos descritores', () => {
    const { neutro } = peca();
    const memoria = criarMemoriaDeAuditoria(neutro, { armazem: armazem() });
    const F = new Map([...neutro.F].filter(([, f]) => f.parte === 'a'));
    const solido = solidoEmMemoria(memoria, neutro, 'a', () => prepararSolido({ V: neutro.V, F }, undefined, 'a'));
    expect(solido[MEDIDA_DO_SOLIDO]).toBeTruthy();
    expect({ ...solido }[MEDIDA_DO_SOLIDO]).toBeUndefined();
    expect(Object.defineProperties({}, Object.getOwnPropertyDescriptors(solido))[MEDIDA_DO_SOLIDO]).toBe(solido[MEDIDA_DO_SOLIDO]);
  });
});
