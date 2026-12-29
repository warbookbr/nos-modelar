/* O vão das portas do carro realista, na carroceria sozinha: a parede e a aba do batente são maciças em volta inteira e têm uma cor só até a borracha.
   O recorte que fura a coluna do para-brisa, a aba solta e a faixa de outra cor reprovam. Os outros perfis e a construção `portas` passam por aqui em
   `carroDesmentido`, nos arquivos de teste de cada um.
 * ---
 * defeito: coluna de porta vazada, por onde se vê o vidro ou a rua com a porta aberta, aba de batente solta como uma folha, ou faixa de outra cor em
 *   volta do vão, que se lê como moldura de porta fechada
 * escopo: [procedural/familias/carro-lowpoly/conferencia-do-vao.js, procedural/familias/carro-lowpoly/realista-portas.js, procedural/familias/carro-lowpoly/realista.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-29 a pessoa viu, com as portas abertas, algo que parecia ainda estar no lugar delas fechadas
 * prova: procedural/familias/carro-lowpoly/realista-vao.test.mjs
 * --- */
import { expect, it } from 'vitest';
import { conferirVao } from './conferencia-do-vao.js';
import { carroRealistaDe } from './index.js';
import { comPecas } from './provas-do-realista.mjs';
import { caixa, malhaDe, naOficina, solido } from './realista-solidos.js';

const daChapa = { material: 'lataria', liso: 30 };

it('o vão das portas é maciço e de uma cor até a borracha, e a coluna furada, a aba solta e a faixa pintada reprovam', () => {
  const carro = carroRealistaDe({ construcao: 'interior', farol: 'regua' });
  const { batente } = carro.vao;
  expect(conferirVao(carro).defeitos).toEqual([]);
  /* os lugares medidos não são escolhidos: com outro passo caem noutros pontos da linha */
  expect(conferirVao(carro, { passo: 23 }).defeitos).toEqual([]);

  const noLugar = (porta, y, frente) => carro.linhasDasPortas[porta].filter((p) => Math.abs(p[1] - y) < 40).reduce((a, p) => ((p[2] > a[2]) === frente ? p : a));
  const cortada = (corte) => (c) => naOficina(() => malhaDe(solido(c, daChapa).menos(corte())));
  const plantar = (mudar) => conferirVao(comPecas(carro, { carroceria: (c) => ({ ...c, ...mudar(c) }) }));
  /* o sólido cortado sai de um material só, e a borracha, mais alta que a aba, vira rasgo: o que se cobra é o que o corte soma ao mesmo sólido sem ele */
  const semCorte = plantar(cortada(() => caixa([5000, 5010], [0, 10], [0, 10], daChapa))).medidas.vaos;
  const aMais = ({ medidas: { vaos } }, qual) => Object.fromEntries(Object.entries(vaos).map(([porta, m]) => [porta, m[qual] - semCorte[porta][qual]]));
  const nenhum = { dianteiraEsq: 0, traseiraEsq: 0, dianteiraDir: 0, traseiraDir: 0 };

  /* o recorte do para-brisa corre ao comprido do carro e passa por trás da parede do vão, na coluna */
  const [x, y, z] = noLugar('dianteira', 1130, true);
  const furada = plantar(cortada(() => caixa([x - batente - 90, x - 30], [y - 45, y + 45], [z - 200, z + 60], daChapa)));
  const furou = aMais(furada, 'rasgos');
  expect(furou.dianteiraEsq).toBeGreaterThan(5);
  expect({ ...furou, dianteiraEsq: 0 }).toEqual(nenhum);
  expect(furada.defeitos.join('\n')).toMatch(/^rasgo: no vão da porta dianteiraEsq/m);

  /* a coluna de trás oca atrás da aba, que fica com 3 mm */
  const [xT, yT, zT] = noLugar('traseira', 1130, false);
  const oca = plantar(cortada(() => caixa([xT - batente - 90, xT - batente - 3], [yT - 60, yT + 60], [zT - 5, zT + 60], daChapa)));
  expect(aMais(oca, 'finas').traseiraEsq).toBeGreaterThan(0);
  expect(oca.defeitos.join('\n')).toMatch(/^fina: a aba do vão da porta traseiraEsq/m);

  /* a mesma malha, com a parede do vão da frente em preto dos 14 mm para dentro, como era */
  const f = carro.campo.carro;
  const pintada = plantar((c) => ({ etiquetas: c.etiquetas.map((e, i) => {
    const meio = [0, 1, 2].map((k) => c.triangulos[i].reduce((s, v) => s + c.vertices[v][k], 0) / 3);
    const fundo = -f(...meio);
    return meio[0] > 0 && fundo > 14 && fundo < 50 ? { ...e, material: 'borracha' } : e;
  }) })).defeitos;
  expect(pintada.join('\n')).toMatch(/^cores: no vão da porta dianteiraEsq, .*lataria, borracha, lataria/m);
  expect(pintada.join('\n')).not.toMatch(/Dir/);
}, 400_000);
