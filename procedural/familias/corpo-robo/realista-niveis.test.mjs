/* Os dois níveis leves do pacote, o de perto e o de celular, tirados da carcaça lisa: tetos, ossos, peças fechadas, motores no lugar, luz, nada solto e emendas sem vão, cada regra com o defeito plantado.
 * ---
 * defeito: nível acima do teto, peça aberta, do avesso, solta ou acesa por trás, motor fora do lugar, vão na emenda, peças de ossos diferentes num volume só, geração que muda de uma vez para outra
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os níveis leves tirados da carcaça lisa em 2027-01-01, a pedido da pessoa
 * prova: procedural/familias/corpo-robo/realista-niveis.test.mjs, casos "cada defeito plantado no nível de perto é achado" e "peças de ossos diferentes não viram um volume"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferirNivel } from './realista-niveis-conferencia.js';
import { NIVEIS_LEVES, montarNivel, pecasDoNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const cheio = montarRealista(ficha), perto = montarNivel(ficha, 'perto'), longe = montarNivel(ficha, 'longe');
const com = (nome, muda) => perto.blocos.map((q) => (q.nome === nome ? { ...q, ...muda(q) } : q)), andar = (d) => (q) => ({ vertices: q.vertices.map((v) => v.map((x, e) => x + d[e])) });

describe('os níveis leves do pacote', () => {
  it('cumprem os tetos e as regras de forma', () => {
    expect(conferirNivel(perto, 'perto', cheio)).toEqual([]);
    expect(conferirNivel(longe, 'longe', cheio)).toEqual([]);
  });

  it('cada defeito plantado no nível de perto é achado', () => {
    const recusa = (pecas) => conferirNivel(perto, 'perto', cheio, pecas).join(' | ');
    expect(recusa(com('motor-ombro-abrir.E', andar([0, 0, 2])))).toMatch(/motor fora do lugar: motor-ombro-abrir\.E/);
    expect(recusa(com('peito', (q) => ({ faces: q.faces.slice(1), normais: q.normais.slice(1) })))).toMatch(/aberta ou do avesso: peito/);
    expect(recusa(com('peito', (q) => ({ normais: q.normais.map((l) => l.map((n) => n.map((x) => -x))) })))).toMatch(/luz de trás: peito/);
    expect(recusa(com('travessao-da-cintura', andar([0, 0, 140])))).toMatch(/solta: travessao-da-cintura/);
    expect(recusa(perto.blocos.filter((q) => q.nome !== 'gola'))).toMatch(/vão: pescoço/);
    expect(recusa([...perto.blocos, { ...perto.blocos.find((q) => q.nome === 'peito'), nome: 'peito-2' }])).toMatch(/triangulos \d+ acima de 4500/);
  });

  it('peças de ossos diferentes não viram um volume, e o nome de nível errado é recusado', () => {
    expect(() => pecasDoNivel(cheio, cheio.deMotores, { ...NIVEIS_LEVES.longe, juntos: { punho: 'pescoco-da-mao|manga-do-punho' } })).toThrow(/"punho" junta peças de ossos diferentes/);
    expect(() => montarNivel(ficha, 'medio')).toThrow(/nível desconhecido "medio"/);
  });

  it('a mesma ficha dá sempre as mesmas peças', () => {
    expect(JSON.stringify(montarNivel(ficha, 'longe').blocos)).toBe(JSON.stringify(longe.blocos));
  });
});
