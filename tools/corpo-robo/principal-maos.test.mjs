/* As mãos do nível principal na caixa, ao pegar: a palma, três pontas e o polegar encostam, e nenhuma ponta entra nela.
 * ---
 * defeito: dedo que entra na caixa ou não chega nela; ponta de dedo que muda de nome e deixa de ser medida
 * escopo: [procedural/familias/corpo-robo/]
 * camada: rapido
 * teto: 12
 * origem: o nível principal do robô humanoide; saiu de `principal-arquivo.test.mjs`, que passou do teto no servidor em 2027-01-01
 * prova: tools/corpo-robo/principal-maos.test.mjs, caso "as pontas dos dedos um quinto maiores são achadas dentro da caixa"
 * --- */
import { describe, expect, it } from 'vitest';
import { atende, contatoDasMaos } from '../../procedural/familias/corpo-robo/realista-bracos-contato.js';
import { montarNivel } from '../../procedural/familias/corpo-robo/realista-niveis.js';
import { carregarFicha } from './postura.mjs';

const robo = montarNivel(carregarFicha('realista'), 'principal');
const pegar = robo.movimentos.find((m) => m.id === 'pegar');

describe('as mãos do nível principal na caixa', () => {
  it('abraça a caixa com a palma, três pontas e o polegar, sem entrar nela', () => {
    for (const q of Object.values(contatoDasMaos(robo, pegar))) expect(atende(q)).toMatchObject({ palma: true, pontas: true, polegar: true, entrada: true });
  });

  it('a mão sem peça com o nome de ponta é recusada, e não medida como contato', () => {
    const blocos = robo.blocos.map((q) => ({ ...q, nome: q.nome.replace(/-ponta\./, '-borracha.') }));
    expect(() => contatoDasMaos({ ...robo, blocos }, pegar, { instantes: 2 })).toThrow(/nenhuma peça de indicador/);
  });

  it('as pontas dos dedos um quinto maiores são achadas dentro da caixa', () => {
    const blocos = robo.blocos.map((q) => {
      if (!/-ponta\./.test(q.nome)) return q;
      const meio = [0, 1, 2].map((e) => q.vertices.reduce((s, v) => s + v[e] / q.vertices.length, 0));
      return { ...q, vertices: q.vertices.map((v) => v.map((x, e) => meio[e] + 1.2 * (x - meio[e]))) };
    });
    expect(Object.values(contatoDasMaos({ ...robo, blocos }, pegar)).map((q) => atende(q).entrada)).toContain(false);
  });
});
