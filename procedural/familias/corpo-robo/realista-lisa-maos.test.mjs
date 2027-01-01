/* As mãos da carcaça lisa: cada dedo dobra de um limite declarado ao outro sem bater, nada fica solto na mão e não se vê através dos nós.
 * ---
 * defeito: dorso, palma ou falange da mão lisa que trava o dedo antes do limite, peça da mão solta, fresta no nó do dedo por onde passa a luz, pose dos dedos que não alcança a caixa
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: a última região da carcaça lisa, em 2027-01-01; o dorso reto encostava no nó do dedo inclinado, a mão travava aos 10 graus, e a conferência de 3 graus não mostrou
 * prova: procedural/familias/corpo-robo/realista-lisa-maos.test.mjs, caso "os dedos dobram o curso inteiro, e com o dorso 2 mm mais baixo o primeiro nó trava"
 * --- */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { atende, contatoDasMaos } from './realista-bracos-contato.js';
import { cursoLivre, pecasSoltas } from './realista-conferencia.js';
import { mover } from './realista-solidos.js';
import { montarRealista } from './realista.js';

const robo = montarRealista(JSON.parse(readFileSync(new URL('./fichas/realista.json', import.meta.url), 'utf8')), { carcaca: 'lisa' });
const mao = robo.blocos.filter((q) => /^(mao|(indicador|medio|anelar|minimo|polegar)-\d)\.E$/.test(q.osso));
const com = (nome, d) => mao.map((q) => (q.nome === nome ? { ...q, ...mover(q, d) } : q));
const curso = (junta, pecas = mao) => { const { de, ate } = cursoLivre(robo, junta, { passo: 15, pecas }); return [de.graus, ate.graus]; };
/* se a reta ao longo de x por (y, z) passa por alguma peça */
const tapado = (pecas, y, z) => pecas.some((q) => q.faces.some((f) => {
  const [a, b, c] = f.map((i) => q.vertices[i]), d = (b[2] - c[2]) * (a[1] - c[1]) + (c[1] - b[1]) * (a[2] - c[2]);
  if (Math.abs(d) < 1e-9) return false;
  const u = ((b[2] - c[2]) * (y - c[1]) + (c[1] - b[1]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (y - c[1]) + (a[1] - c[1]) * (z - c[2])) / d;
  return u >= 0 && v >= 0 && u + v <= 1;
}));

describe('as mãos da carcaça lisa', () => {
  it('os dedos dobram o curso inteiro, e com o dorso 2 mm mais baixo o primeiro nó trava', () => {
    for (const d of ['indicador', 'medio', 'anelar', 'minimo']) for (const i of [1, 2]) expect(curso(`${d}-${i}.E`), `${d}-${i}`).toEqual([-5, 90]);
    for (const i of [2, 3]) expect(curso(`polegar-${i}.E`), `polegar-${i}`).toEqual([-5, 90]);
    /* a base do polegar para na palma, como na carcaça de placas */
    expect(curso('polegar-1.E')[1]).toBeGreaterThanOrEqual(60);
    expect(curso('medio-1.E', com('dorso-da-mao.E', [0, -2, 0]))[1]).toBeLessThan(90);
  });

  it('nada fica solto na mão, e o botão do dorso 6 mm para fora é achado', () => {
    expect(pecasSoltas(mao)).toEqual([]);
    expect(pecasSoltas(com('botao-do-dorso.E', [6, 0, 0])).map((x) => x.peca)).toContain('botao-do-dorso.E');
  });

  it('não se vê através dos nós pelo dorso, e sem a cabeça do dedo médio sim', () => {
    const raios = robo.arranjo.mao.dedos.slice(0, 4).flatMap(({ raiz, direcao: [, dy, dz] }) => [-3, 0, 3].flatMap((w) => [4.6, 5, 5.4, 5.8, 6.2, 6.6].map((t) => [raiz[1] - t * dy + w * dz, raiz[2] - t * dz - w * dy])));
    const abertos = (pecas) => raios.filter(([y, z]) => !tapado(pecas, y, z)).length;
    expect(abertos(mao)).toBe(0);
    expect(abertos(mao.filter((q) => !q.nome.startsWith('medio-no')))).toBeGreaterThan(0);
  });

  it('as duas mãos pegam a caixa com palma, pontas e polegar, e com ela 8 mm mais estreita não', () => {
    const pegar = robo.movimentos.find((m) => m.id === 'pegar'), pegam = (o) => Object.values(contatoDasMaos(robo, pegar, { instantes: 3, ...o })).map((c) => Object.values(atende(c)).every(Boolean));
    expect(pegam()).toEqual([true, true]);
    expect(pegam({ objeto: (o) => ({ ...o, tamanho: [o.tamanho[0] - 8, ...o.tamanho.slice(1)] }) })).toEqual([false, false]);
  });
});
