/* O nível leve de perto, tirado da carcaça lisa: tetos, ossos, peças fechadas, motores no lugar, luz, nada solto e emendas sem vão, cada regra com o defeito plantado. O de celular fica em `realista-niveis-celular.test.mjs`.
 * ---
 * defeito: nível acima do teto, peça aberta, do avesso, solta ou acesa por trás, motor fora do lugar, vão na emenda
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: os níveis leves tirados da carcaça lisa em 2027-01-01, a pedido da pessoa
 * prova: procedural/familias/corpo-robo/realista-niveis.test.mjs, caso "cada defeito plantado no nível de perto é achado"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { conferirNivel } from './realista-niveis-conferencia.js';
import { montarNivel } from './realista-niveis.js';
import { montarRealista } from './realista.js';

const ficha = JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8'));
const cheio = montarRealista(ficha), perto = montarNivel(ficha, 'perto', cheio);
const andar = (d) => (q) => ({ vertices: q.vertices.map((v) => v.map((x, e) => x + d[e])) });

describe('o nível leve de perto', () => {
  it('cumpre os tetos e as regras de forma', () => {
    expect(conferirNivel(perto, 'perto', cheio)).toEqual([]);
  });

  it('cada defeito plantado no nível de perto é achado', () => {
    /* Duas conferências, com os defeitos em peças diferentes: cada uma custa quase um segundo. */
    const recusa = (muda, mais = []) => conferirNivel(perto, 'perto', cheio, [...perto.blocos.filter((q) => muda[q.nome] !== null).map((q) => (muda[q.nome] ? { ...q, ...muda[q.nome](q) } : q)), ...mais]).join(' | ');
    const mexido = recusa({ 'motor-ombro-abrir.E': andar([0, 0, 2]), 'travessao-da-cintura': andar([0, 0, 140]), peito: (q) => ({ normais: q.normais.map((l) => l.map((n) => n.map((x) => -x))) }) });
    expect(mexido).toMatch(/motor fora do lugar: motor-ombro-abrir\.E/);
    expect(mexido).toMatch(/luz de trás: peito/);
    expect(mexido).toMatch(/solta: travessao-da-cintura/);
    const faltando = recusa({ gola: null, peito: (q) => ({ faces: q.faces.slice(1), normais: q.normais.slice(1) }) }, [{ ...perto.blocos.find((q) => q.nome === 'casco'), nome: 'casco-2' }]);
    expect(faltando).toMatch(/aberta ou do avesso: peito/);
    expect(faltando).toMatch(/vão: pescoço/);
    expect(faltando).toMatch(/triangulos \d+ acima de 4500/);
  });
});
