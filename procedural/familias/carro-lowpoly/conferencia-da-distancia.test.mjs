/* A peneira das conferências do carro realista: ela só deixa de pedir à Manifold o que não é o mais apertado nem se toca, e o que sai é igual à conta cara feita em todo lugar.
 * ---
 * defeito: peneira que dá por longe quem se toca ou está dentro do outro, que perde o ângulo mais apertado, ou que muda a folga publicada
 * escopo: [procedural/familias/carro-lowpoly/conferencia-da-distancia.js]
 * camada: rapido
 * teto: 12
 * origem: em 2026-12-30 as conferências do carro realista passaram a chamar a Manifold só onde a peneira não descarta
 * prova: procedural/familias/carro-lowpoly/conferencia-da-distancia.test.mjs
 * --- */
import { describe, expect, it } from 'vitest';
import { MARGEM, distanciaEntre, menorFolga, poseDa } from './conferencia-da-distancia.js';
import { girarCorpo } from './realista-portas.js';
import { caixa, malhaDe, naOficina, porSecoes, solido } from './realista-solidos.js';

const PINTURA = { material: 'lataria' };
const EIXO = { centro: [40, 0, 260], eixo: [0.06, -Math.sqrt(1 - 0.06 ** 2 - 0.03 ** 2), 0.03] };
const TETO = 60;
/* um tambor torto de 24 lados, para as faces e as arestas se olharem de viés */
const tambor = (raio, [x, y, z], alto) => malhaDe(porSecoes([0, 1, 2, 3].map((k) => Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI) / 12; const r = raio * (1 + 0.06 * Math.sin(3 * a + k)); return [x + r * Math.cos(a), y + (alto * k) / 3 + 0.1 * r * Math.sin(a), z + r * Math.sin(a)]; })), PINTURA));
const blocoDe = (x, y, z) => malhaDe(caixa(x, y, z, PINTURA));
const angulos = Array.from({ length: 69 }, (_, i) => i);
/* a porta de brinquedo gira em torno do pino, e o que fica parado são um tambor e um bloco */
const cena = () => ({ porta: [blocoDe([30, 60], [-100, 100], [-240, 240])], fica: [tambor(35, [420, -60, 60], 150), blocoDe([-80, 0], [-130, 120], [-200, 200])] });
const folgaEm = ({ porta, fica }, g, ate = TETO) => Math.min(...porta.flatMap((p) => fica.map((q) => solido(girarCorpo(p, EIXO, g), PINTURA).m.minGap(solido(q, PINTURA).m, ate))));
const daPeneira = ({ porta, fica }, g, ate) => distanciaEntre({ corpos: porta, pose: poseDa(EIXO, g) }, { corpos: fica }, ate);

describe('a peneira das conferências do carro realista', () => {
  it('em cada ângulo a distância dela é a folga da Manifold, a menos de um milésimo de milímetro', () => naOficina(() => {
    const c = cena();
    const lidas = angulos.map((g) => [folgaEm(c, g), daPeneira(c, g, TETO)]);
    for (const [folga, d] of lidas) expect(Math.abs(folga - d)).toBeLessThan(0.001);
    /* a cena passa por perto, por longe e por quem se atravessa */
    expect(lidas.filter(([folga]) => folga === 0).length).toBeGreaterThan(3);
    expect(lidas.filter(([folga]) => folga > 0 && folga < TETO).length).toBeGreaterThan(8);
  }));

  it('a menor folga, o ângulo dela e quem se toca são os da conta cara feita em todos os ângulos, com menos contas', () => naOficina(() => {
    const c = cena();
    for (const lista of [angulos, angulos.filter((g) => folgaEm(c, g) > 0), [...angulos].reverse()]) {
      const todas = lista.map((g) => folgaEm(c, g));
      const menor = Math.min(...todas);
      let contas = 0;
      const lida = menorFolga(lista.length, (k, ate) => daPeneira(c, lista[k], ate), (k, ate) => { contas += 1; return folgaEm(c, lista[k], ate); }, TETO);
      expect(lida.folga).toBe(menor);
      expect(lida.i).toBe(todas.indexOf(menor));
      expect(lida.tocam).toEqual(expect.arrayContaining(todas.flatMap((v, k) => (v === 0 ? [k] : []))));
      if (menor > 0) expect(contas).toBeLessThan(lista.length / 4);
    }
  }));

  it('defeito plantado: quem está todo dentro do outro, quem o atravessa e quem encosta aparecem', () => naOficina(() => {
    const grande = blocoDe([0, 100], [0, 100], [0, 100]);
    const em = (x, lado = 10) => blocoDe([x, x + lado], [40, 40 + lado], [40, 40 + lado]);
    const d = (a, b) => distanciaEntre({ corpos: [a] }, { corpos: [b] }, TETO);
    for (const x of [45, 95, 0.1]) { expect(d(grande, em(x)), `em ${x}`).toBe(0); expect(d(em(x), grande), `em ${x}`).toBe(0); }
    /* o segundo pedaço de um corpo só, dentro do outro, também conta */
    const dois = { vertices: [...em(300).vertices, ...em(45).vertices], triangulos: [...em(300).triangulos, ...em(45).triangulos.map((t) => t.map((v) => v + em(300).vertices.length))] };
    expect(d(dois, grande)).toBe(0);
    expect(d(grande, em(100 + MARGEM / 2))).toBeLessThan(MARGEM);
    expect(d(grande, em(100.5))).toBeCloseTo(0.5, 6);
    expect(d(grande, em(200))).toBe(TETO);
    /* o corpo mexido leva a mesma lista de triângulos do original, já medido, e vale onde ele está agora */
    const longe = em(200);
    expect(d(grande, longe)).toBe(TETO);
    const trazido = { ...longe, vertices: longe.vertices.map(([x, y, z]) => [x - 105, y, z]) };
    expect(d(grande, trazido)).toBe(0);
    expect(d(grande, { ...trazido, triangulos: trazido.triangulos.slice(0, 2) })).toBeLessThan(TETO);
  }));

  it('defeito plantado: a peneira que erra mais que a sobra dela muda o resultado, e a comparação acusa', () => naOficina(() => {
    const c = cena();
    const livres = angulos.filter((g) => folgaEm(c, g) > 0);
    const todas = livres.map((g) => folgaEm(c, g));
    const certa = todas.indexOf(Math.min(...todas));
    /* ela afasta 20 mm justo o ângulo mais apertado */
    const lida = menorFolga(livres.length, (k, ate) => Math.min(ate, daPeneira(c, livres[k], ate) + (k === certa ? 20 : 0)), (k, ate) => folgaEm(c, livres[k], ate), TETO);
    expect(lida.folga).toBeGreaterThan(Math.min(...todas));
  }));
});
