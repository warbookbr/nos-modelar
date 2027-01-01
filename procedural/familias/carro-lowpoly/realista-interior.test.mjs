/* O interior do carro realista reprova o defeito plantado: cada conferência, num carro de base com uma peça mexida. Que o carro certo passa, com a receita
   dele, provam os cinco `realista-interior-<perfil>.test.mjs`.
 * ---
 * defeito: conferência que deixa passar banco, volante, pedal ou painel fora do alcance ou dentro da carroceria, da porta ou do vidro, peça solta,
 *   costura torta, divisa de cor que ondula, porta justa demais, lataria ou rua à vista de quem está sentado, ou forro que bate ao abrir a porta
 * escopo: [procedural/familias/carro-lowpoly/conferencia-do-interior.js, procedural/familias/carro-lowpoly/conferencia-das-portas.js, procedural/familias/carro-lowpoly/conferencia-do-realista.js]
 * camada: lento
 * teto: 600
 * origem: em 2026-12-28 o plano da lataria curva chegou à construção com interior, depois da inteira e da de portas
 * prova: procedural/familias/carro-lowpoly/realista-interior.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { conferirInterior } from './conferencia-do-interior.js';
import { conferirPortas } from './conferencia-das-portas.js';
import { conferirRealista } from './conferencia-do-realista.js';
import { carroRealistaDe } from './index.js';
import { comPecas, mexer } from './provas-do-realista.mjs';

const TEMPO = 400_000;
/* o farol de menos triângulos: um carro só serve ao arquivo inteiro */
const carroDeBase = () => carroRealistaDe({ construcao: 'interior', farol: 'regua' });

describe('o defeito plantado no interior do carro realista', () => {
  it('nas peças: o banco na porta, o volante no vidro e o pedal solto', () => {
    const texto = conferirRealista(comPecas(carroDeBase(), {
      bancoDaFrenteEsq: mexer(([x, y, z]) => [x + 60, y, z]),
      volante: mexer(([x, y, z]) => [x, y + 190, z + 160]),
      freio: mexer(([x, y, z]) => [x, y, z - 40]),
    })).defeitos.join('\n');
    expect(texto).toMatch(/cruzada: .*bancoDaFrenteEsq/);
    expect(texto).toMatch(/cruzada: .*(paraBrisa e volante|volante e paraBrisa)/);
    expect(texto).toMatch(/solta: .*freio/);
  }, TEMPO);

  it('no uso e no forro: o banco na porta, o apoio largo, o volante do outro lado, o motorista sem espaço, a porta sem forro e o carro sem para-brisa', () => {
    const carro = carroDeBase();
    const uso = { ...carro.usoDoInterior, doEncostoAoVolante: 380 };
    const texto = conferirInterior({ ...comPecas(carro, {
      bancoDaFrenteEsq: mexer(([x, y, z]) => [x + 60, y, z]),
      volante: mexer(([x, y, z]) => [-x, y, z]),
      /* o apoio de braço da outra porta 60 mm mais para dentro */
      portaDianteiraDir: mexer(([x, y, z]) => (x > -745 && y < 850 ? [x + 60, y, z] : [x, y, z])),
      /* a mesma malha, toda na cor da chapa */
      portaTraseiraDir: (c) => ({ ...c, etiquetas: c.etiquetas.map((e) => ({ ...e, material: 'lataria' })) }),
    }), usoDoInterior: uso }).defeitos.join('\n');
    for (const acusa of [/^forro: a porta dianteiraEsq chega/, /^forro: a porta dianteiraDir chega/, /^uso: o volante está em x -/, /^uso: doEncostoAoVolante é 380/, /^à vista: de .*portaTraseiraDir/]) expect(texto).toMatch(new RegExp(acusa.source, 'm'));
    expect(texto).not.toMatch(/^à vista: de motorista.*a rua/m);
    const semVidro = conferirInterior({ ...carro, corpos: carro.corpos.filter((c) => c.nome !== 'paraBrisa') }).defeitos;
    expect(semVidro.join('\n')).toMatch(/^à vista: de motorista.*a rua/m);
    expect(semVidro.filter((d) => !d.startsWith('à vista'))).toEqual([]);
  }, TEMPO);

  it('no acabamento: a costura que ondula, a que some, a divisa de cor que anda e a porta justa demais', () => {
    const carro = carroDeBase();
    const naChapa = carro.campo.carro;
    const texto = conferirInterior(comPecas(carro, {
      bancoDeTras: mexer(([x, y, z]) => [x, y + 5 * Math.sin(x / 40), z]),
      /* a frente do assento prensada até o fundo das costuras */
      bancoDaFrenteEsq: mexer(([x, y, z]) => { const fundo = Math.min(...carro.usoDoInterior.costuras.bancoDaFrenteEsq[0].linha.map((p) => p[1])); return z > carro.usoDoInterior.costuras.bancoDaFrenteEsq[0].linha[0][2] - 30 ? [x, Math.min(y, fundo), z] : [x, y, z]; }),
      portaTraseiraEsq: (c) => ({ ...c, etiquetas: c.etiquetas.map((e, i) => { const meio = [0, 1, 2].map((k) => c.triangulos[i].reduce((s, v) => s + c.vertices[v][k], 0) / 3); return e.material === 'lataria' && i % 3 === 0 && -naChapa(...meio) > 14 ? { ...e, material: 'plastico' } : e; }) }),
    })).defeitos.join('\n');
    expect(texto).toMatch(/^costura: a \d+ª de bancoDeTras sai [2-9]\.\d mm/m);
    expect(texto).toMatch(/^costura: a \d+ª de bancoDaFrenteEsq sai Infinity/m);
    expect(texto).toMatch(/^divisa: em portaTraseiraEsq a cor da chapa acaba entre/m);
    expect(texto).not.toMatch(/^divisa: em portaDianteiraEsq/m);
    const justa = conferirPortas(comPecas(carro, { portaDianteiraEsq: mexer(([x, y, z]) => [x - 1.1, y, z]) }), { portas: ['dianteiraEsq'] }).defeitos;
    expect(justa).toEqual([expect.stringMatching(/^folga: a porta dianteiraEsq chega a 0\.[5-8]\d mm/)]);
  }, TEMPO);
});
